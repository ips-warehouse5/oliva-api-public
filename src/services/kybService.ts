// services/kybService.ts
import { db } from "../models";
import {
  generateIdenfyToken,
  IdenfyTokenRequest,
  IdenfyWebhookPayload,
  getVerificationType,
} from "./idenfyService";
import { Op } from "sequelize";
import crypto from "crypto";

export interface KYBInitiationResult {
  kyb_id: string;
  provider: string;
  provider_ref: string;
  verification_url: string;
  expires_at: Date;
  status: string;
  company_name: string;
  registration_number: string;
}

export interface UserKYBStatus {
  status: "never" | "in_progress" | "passed" | "failed" | "expired";
  passed_at?: Date;
  expires_at?: Date;
  is_valid: boolean;
  renewals_this_year: number;
  can_renew: boolean;
  last_kyb_id?: string;
  company_name?: string;
  registration_number?: string;
}

export interface KYBInitiationInput {
  company_name: string;
  registration_number: string;
  registration_country: string;
  business_type?: string;
  incorporation_date?: string;
  business_address?: string;
  website?: string;
  phone?: string;
  email?: string;
}

// Constants
const MAX_YEARLY_RENEWALS = 3;
const KYB_VALIDITY_YEARS = 3;
const SESSION_LENGTH_SECONDS = 900; // 15 minutes for KYB (more complex)

/**
 * Initiate KYB verification with iDenfy
 */
export async function initiateKYB(
  userId: string,
  input: KYBInitiationInput,
  userAgent?: string,
  ipAddress?: string
): Promise<KYBInitiationResult> {
  const transaction = await db.sequelize.transaction();

  try {
    // 1. Get user details
    const user = await db.User.findByPk(userId, {
      attributes: ["id", "email", "first_name", "last_name", "language"],
      transaction,
    });

    if (!user) {
      throw new Error("User not found");
    }

    // 2. Check yearly renewal limits
    const currentYear = new Date().getFullYear();
    const kybStatus = await db.UserKybStatus.findOne({
      where: { user_id: userId },
      transaction,
    });

    if (kybStatus && kybStatus.renewals_this_year >= MAX_YEARLY_RENEWALS) {
      throw new Error(
        `Maximum ${MAX_YEARLY_RENEWALS} KYB verification attempts per year exceeded`
      );
    }

    // 3. Check if there's an active in-progress KYB
    const activeKYB = await db.KybVerification.findOne({
      where: {
        user_id: userId,
        status: "in_progress",
        started_at: {
          [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        },
      },
      order: [["started_at", "DESC"]],
      transaction,
    });

    if (activeKYB && activeKYB.provider_ref) {
      // Return existing session
      await transaction.commit();

      const expiresAt = new Date(activeKYB.started_at);
      expiresAt.setSeconds(expiresAt.getSeconds() + SESSION_LENGTH_SECONDS);

      return {
        kyb_id: activeKYB.id,
        provider: "idenfy",
        provider_ref: activeKYB.provider_ref,
        verification_url: `${process.env.IDENFY_BASE_URL}/api/v2/redirect?authToken=${activeKYB.provider_ref}`,
        expires_at: expiresAt,
        status: "in_progress",
        company_name: activeKYB.company_name,
        registration_number: activeKYB.registration_number,
      };
    }

    // 4. Generate iDenfy KYB token
    const tokenRequest: IdenfyTokenRequest = {
      clientId: userId,
      companyName: input.company_name,
      companyCode: input.registration_number,
      companyCountry: input.registration_country,
      successUrl: `${process.env.FRONTEND_URL}/kyb/success`,
      errorUrl: `${process.env.FRONTEND_URL}/kyb/error`,
      unverifiedUrl: `${process.env.FRONTEND_URL}/kyb/unverified`,
      callbackUrl: `${process.env.BACKEND_URL}/api/v1/kyb/webhook`,
      locale: mapLanguageToLocale(user.language || "en"),
      expiryTime: 86400, // 24 hours
      sessionLength: SESSION_LENGTH_SECONDS,
      showInstructions: true,
      tokenType: "BUSINESS", // ✅ CRITICAL: Must be BUSINESS for KYB
    };

    const idenfyResponse = await generateIdenfyToken(tokenRequest);

    // 5. Calculate attempt sequence
    const attemptSeq = (kybStatus?.renewals_this_year || 0) + 1;

    // 6. Create KYB verification record
    const kybVerification = await db.KybVerification.create(
      {
        user_id: userId,
        company_name: input.company_name,
        registration_number: input.registration_number,
        registration_country: input.registration_country,
        provider: "idenfy",
        provider_ref: idenfyResponse.scanRef,
        status: "in_progress",
        started_at: new Date(),
        attempt_year: currentYear,
        attempt_seq: attemptSeq,
        user_agent: userAgent,
        ip_address: ipAddress,
      },
      { transaction }
    );

    // 7. Update or create user KYB status
    await db.UserKybStatus.upsert(
      {
        user_id: userId,
        status: "in_progress",
        last_kyb_id: kybVerification.id,
        renewals_this_year: attemptSeq,
        last_check_at: new Date(),
        company_name: input.company_name,
        registration_number: input.registration_number,
      },
      { transaction }
    );

    await transaction.commit();

    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + SESSION_LENGTH_SECONDS);

    console.log("[KYB] Verification initiated:", {
      user_id: userId,
      kyb_id: kybVerification.id,
      scan_ref: idenfyResponse.scanRef,
      company: input.company_name,
      attempt: attemptSeq,
    });

    return {
      kyb_id: kybVerification.id,
      provider: "idenfy",
      provider_ref: idenfyResponse.scanRef,
      verification_url: idenfyResponse.authUrl,
      expires_at: expiresAt,
      status: "in_progress",
      company_name: input.company_name,
      registration_number: input.registration_number,
    };
  } catch (error) {
    await transaction.rollback();
    console.error("[KYB] Initiation failed:", error);
    throw error;
  }
}

/**
 * Handle iDenfy KYB webhook callback
 */
export async function handleKYBWebhook(
  payload: IdenfyWebhookPayload
): Promise<void> {
  const transaction = await db.sequelize.transaction();

  try {
    console.log("[KYB] Webhook received:", {
      scanRef: payload.scanRef,
      clientId: payload.clientId,
      status: payload.status.overall,
      company: payload.companyData?.companyName,
    });

    // 1. Find verification record
    const kyb = await db.KybVerification.findOne({
      where: { provider_ref: payload.scanRef },
      transaction,
    });

    if (!kyb) {
      // Store orphaned webhook for debugging
      await db.KybWebhookEvent.create(
        {
          provider: "idenfy",
          event_type: "verification.unknown",
          payload_json: payload,
          received_at: new Date(),
        },
        { transaction }
      );

      await transaction.commit();
      console.warn("[KYB] Webhook for unknown scanRef:", payload.scanRef);
      return;
    }

    // 2. Log webhook event
    await db.KybWebhookEvent.create(
      {
        kyb_id: kyb.id,
        provider: "idenfy",
        event_type: `verification.${payload.status.overall.toLowerCase()}`,
        payload_json: payload,
        received_at: new Date(),
        processed_at: new Date(),
      },
      { transaction }
    );

    // 3. Determine final status
    const finalStatus = mapIdenfyStatusToKYBStatus(payload.status.overall);

    // Skip if already processed
    if (kyb.status !== "in_progress") {
      console.log("[KYB] Already processed:", {
        kyb_id: kyb.id,
        current_status: kyb.status,
      });
      await transaction.commit();
      return;
    }

    // 4. Calculate expiry date for passed verifications
    let expiresAt: Date | null = null;
    if (finalStatus === "passed") {
      expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + KYB_VALIDITY_YEARS);
    }

    // 5. Update KYB verification
    await kyb.update(
      {
        status: finalStatus,
        completed_at: new Date(),
        expires_at: expiresAt,
        failure_reason: getFailureReason(payload),
        raw_result_json: {
          status: payload.status,
          companyData: payload.companyData,
          platform: payload.platform,
          clientIp: payload.clientIp,
          finishTime: payload.finishTime,
        },
      },
      { transaction }
    );

    // 6. Process verification components
    await processKYBComponents(kyb.id, payload, transaction);

    // 7. Store beneficial owners if provided
    if (payload.ubo && payload.ubo.length > 0) {
      await storeBeneficialOwners(kyb.id, payload.ubo, transaction);
    }

    // 8. Update user KYB status
    await db.UserKybStatus.update(
      {
        status: finalStatus,
        passed_at: finalStatus === "passed" ? new Date() : null,
        expires_at: expiresAt,
        last_check_at: new Date(),
      },
      {
        where: { user_id: kyb.user_id },
        transaction,
      }
    );

    await transaction.commit();

    console.log("[KYB] Webhook processed successfully:", {
      kyb_id: kyb.id,
      user_id: kyb.user_id,
      final_status: finalStatus,
      expires_at: expiresAt,
    });

    // 9. Send notification to user (async, outside transaction)
    sendKYBResultNotification(kyb.user_id, finalStatus).catch((error) => {
      console.error("[KYB] Notification failed:", error);
    });
  } catch (error) {
    await transaction.rollback();
    console.error("[KYB] Webhook processing failed:", error);
    throw error;
  }
}

/**
 * Process individual KYB components from webhook
 */
async function processKYBComponents(
  kybId: string,
  payload: IdenfyWebhookPayload,
  transaction: any
): Promise<void> {
  const components = [];

  // Company registry verification
  if (payload.companyData) {
    components.push({
      kind: "company_registry",
      status: payload.companyData.companyName ? "passed" : "failed",
      details_json: {
        companyName: payload.companyData.companyName,
        companyCode: payload.companyData.companyCode,
        companyCountry: payload.companyData.companyCountry,
        companyType: payload.companyData.companyType,
        registrationDate: payload.companyData.registrationDate,
        registeredAddress: payload.companyData.registeredAddress,
        vatNumber: payload.companyData.vatNumber,
        businessActivity: payload.companyData.businessActivity,
        numberOfEmployees: payload.companyData.numberOfEmployees,
      },
    });
  }

  // Document verification
  if (payload.documents && payload.documents.length > 0) {
    const allDocsVerified = payload.documents.every(
      (doc) => doc.status === "VERIFIED"
    );

    components.push({
      kind: "document_verification",
      status: allDocsVerified ? "passed" : "failed",
      details_json: {
        documents: payload.documents,
      },
    });
  }

  // AML/Sanctions screening
  if (payload.aml && payload.aml.length > 0) {
    const amlResults = payload.aml.find(
      (check) => check.status.serviceUsed && check.status.checkSuccessful
    );

    if (amlResults) {
      const hasSanctions = amlResults.data?.some((item) => item.isSanctioned);
      const isPep = amlResults.data?.some((item) => item.isPep);

      components.push({
        kind: "sanctions_screening",
        status: hasSanctions ? "failed" : "passed",
        details_json: {
          serviceUsed: amlResults.serviceName,
          overallStatus: amlResults.status.overallStatus,
          hasSanctions,
          isPep,
          matches: amlResults.data,
        },
      });

      if (isPep) {
        components.push({
          kind: "pep_check",
          status: "requires_review",
          details_json: {
            pepMatches: amlResults.data?.filter((item) => item.isPep),
          },
        });
      }
    }
  }

  // UBO verification
  if (payload.ubo && payload.ubo.length > 0) {
    const allUbosVerified = payload.ubo.every(
      (ubo) => ubo.verificationStatus === "VERIFIED"
    );
    const anyUboSanctioned = payload.ubo.some((ubo) => ubo.isSanctioned);

    components.push({
      kind: "ubo_verification",
      status: anyUboSanctioned
        ? "failed"
        : allUbosVerified
        ? "passed"
        : "requires_review",
      details_json: {
        totalUbos: payload.ubo.length,
        ubos: payload.ubo,
      },
    });
  }

  // Create all components
  for (const [index, component] of components.entries()) {
    await db.KybComponent.create(
      {
        kyb_id: kybId,
        ...component,
        component_order: index + 1,
      },
      { transaction }
    );
  }
}

/**
 * Store beneficial owners from webhook
 */
async function storeBeneficialOwners(
  kybId: string,
  ubos: any[],
  transaction: any
): Promise<void> {
  for (const ubo of ubos) {
    await db.BeneficialOwner.create(
      {
        kyb_id: kybId,
        full_name: `${ubo.firstName || ""} ${ubo.lastName || ""}`.trim(),
        ownership_percentage: ubo.ownershipPercentage || 0,
        nationality: ubo.nationality,
        date_of_birth: ubo.dateOfBirth ? new Date(ubo.dateOfBirth) : null,
        is_pep: ubo.isPep || false,
        sanctions_hit: ubo.isSanctioned || false,
        adverse_media_hit: false,
        verification_status: mapUboVerificationStatus(ubo.verificationStatus),
      },
      { transaction }
    );
  }
}

/**
 * Get KYB status by ID
 */
export async function getKYBStatus(
  kybId: string,
  userId: string
): Promise<any> {
  const kyb = await db.KybVerification.findOne({
    where: { id: kybId, user_id: userId },
    include: [
      {
        model: db.KybComponent,
        as: "components",
        attributes: ["kind", "status", "score", "details_json"],
      },
      {
        model: db.BeneficialOwner,
        as: "beneficial_owners",
        attributes: [
          "id",
          "full_name",
          "ownership_percentage",
          "nationality",
          "date_of_birth",
          "is_pep",
          "sanctions_hit",
          "adverse_media_hit",
          "verification_status",
        ],
      },
    ],
  });

  if (!kyb) {
    throw new Error("KYB verification not found");
  }

  return {
    id: kyb.id,
    company_name: kyb.company_name,
    registration_number: kyb.registration_number,
    registration_country: kyb.registration_country,
    status: kyb.status,
    provider: kyb.provider,
    started_at: kyb.started_at,
    completed_at: kyb.completed_at,
    expires_at: kyb.expires_at,
    failure_reason: kyb.failure_reason,
    components: kyb.components,
    beneficial_owners: kyb.beneficial_owners,
  };
}

/**
 * Get user's current KYB status (for gating)
 */
export async function getUserKYBStatus(userId: string): Promise<UserKYBStatus> {
  const kybStatus = await db.UserKybStatus.findOne({
    where: { user_id: userId },
  });

  if (!kybStatus) {
    return {
      status: "never",
      is_valid: false,
      renewals_this_year: 0,
      can_renew: true,
    };
  }

  const isValid =
    kybStatus.status === "passed" &&
    kybStatus.expires_at &&
    new Date(kybStatus.expires_at) > new Date();

  const canRenew = kybStatus.renewals_this_year < MAX_YEARLY_RENEWALS;

  return {
    status: kybStatus.status,
    passed_at: kybStatus.passed_at,
    expires_at: kybStatus.expires_at,
    is_valid: isValid,
    renewals_this_year: kybStatus.renewals_this_year,
    can_renew: canRenew,
    last_kyb_id: kybStatus.last_kyb_id,
    company_name: kybStatus.company_name,
    registration_number: kybStatus.registration_number,
  };
}

/**
 * Check and update expired KYB statuses (Cron job)
 */
export async function checkExpiredKYBs(): Promise<void> {
  const expiredKYBs = await db.UserKybStatus.findAll({
    where: {
      status: "passed",
      expires_at: {
        [Op.lte]: new Date(),
      },
    },
  });

  for (const kybStatus of expiredKYBs) {
    await kybStatus.update({ status: "expired" });

    console.log("[KYB] Expired:", {
      user_id: kybStatus.user_id,
      company: kybStatus.company_name,
      expired_at: kybStatus.expires_at,
    });

    sendKYBExpiryNotification(kybStatus.user_id).catch((error) => {
      console.error("[KYB] Expiry notification failed:", error);
    });
  }

  console.log(`[KYB] Processed ${expiredKYBs.length} expired KYBs`);
}

// ===== Helper Functions =====

function mapIdenfyStatusToKYBStatus(
  idenfyStatus: string
): "in_progress" | "passed" | "failed" | "expired" | "canceled" {
  switch (idenfyStatus) {
    case "APPROVED":
      return "passed";
    case "DENIED":
    case "SUSPECTED":
      return "failed";
    case "REVIEWING":
      return "in_progress";
    case "EXPIRED":
      return "expired";
    case "ACTIVE":
      return "in_progress";
    default:
      return "failed";
  }
}

function mapUboVerificationStatus(
  status?: string
): "pending" | "verified" | "failed" {
  if (!status) return "pending";

  switch (status.toUpperCase()) {
    case "VERIFIED":
    case "APPROVED":
      return "verified";
    case "DENIED":
    case "REJECTED":
      return "failed";
    default:
      return "pending";
  }
}

function getFailureReason(payload: IdenfyWebhookPayload): string | null {
  const reasons = [];

  if (payload.status.denyReasons && payload.status.denyReasons.length > 0) {
    reasons.push(...payload.status.denyReasons);
  }

  if (
    payload.status.suspicionReasons &&
    payload.status.suspicionReasons.length > 0
  ) {
    reasons.push(...payload.status.suspicionReasons);
  }

  return reasons.length > 0 ? reasons.join("; ") : null;
}

function mapLanguageToLocale(language: string): string {
  const mapping: { [key: string]: string } = {
    en: "en",
    ar: "ar",
    fr: "fr",
    es: "es",
    de: "de",
  };

  return mapping[language.toLowerCase()] || "en";
}

async function sendKYBResultNotification(
  userId: string,
  status: string
): Promise<void> {
  console.log("[KYB] Notification sent:", { user_id: userId, status });
}

async function sendKYBExpiryNotification(userId: string): Promise<void> {
  console.log("[KYB] Expiry notification sent:", { user_id: userId });
}

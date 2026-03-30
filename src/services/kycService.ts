// services/kycService.ts
import { db } from "../models";
import {
  generateIdenfyToken,
  IdenfyTokenRequest,
  IdenfyWebhookPayload,
} from "./idenfyService";
import { Op } from "sequelize";
import crypto from "crypto";

export interface KYCInitiationResult {
  kyc_id: string;
  provider: string;
  provider_ref: string;
  verification_url: string;
  qr_code_url?: string;
  expires_at: Date;
  status: string;
}

export interface UserKYCStatus {
  status: "never" | "in_progress" | "passed" | "failed" | "expired";
  passed_at?: Date;
  expires_at?: Date;
  is_valid: boolean;
  renewals_this_year: number;
  can_renew: boolean;
  last_kyc_id?: string;
}

// Constants
const MAX_YEARLY_RENEWALS = 3;
const KYC_VALIDITY_YEARS = 3;
const SESSION_LENGTH_SECONDS = 600; // 10 minutes

/**
 * Initiate KYC verification for user
 */
export async function initiateKYC(
  userId: string,
  userAgent?: string,
  ipAddress?: string
): Promise<KYCInitiationResult> {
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
    const kycStatus = await db.UserKycStatus.findOne({
      where: { user_id: userId },
      transaction,
    });

    if (kycStatus && kycStatus.renewals_this_year >= MAX_YEARLY_RENEWALS) {
      throw new Error(
        `Maximum ${MAX_YEARLY_RENEWALS} KYC verification attempts per year exceeded`
      );
    }

    // 3. Check if there's an active in-progress KYC
    const activeKYC = await db.KycVerification.findOne({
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

    if (activeKYC && activeKYC.provider_ref) {
      // Return existing session
      await transaction.commit();

      const expiresAt = new Date(activeKYC.started_at);
      expiresAt.setSeconds(expiresAt.getSeconds() + SESSION_LENGTH_SECONDS);

      return {
        kyc_id: activeKYC.id,
        provider: "idenfy",
        provider_ref: activeKYC.provider_ref,
        verification_url: `${process.env.IDENFY_BASE_URL}/api/v2/redirect?authToken=${activeKYC.provider_ref}`,
        expires_at: expiresAt,
        status: "in_progress",
      };
    }

    // 4. Generate iDenfy token
    const frontendUrl = process.env.FRONTEND_URL;
    const backendUrl = process.env.API_URL;

    const tokenRequest: IdenfyTokenRequest = {
      clientId: userId,
      firstName: user.first_name || undefined,
      lastName: user.last_name || undefined,
      successUrl: `${frontendUrl}/kyc/success`,
      errorUrl: `${frontendUrl}/kyc/error`,
      unverifiedUrl: `${frontendUrl}/kyc/unverified`,
      callbackUrl: `${backendUrl}/api/v1/kyc/webhook`,
      locale: mapLanguageToLocale(user.language || "en"),
      expiryTime: 86400, // 24 hours
      sessionLength: SESSION_LENGTH_SECONDS,
      showInstructions: true,
      documents: ["PASSPORT", "ID_CARD", "RESIDENCE_PERMIT", "DRIVER_LICENSE"],
      tokenType: "IDENTIFICATION", // ✅ KYC-specific
    };

    console.log("[KYC] Token request URLs:", {
      successUrl: tokenRequest.successUrl,
      errorUrl: tokenRequest.errorUrl,
      callbackUrl: tokenRequest.callbackUrl,
    });

    const idenfyResponse = await generateIdenfyToken(tokenRequest);

    // 5. Calculate attempt sequence
    const attemptSeq = (kycStatus?.renewals_this_year || 0) + 1;

    // 6. Create KYC verification record
    const kycVerification = await db.KycVerification.create(
      {
        user_id: userId,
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

    // 7. Update or create user KYC status
    await db.UserKycStatus.upsert(
      {
        user_id: userId,
        status: "in_progress",
        last_kyc_id: kycVerification.id,
        renewals_this_year: attemptSeq,
        last_check_at: new Date(),
      },
      { transaction }
    );

    await transaction.commit();

    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + SESSION_LENGTH_SECONDS);

    console.log("[KYC] Verification initiated:", {
      user_id: userId,
      kyc_id: kycVerification.id,
      scan_ref: idenfyResponse.scanRef,
      attempt: attemptSeq,
    });

    console.log("idenfy response ==> ", idenfyResponse);

    return {
      kyc_id: kycVerification.id,
      provider: "idenfy",
      provider_ref: idenfyResponse.scanRef,
      // verification_url: idenfyResponse.authUrl,
      verification_url: `https://ivs.idenfy.com/api/v2/redirect?authToken=${idenfyResponse.authToken}`,
      expires_at: expiresAt,
      status: "in_progress",
    };
  } catch (error) {
    await transaction.rollback();
    console.error("[KYC] Initiation failed:", error);
    throw error;
  }
}

/**
 * Handle iDenfy webhook callback
 */
export async function handleKYCWebhook(
  payload: IdenfyWebhookPayload
): Promise<void> {
  const transaction = await db.sequelize.transaction();

  try {
    console.log("[KYC] Webhook received:", {
      scanRef: payload.scanRef,
      clientId: payload.clientId,
      status: payload.status.overall,
    });

    console.log("payload ==> ", JSON.stringify(payload));

    // 1. Find verification record
    const kyc = await db.KycVerification.findOne({
      where: { provider_ref: payload.scanRef },
      transaction,
    });

    if (!kyc) {
      // Store orphaned webhook for debugging
      await db.KycWebhookEvent.create(
        {
          provider: "idenfy",
          event_type: "verification.unknown",
          payload_json: payload,
          received_at: new Date(),
        },
        { transaction }
      );

      await transaction.commit();
      console.warn("[KYC] Webhook for unknown scanRef:", payload.scanRef);
      return;
    }

    // 2. Log webhook event
    await db.KycWebhookEvent.create(
      {
        kyc_id: kyc.id,
        provider: "idenfy",
        event_type: `verification.${payload.status.overall.toLowerCase()}`,
        payload_json: payload,
        received_at: new Date(),
        processed_at: new Date(),
      },
      { transaction }
    );

    // 3. Determine final status
    const finalStatus = mapIdenfyStatusToKYCStatus(payload.status.overall);

    // Skip if already processed
    if (kyc.status !== "in_progress" && kyc.status !== "reviewing") {
      console.log("[KYC] Already processed:", {
        kyc_id: kyc.id,
        current_status: kyc.status,
      });
      await transaction.commit();
      return;
    }

    // 4. Calculate expiry date for passed verifications
    let expiresAt: Date | null = null;
    if (finalStatus === "passed") {
      expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + KYC_VALIDITY_YEARS);
    }

    // 5. Update KYC verification
    await kyc.update(
      {
        status: finalStatus,
        completed_at: new Date(),
        expires_at: expiresAt,
        failure_reason: getFailureReason(payload),
        raw_result_json: {
          status: payload.status,
          platform: payload.platform,
          clientIp: payload.clientIp,
          finishTime: payload.finishTime,
        },
      },
      { transaction }
    );

    // 6. Process verification components
    await processKYCComponents(kyc.id, payload, transaction);

    // 7. Store verified documents if approved
    if (finalStatus === "passed" && payload.data) {
      await storeVerifiedDocuments(kyc.user_id, payload.data, transaction);
    }

    // 8. Update user KYC status
    await db.UserKycStatus.update(
      {
        status: finalStatus,
        passed_at: finalStatus === "passed" ? new Date() : null,
        expires_at: expiresAt,
        last_check_at: new Date(),
      },
      {
        where: { user_id: kyc.user_id },
        transaction,
      }
    );

    await transaction.commit();

    console.log("[KYC] Webhook processed successfully:", {
      kyc_id: kyc.id,
      user_id: kyc.user_id,
      final_status: finalStatus,
      expires_at: expiresAt,
    });

    // 9. Send notification to user (async, outside transaction)
    sendKYCResultNotification(kyc.user_id, finalStatus).catch((error) => {
      console.error("[KYC] Notification failed:", error);
    });
  } catch (error) {
    await transaction.rollback();
    console.error("[KYC] Webhook processing failed:", error);
    throw error;
  }
}

/**
 * Process individual KYC components from webhook
 */
async function processKYCComponents(
  kycId: string,
  payload: IdenfyWebhookPayload,
  transaction: any
): Promise<void> {
  const components = [];

  // Document authentication
  if (payload.status.autoDocument || payload.status.manualDocument) {
    components.push({
      kind: "document_auth",
      status: mapDocumentStatus(
        payload.status.autoDocument || payload.status.manualDocument
      ),
      details_json: {
        autoStatus: payload.status.autoDocument,
        manualStatus: payload.status.manualDocument,
        docType: payload.data?.docType,
        docNumber: payload.data?.docNumber,
        docExpiry: payload.data?.docExpiry,
        selectedCountry: payload.data?.selectedCountry,
      },
    });
  }

  // Face match
  if (payload.status.autoFace || payload.status.manualFace) {
    components.push({
      kind: "face_match",
      status: mapFaceStatus(
        payload.status.autoFace || payload.status.manualFace
      ),
      details_json: {
        autoStatus: payload.status.autoFace,
        manualStatus: payload.status.manualFace,
      },
    });
  }

  // Liveness detection
  if (payload.LID) {
    components.push({
      kind: "liveness",
      status:
        payload.LID.suspicionReasons && payload.LID.suspicionReasons.length > 0
          ? "failed"
          : "passed",
      details_json: {
        suspicionReasons: payload.LID.suspicionReasons,
        fraudTags: payload.LID.fraudTags,
        mismatchTags: payload.LID.mismatchTags,
      },
    });
  }

  // AML/Sanctions check
  if (payload.aml && payload.aml.length > 0) {
    const amlResults = payload.aml.find(
      (check) => check.status.serviceUsed && check.status.checkSuccessful
    );

    if (amlResults) {
      const hasSanctions = amlResults.data?.some((item) => item.isSanctioned);
      const isPep = amlResults.data?.some((item) => item.isPep);
      const hasAdverseMedia = amlResults.data?.some(
        (item) => item.isAdverseMedia
      );

      components.push({
        kind: "sanctions",
        status: hasSanctions ? "failed" : "passed",
        details_json: {
          serviceUsed: amlResults.serviceName,
          overallStatus: amlResults.status.overallStatus,
          hasSanctions,
          isPep,
          hasAdverseMedia,
          matches: amlResults.data,
        },
      });
    }
  }

  // Proof of address (if available)
  if (payload.data?.address) {
    components.push({
      kind: "proof_of_address",
      status: "passed",
      details_json: {
        address: payload.data.address,
        extractedFromDocument: true,
      },
    });
  }

  // Create all components
  for (const [index, component] of components.entries()) {
    await db.KycComponent.create(
      {
        kyc_id: kycId,
        ...component,
        component_order: index + 1,
      },
      { transaction }
    );
  }
}

/**
 * Store verified documents in user_documents table
 */
async function storeVerifiedDocuments(
  userId: string,
  data: IdenfyWebhookPayload["data"],
  transaction: any
): Promise<void> {
  // Determine document type
  const docTypeCode = mapIdenfyDocTypeToOurs(data.docType);

  if (!docTypeCode) {
    console.warn("[KYC] Unknown document type:", data.docType);
    return;
  }

  // Calculate expiry date
  let expiresAt: Date | null = null;
  if (data.docExpiry) {
    expiresAt = new Date(data.docExpiry);
  }

  // Encrypt sensitive data
  const encryptedDocNumber = data.docNumber
    ? encryptDocumentNumber(data.docNumber)
    : null;

  // Check if document already exists
  const existing = await db.UserDocument.findOne({
    where: {
      user_id: userId,
      doc_type: docTypeCode,
      source: "idenfy",
      status: "verified",
    },
    transaction,
  });

  if (existing) {
    // Update existing
    await existing.update(
      {
        verified_at: new Date(),
        expires_at: expiresAt,
        document_number: encryptedDocNumber,
        issuing_country: data.docIssuingCountry || data.docNationality,
        metadata_json: {
          first_name: data.docFirstName,
          last_name: data.docLastName,
          date_of_birth: data.docDob,
          nationality: data.docNationality,
          personal_code: data.docPersonalCode,
          date_of_issue: data.docDateOfIssue,
          sex: data.docSex,
          birth_place: data.birthPlace,
          authority: data.authority,
          address: data.address,
        },
      },
      { transaction }
    );
  } else {
    // Create new
    await db.UserDocument.create(
      {
        user_id: userId,
        doc_type: docTypeCode,
        source: "idenfy",
        status: "verified",
        verified_at: new Date(),
        expires_at: expiresAt,
        document_number: encryptedDocNumber,
        issuing_country: data.docIssuingCountry || data.docNationality,
        metadata_json: {
          first_name: data.docFirstName,
          last_name: data.docLastName,
          date_of_birth: data.docDob,
          nationality: data.docNationality,
          personal_code: data.docPersonalCode,
          date_of_issue: data.docDateOfIssue,
          sex: data.docSex,
          birth_place: data.birthPlace,
          authority: data.authority,
          address: data.address,
        },
      },
      { transaction }
    );
  }

  // If address is present, store proof of address
  if (data.address) {
    await db.UserDocument.upsert(
      {
        user_id: userId,
        doc_type: "PROOF_OF_ADDRESS",
        source: "idenfy",
        status: "verified",
        verified_at: new Date(),
        expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
        metadata_json: {
          address: data.address,
          extracted_from_document: true,
          document_type: data.docType,
        },
      },
      { transaction }
    );
  }
}

/**
 * Get KYC status by ID
 */
export async function getKYCStatus(
  kycId: string,
  userId: string
): Promise<any> {
  const kyc = await db.KycVerification.findOne({
    where: { id: kycId, user_id: userId },
    include: [
      {
        model: db.KycComponent,
        as: "components",
        attributes: ["kind", "status", "score", "details_json"],
      },
    ],
  });

  if (!kyc) {
    throw new Error("KYC verification not found");
  }

  return {
    id: kyc.id,
    status: kyc.status,
    provider: kyc.provider,
    started_at: kyc.started_at,
    completed_at: kyc.completed_at,
    expires_at: kyc.expires_at,
    failure_reason: kyc.failure_reason,
    components: kyc.components,
  };
}

/**
 * Get user's current KYC status (for gating)
 */
export async function getUserKYCStatus(userId: string): Promise<UserKYCStatus> {
  const kycStatus = await db.UserKycStatus.findOne({
    where: { user_id: userId },
  });

  if (!kycStatus) {
    return {
      status: "never",
      is_valid: false,
      renewals_this_year: 0,
      can_renew: true,
    };
  }

  const isValid =
    kycStatus.status === "passed" &&
    kycStatus.expires_at &&
    new Date(kycStatus.expires_at) > new Date();

  const canRenew = kycStatus.renewals_this_year < MAX_YEARLY_RENEWALS;

  return {
    status: kycStatus.status,
    passed_at: kycStatus.passed_at,
    expires_at: kycStatus.expires_at,
    is_valid: isValid,
    renewals_this_year: kycStatus.renewals_this_year,
    can_renew: canRenew,
    last_kyc_id: kycStatus.last_kyc_id,
  };
}

/**
 * Check and update expired KYC statuses (Cron job)
 */
export async function checkExpiredKYCs(): Promise<void> {
  const expiredKYCs = await db.UserKycStatus.findAll({
    where: {
      status: "passed",
      expires_at: {
        [Op.lte]: new Date(),
      },
    },
  });

  for (const kycStatus of expiredKYCs) {
    await kycStatus.update({ status: "expired" });

    console.log("[KYC] Expired:", {
      user_id: kycStatus.user_id,
      expired_at: kycStatus.expires_at,
    });

    // Send expiry notification
    sendKYCExpiryNotification(kycStatus.user_id).catch((error) => {
      console.error("[KYC] Expiry notification failed:", error);
    });
  }

  console.log(`[KYC] Processed ${expiredKYCs.length} expired KYCs`);
}

// ===== Helper Functions =====

function mapIdenfyStatusToKYCStatus(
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

function mapDocumentStatus(
  status?: string
): "passed" | "failed" | "inconclusive" {
  if (!status) return "inconclusive";

  const passedStatuses = ["DOC_VALIDATED", "APPROVED"];
  return passedStatuses.includes(status) ? "passed" : "failed";
}

function mapFaceStatus(status?: string): "passed" | "failed" | "inconclusive" {
  if (!status) return "inconclusive";

  const passedStatuses = ["FACE_MATCH", "APPROVED"];
  return passedStatuses.includes(status) ? "passed" : "failed";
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

  if (
    payload.status.autoDocument &&
    payload.status.autoDocument !== "DOC_VALIDATED"
  ) {
    reasons.push(`Document: ${payload.status.autoDocument}`);
  }

  if (payload.status.autoFace && payload.status.autoFace !== "FACE_MATCH") {
    reasons.push(`Face: ${payload.status.autoFace}`);
  }

  return reasons.length > 0 ? reasons.join("; ") : null;
}

function mapIdenfyDocTypeToOurs(idenfyType?: string): string | null {
  const mapping: { [key: string]: string } = {
    PASSPORT: "PASSPORT",
    ID_CARD: "EMIRATES_ID",
    NATIONAL_ID: "EMIRATES_ID",
    RESIDENCE_PERMIT: "RESIDENCE_PERMIT",
    DRIVER_LICENSE: "DRIVER_LICENSE",
  };

  return idenfyType ? mapping[idenfyType] || null : null;
}

function mapLanguageToLocale(language: string): string {
  const mapping: { [key: string]: string } = {
    en: "en",
    ar: "ar",
    fr: "fr",
    es: "es",
    de: "de",
    it: "it",
    pt: "pt",
    ru: "ru",
    zh: "zh",
  };

  return mapping[language.toLowerCase()] || "en";
}

function encryptDocumentNumber(docNumber: string): string {
  const algorithm = "aes-256-cbc";
  const key = Buffer.from(process.env.TOTP_ENCRYPTION_KEY || "", "hex");
  
  if (key.length !== 32) {
    throw new Error("TOTP_ENCRYPTION_KEY must be 32 bytes (64 hex characters)");
  }
  
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(docNumber, "utf8", "hex");
  encrypted += cipher.final("hex");

  return `${iv.toString("hex")}:${encrypted}`;
}

async function sendKYCResultNotification(
  userId: string,
  status: string
): Promise<void> {
  // Implement email/SMS notification
  console.log("[KYC] Notification sent:", { user_id: userId, status });
}

async function sendKYCExpiryNotification(userId: string): Promise<void> {
  // Implement expiry notification
  console.log("[KYC] Expiry notification sent:", { user_id: userId });
}

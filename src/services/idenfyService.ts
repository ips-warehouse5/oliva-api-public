// services/idenfyService.ts (CONSOLIDATED VERSION)
import axios, { AxiosInstance } from "axios";

// ===== TYPES =====

export type IdenfyTokenType = "IDENTIFICATION" | "BUSINESS";

export interface IdenfyTokenRequest {
  // Common fields
  clientId: string;
  successUrl: string;
  errorUrl: string;
  unverifiedUrl?: string;
  callbackUrl: string;
  locale?: string;
  expiryTime?: number;
  sessionLength?: number;
  showInstructions?: boolean;
  country?: string;

  // Token type
  tokenType?: IdenfyTokenType; // 'IDENTIFICATION' (default) or 'BUSINESS'

  // KYC-specific fields (for individuals)
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  nationality?: string;
  documents?: string[]; // ['PASSPORT', 'ID_CARD', etc.]

  // KYB-specific fields (for businesses)
  companyName?: string;
  companyCode?: string;
  companyCountry?: string;
}

export interface IdenfyTokenResponse {
  authToken: string;
  scanRef: string;
  clientId: string;
  authUrl: string; // Use this to redirect user
  personScanRef?: string; // For KYC
  companyName?: string; // For KYB
  companyCode?: string; // For KYB
  tokenType: string;
  // ... other fields from iDenfy
}

export interface IdenfyWebhookPayload {
  platform: string;
  clientId: string;
  scanRef: string;
  externalRef?: string;
  startTime: number;
  finishTime: number;
  clientIp?: string;
  clientIpCountry?: string;
  clientLocation?: string;

  status: {
    overall:
      | "APPROVED"
      | "DENIED"
      | "SUSPECTED"
      | "REVIEWING"
      | "ACTIVE"
      | "EXPIRED";
    suspicionReasons?: string[];
    denyReasons?: string[];
    autoDocument?: string;
    autoFace?: string;
    manualDocument?: string;
    manualFace?: string;
  };

  // KYC data (for individuals)
  data?: {
    docFirstName?: string;
    docLastName?: string;
    docNumber?: string;
    docPersonalCode?: string;
    docExpiry?: string;
    docDob?: string;
    docDateOfIssue?: string;
    docType?: string;
    docSex?: string;
    docNationality?: string;
    docIssuingCountry?: string;
    birthPlace?: string;
    authority?: string;
    address?: string;
    selectedCountry?: string;
  };

  // KYB data (for businesses)
  companyData?: {
    companyName?: string;
    companyCode?: string;
    companyCountry?: string;
    companyType?: string;
    registrationDate?: string;
    registeredAddress?: string;
    vatNumber?: string;
    directors?: Array<{
      firstName?: string;
      lastName?: string;
      position?: string;
      dateOfBirth?: string;
    }>;
    shareholders?: Array<{
      name?: string;
      sharePercentage?: number;
      type?: string;
    }>;
    businessActivity?: string;
    numberOfEmployees?: number;
  };

  fileUrls?: {
    FRONT?: string;
    BACK?: string;
    FACE?: string;
  };

  // AML screening (both KYC and KYB)
  aml?: Array<{
    status: {
      serviceSuspected: boolean;
      checkSuccessful: boolean;
      serviceFound: boolean;
      serviceUsed: boolean;
      overallStatus: "NOT_SUSPECTED" | "SUSPECTED";
    };
    data?: Array<{
      name?: string;
      surname?: string;
      type?: string;
      reason?: string[];
      nationality?: string;
      dob?: string;
      suspicionLevel?: string;
      lastUpdate?: string;
      positions?: string[];
      isPep?: boolean;
      isSanctioned?: boolean;
      isAdverseMedia?: boolean;
      isFitnessProbity?: boolean;
    }>;
    serviceName: string;
    serviceGroupType: string;
    uid: string;
    errorMessage?: string;
  }>;

  // Liveness/fraud detection
  LID?: {
    suspicionReasons?: string[];
    fraudTags?: string[];
    mismatchTags?: string[];
  };

  // UBO data (for KYB)
  ubo?: Array<{
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    nationality?: string;
    ownershipPercentage?: number;
    isPep?: boolean;
    isSanctioned?: boolean;
    verificationStatus?: string;
  }>;

  // Documents (for KYB)
  documents?: Array<{
    type: string;
    status: string;
    data?: any;
  }>;
}

// ===== SERVICE FUNCTIONS =====

/**
 * Create axios instance for iDenfy API
 */
function createIdenfyClient(): AxiosInstance {
  return axios.create({
    baseURL: process.env.IDENFY_BASE_URL || "https://ivs.idenfy.com",
    auth: {
      username: process.env.IDENFY_API_KEY!,
      password: process.env.IDENFY_API_SECRET!,
    },
    headers: {
      "Content-Type": "application/json",
    },
    timeout: 30000,
  });
}

/**
 * Generate verification token (works for both KYC and KYB)
 *
 * @param request - Token request with tokenType: 'IDENTIFICATION' (KYC) or 'BUSINESS' (KYB)
 * @returns Token response with authUrl for redirection
 */
export async function generateIdenfyToken(
  request: IdenfyTokenRequest
): Promise<IdenfyTokenResponse> {
  try {
    const client = createIdenfyClient();

    // Log the request type
    const verificationType = request.tokenType === "BUSINESS" ? "KYB" : "KYC";
    console.log(`[iDenfy ${verificationType}] Generating token:`, {
      clientId: request.clientId,
      tokenType: request.tokenType || "IDENTIFICATION",
      company: request.companyName,
      person: request.firstName
        ? `${request.firstName} ${request.lastName}`
        : undefined,
    });

    const response = await client.post<IdenfyTokenResponse>(
      "/api/v2/token",
      request
    );

    console.log(`[iDenfy ${verificationType}] Token generated:`, {
      scanRef: response.data.scanRef,
      clientId: response.data.clientId,
      authUrl: response.data.authUrl,
    });

    return response.data;
  } catch (error: any) {
    console.error("[iDenfy] Token generation failed:", {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    throw new Error(
      `iDenfy token generation failed: ${
        error.response?.data?.message || error.message
      }`
    );
  }
}

/**
 * Get verification status by scanRef (works for both KYC and KYB)
 */
export async function getIdenfyVerificationStatus(
  scanRef: string
): Promise<any> {
  try {
    const client = createIdenfyClient();

    const response = await client.get(`/api/v2/status`, {
      params: { scanRef },
    });

    console.log("[iDenfy] Status retrieved:", {
      scanRef,
      status: response.data.status?.overall,
    });

    return response.data;
  } catch (error: any) {
    console.error("[iDenfy] Status check failed:", {
      scanRef,
      error: error.response?.data,
    });

    throw new Error(`Failed to get verification status: ${error.message}`);
  }
}

/**
 * Delete verification data (GDPR compliance)
 * Works for both KYC and KYB
 */
export async function deleteIdenfyVerificationData(
  scanRef: string
): Promise<void> {
  try {
    const client = createIdenfyClient();

    await client.delete(`/api/v2/data/${scanRef}`);
    console.log("[iDenfy] Verification data deleted:", scanRef);
  } catch (error: any) {
    console.error("[iDenfy] Data deletion failed:", {
      scanRef,
      error: error.response?.data,
    });
    throw error;
  }
}

/**
 * Validate webhook signature (if iDenfy provides HMAC)
 */
export function validateIdenfyWebhookSignature(
  payload: string,
  signature: string
): boolean {
  // iDenfy typically uses IP whitelisting instead of HMAC
  // Implement HMAC validation if your iDenfy plan includes it
  return true;
}

/**
 * Determine if webhook is for KYC or KYB
 */
export function getVerificationType(
  payload: IdenfyWebhookPayload
): "KYC" | "KYB" {
  // If companyData exists, it's KYB; otherwise KYC
  return payload.companyData ? "KYB" : "KYC";
}

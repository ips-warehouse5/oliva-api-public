import twilio from "twilio";
import envs from "../utils/envConfig";

const client = twilio(envs.TWILIO_ACCOUNT_SID, envs.TWILIO_AUTH_TOKEN);

// Send OTP via Twilio Verify
export const sendPhoneOTP = async (phoneNumber: string) => {
  try {
    const verification = await client.verify.v2
      .services(envs.TWILIO_VERIFY_SERVICE_SID)
      .verifications.create({
        to: phoneNumber,
        channel: "sms",
      });

    console.log("OTP sent:", verification.sid);
    return { success: true };
  } catch (error: any) {
    console.error("Error sending OTP via Twilio:", {
      message: error.message,
      code: error.code,
      status: error.status,
      moreInfo: error.moreInfo,
      stack: error.stack,
    });
    throw new Error("Failed to send OTP via SMS");
  }
};

// Verify OTP code
export const verifyPhoneOTP = async (phoneNumber: string, code: string) => {
  try {
    const verificationCheck = await client.verify.v2
      .services(envs.TWILIO_VERIFY_SERVICE_SID)
      .verificationChecks.create({
        to: phoneNumber,
        code,
      });
    if (verificationCheck.status === "approved") {
      return {
        success: true,
      };
    }
    return { success: false };
  } catch (error: any) {
    console.error("Error verifying OTP:", error);
    return { success: false };
  }
};

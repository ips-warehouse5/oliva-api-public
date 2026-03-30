import { createError } from "@/helpers/common";
import {
  createProfile,
  findOneProfile,
  isProfileExists,
  updateProfile,
} from "@/repositories/ProfileRepository";
import { findOneUser, updateUser } from "@/repositories/UserRepository";
import { createFiles } from "@/repositories/FilesRepository";
import { Transaction } from "sequelize";
import { verifyOTPEmail } from "./otpService";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { createHash } from "crypto";
import envs from "@/utils/envConfig";
import { findOneEmploymentStatus } from "@/repositories/EmploymentStatusRepository";
import { findByBuyerType } from "@/repositories/FinancingApplicationsRepository";
import {
  findByUserId,
  upsertUserNotificationPreferences,
  getOrCreateUserNotificationPreferences,
} from "@/repositories/UserNotificationPreferencesRepository";

export const updateAccountInfo = async (
  userId: string,
  data: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    language?: string;
    currency?: string;
    country_of_residence?: string;
    profile_picture?: Express.Multer.File;
  },
  transaction: Transaction
) => {
  try {
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    let profilePictureId: string | undefined;

    // Handle profile picture upload
    if (data.profile_picture) {
      const file = data.profile_picture;
      // Create file record
      const fileRecord = await createFiles(
        {
          storage_uri: file.filename,
          original_name: file.originalname,
          mime_type: file.mimetype,
          size_bytes: file.size,
          sha256: file.filename,
          uploaded_by_user_id: userId,
          virus_scan_status: "unknown",
        },
        { transaction }
      );

      profilePictureId = fileRecord.id;
    }

    // Update user with new data
    const updateData: any = {
      first_name: data.first_name,
      last_name: data.last_name,
      phone: data.phone,
      language: data.language,
      currency: data.currency,
      country_of_residence: data.country_of_residence,
    };

    if (profilePictureId) {
      updateData.profile_picture_id = profilePictureId;
    }

    await updateUser(
      {
        ...updateData,
        transaction,
      },
      { id: userId }
    );

    const updatedUser = await findOneUser({
      where: { id: userId },
      transaction,
      include: [
        {
          association: "profilePicture",
          attributes: ["id", "storage_uri", "original_name", "mime_type"],
        },
      ],
    });

    return {
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        first_name: updatedUser.first_name,
        last_name: updatedUser.last_name,
        phone: updatedUser.phone,
        language: updatedUser.language,
        currency: updatedUser.currency,
        country_of_residence: updatedUser.country_of_residence,
        profile_picture: updatedUser.profilePicture || null,
        status: updatedUser.status,
      },
      message: "Account information updated successfully",
    };
  } catch (error: any) {
    console.error("Error in updateAccountInfo service:", error);
    throw createError(
      error.message || "Failed to update account information",
      error.code || "ACCOUNT_UPDATE_FAILED",
      error.statusCode || 500
    );
  }
};

export const updateMeProfile = async (
  userId: string,
  data: {
    cash_available?: number;
    budget_min?: number;
    budget_max?: number;
    monthly_limit?: number;
    ltv_cap?: number;
    cities?: string[];
    goal?: number;
    horizon?: string;
    property_type?: string;
    locale?: string;
  },
  transaction: Transaction
) => {
  try {
    const existingProfile = await isProfileExists({
      where: { user_id: userId },
      transaction,
    });

    console.log("existingProfile", existingProfile);
    if (existingProfile) {
      // update existing profile
      await updateProfile(
        { ...data },
        { where: { user_id: userId }, transaction }
      );

      return {
        profile: {
          user_id: userId,
          ...data,
        },
        message: "Profile updated successfully",
      };
    } else {
      // create new profile
      const newProfile = await createProfile(
        { user_id: userId, ...data },
        { transaction }
      );

      return {
        profile: newProfile,
        message: "Profile created successfully",
      };
    }
  } catch (error) {
    console.error("Error in updateMeProfile service:", error);
    throw createError("Failed to update profile", "PROFILE_UPDATE_FAILED", 500);
  }
};

export const getMeProfile = async (
  userId: string,
  transaction: Transaction
) => {
  try {
    const existingProfile = await findOneProfile({
      where: { user_id: userId },
      transaction,
    });

    // if (!existingProfile) {
    //   throw createError("Profile not found", "PROFILE_NOT_FOUND", 200);
    // }

    if (!existingProfile) {
      return {
        profile: null,
        message: "Profile not found", // success with 200 (handled in controller)
      };
    }

    return {
      profile: existingProfile,
      message: "Profile retrieved successfully",
    };
  } catch (error) {
    console.error("Error in getMeProfile service:", error);

    //For my own Error Returns
    console.log(error);
    console.log(error?.code);
    console.log(error?.statusCode);

    
    if (error?.code && error?.statusCode) {
      throw error;
    }

    throw createError(
      "Failed to retrieve profile",
      "PROFILE_FETCH_FAILED",
      500
    );
  }
};

export const getMe = async (userId: string, transaction?: Transaction) => {
  try {
    // Fetch user
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    // Fetch profile
    const profile = await findOneProfile({
      where: { user_id: userId },
      transaction,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        status: user.status,
        created_at: user.created_at,
      },
      profile: profile || null,
    };
  } catch (error: any) {
    console.error("Error in getMe service:", error);
    throw createError(
      "Failed to fetch profile snapshot",
      "PROFILE_FETCH_FAILED",
      500
    );
  }
};

export const softDeleteUserService = async (
  data: { email: string; otp: string },
  transaction: Transaction
) => {
  const { email, otp } = data;

  // 0) Verify OTP (example helper; implement to match your storage/cache)
  const ok = await verifyOTPEmail({ email, otp, type: "email" }, transaction);
  if (!ok) {
    throw createError("Invalid or expired OTP", "OTP_INVALID", 401);
  }

  // 1) Fetch active (non-deleted) user by auth userId
  const user = await findOneUser({
    where: { email: email, deleted_at: null },
    transaction,
  });

  if (!user) {
    throw createError(
      "User not found or already deleted",
      "USER_NOT_FOUND",
      404
    );
  }

  // 2) Perform soft delete
  const deletedAt = new Date();

  await updateUser(
    {
      status: "deleted",
      deleted_at: deletedAt,
      transaction,
    },
    { email: email }
  );

  return {
    user: {
      id: user.getDataValue("id"),
      deleted_at: deletedAt.toISOString(),
    },
    message: "Account soft-deleted successfully.",
  };
};


export const getDocumentsByEmploymentStatus = async (
  employmentStatusId: string,
  languageCode?: string,
  transaction?: Transaction
) => {
  try {
    // Verify employment status exists
    const employmentStatus = await findOneEmploymentStatus({
      where: { id: employmentStatusId, deleted_at: null },
      transaction,
    });

    if (!employmentStatus) {
      throw createError(
        "Employment status not found",
        "EMPLOYMENT_STATUS_NOT_FOUND",
        404
      );
    }

    // Get document requirements for this employment status
    const documentRequirements = await findByBuyerType(employmentStatusId, {
      transaction,
    });

    if (!documentRequirements || documentRequirements.length === 0) {
      return {
        documents: [],
        employment_status: {
          id: employmentStatus.id,
          code: employmentStatus.code,
          label: employmentStatus.label,
        },
        message: "No document requirements found for this employment status",
      };
    }

    // Format the response
    const formattedDocuments = documentRequirements.map((req: any) => ({
      id: req.id,
      document_type_id: req.document_type_id,
      document_code: req.documentType?.code,
      document_category: req.documentType?.category,
      document_icon: req.documentType?.icon,
      is_required: req.is_required,
      quantity: req.quantity,
      display_order: req.display_order,
      help_text: req.help_text,
      financing_type: req.financing_type,
    }));

    return {
      documents: formattedDocuments,
      employment_status: {
        id: employmentStatus.id,
        code: employmentStatus.code,
        label: employmentStatus.label,
      },
      message: "Document requirements retrieved successfully",
    };
  } catch (error: any) {
    console.error("Error in getDocumentsByEmploymentStatus service:", error);
    throw createError(
      error.message || "Failed to retrieve document requirements",
      error.code || "DOCUMENT_FETCH_FAILED",
      error.statusCode || 500
    );
  }
};

// Notification Preferences
export const getUserNotificationPreferences = async (
  userId: string,
  transaction?: Transaction
) => {
  try {
    // Verify user exists
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    // Get or create notification preferences with defaults
    const preferences = await getOrCreateUserNotificationPreferences(
      userId,
      transaction
    );

    return {
      preferences: {
        email_notifications: preferences.email_notifications,
        marketing_campaigns: preferences.marketing_campaigns,
        newsletter: preferences.newsletter,
        sms_notifications: preferences.sms_notifications,
      },
      message: "Notification preferences retrieved successfully",
    };
  } catch (error: any) {
    console.error("Error in getUserNotificationPreferences service:", error);
    throw createError(
      error.message || "Failed to retrieve notification preferences",
      error.code || "NOTIFICATION_PREFERENCES_FETCH_FAILED",
      error.statusCode || 500
    );
  }
};

export const updateUserNotificationPreferences = async (
  userId: string,
  data: {
    email_notifications?: boolean;
    marketing_campaigns?: boolean;
    newsletter?: boolean;
    sms_notifications?: boolean;
  },
  transaction?: Transaction
) => {
  try {
    // Verify user exists
    const user = await findOneUser({
      where: { id: userId, deleted_at: null },
      transaction,
    });

    if (!user) {
      throw createError("User not found", "USER_NOT_FOUND", 404);
    }

    // Upsert notification preferences
    const preferences = await upsertUserNotificationPreferences(
      userId,
      data,
      transaction
    );

    return {
      preferences: {
        email_notifications: preferences.email_notifications,
        marketing_campaigns: preferences.marketing_campaigns,
        newsletter: preferences.newsletter,
        sms_notifications: preferences.sms_notifications,
      },
      message: "Notification preferences updated successfully",
    };
  } catch (error: any) {
    console.error("Error in updateUserNotificationPreferences service:", error);
    throw createError(
      error.message || "Failed to update notification preferences",
      error.code || "NOTIFICATION_PREFERENCES_UPDATE_FAILED",
      error.statusCode || 500
    );
  }
};


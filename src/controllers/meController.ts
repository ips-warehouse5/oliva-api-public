import { Request, Response } from "express";
import generalResponse from "@/helpers/generalResponse";
import { db } from "@/models";
import { getMe, getMeProfile, softDeleteUserService, updateMeProfile, updateAccountInfo, getDocumentsByEmploymentStatus, getUserNotificationPreferences, updateUserNotificationPreferences } from "@/services/meService";

export const updateAccountController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;
    console.log("userId", userId);
    
    const profilePictureFile = (req as any).file;
    console.log("profilePictureFile", profilePictureFile);
    
    const {
      first_name,
      last_name,
      phone,
      language,
      currency,
      country_of_residence,
    } = req.body;

    const result = await updateAccountInfo(
      userId,
      {
        first_name,
        last_name,
        phone,
        language,
        currency,
        country_of_residence,
        profile_picture: profilePictureFile,
      },
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      result,
      "Account information updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in updateAccountController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Account update failed";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

export const updateProfileController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const {
      cash_available,
      budget_min,
      budget_max,
      monthly_limit,
      ltv_cap,
      cities,
      goal,
      horizon,
      property_type,
      locale,
    } = req.body;

    const result = await updateMeProfile(
      userId,
      {
        cash_available,
        budget_min,
        budget_max,
        monthly_limit,
        ltv_cap,
        cities,
        goal,
        horizon,
        property_type,
        locale,
      },
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      result,
      "Profile updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in updateProfileController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Profile update failed";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

export const getProfileController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const result = await getMeProfile(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      "Profile retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getProfileController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Profile retrieval failed";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

export const getMeController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const result = await getMe(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      "Me Profile retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getMeController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Me Profile retrieval failed";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

export const deleteUserController = async (req: Request, res: Response) => {
  const transaction = await db.sequelize.transaction();
  try {
    // assuming authMiddleware sets req.user = { id: string, ... }
    const email = (req.user as any)?.email;
    const { otp } = req.body as { otp?: string; };

    const result = await softDeleteUserService(
      { email: email, otp },
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      { user_id: result.user.id, deleted_at: result.user.deleted_at },
      result.message,
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in deleteUser controller:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Account deletion failed";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

// get documents by employment status
export const getDocumentsByEmploymentStatusController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const { employmentStatusId } = req.params;
    const { language } = req.query;

    const result = await getDocumentsByEmploymentStatus(
      employmentStatusId,
      language as string,
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "Document requirements retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getDocumentsByEmploymentStatusController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to retrieve document requirements";

    return generalResponse(res, null, message, "error", statusCode);
  }
};


export const getNotificationPreferencesController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const result = await getUserNotificationPreferences(userId, transaction);

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "Notification preferences retrieved successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in getNotificationPreferencesController:", error);

    const statusCode = error.statusCode || 400;
    const message =
      error.message || "Failed to retrieve notification preferences";

    return generalResponse(res, null, message, "error", statusCode);
  }
};

export const updateNotificationPreferencesController = async (
  req: Request,
  res: Response
) => {
  const transaction = await db.sequelize.transaction();
  try {
    const userId = (req.user as any)?.id;

    const {
      email_notifications,
      marketing_campaigns,
      newsletter,
      sms_notifications,
    } = req.body;

    const result = await updateUserNotificationPreferences(
      userId,
      {
        email_notifications,
        marketing_campaigns,
        newsletter,
        sms_notifications,
      },
      transaction
    );

    await transaction.commit();

    return generalResponse(
      res,
      result,
      result.message || "Notification preferences updated successfully",
      "success",
      200
    );
  } catch (error: any) {
    await transaction.rollback();
    console.error("Error in updateNotificationPreferencesController:", error);

    const statusCode = error.statusCode || 400;
    const message = error.message || "Failed to update notification preferences";

    return generalResponse(res, null, message, "error", statusCode);
  }
};


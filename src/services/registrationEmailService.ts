import { Op } from "sequelize";
import { db } from "@/models";
import { queueMailWithPostmarkTemplate } from "@/helpers/sendEmail";
import {
  REGISTRATION_EMAIL_TYPES,
  POSTMARK_TEMPLATE_NAMES,
  EMAIL_TIME_WINDOWS,
} from "@/helpers/constants";

const { User, UserRegistrationEmail } = db;

/**
 * Check if a user is eligible to receive a specific registration email
 */
export const canSendRegistrationEmail = async (
  userId: string,
  emailType: string
): Promise<boolean> => {
  try {
    // Check if user exists and status is still pending
    const user = await User.findOne({
      where: {
        id: userId,
        status: "pending",
        deleted_at: null,
      },
    });

    if (!user) {
      return false;
    }

    // Check if this email type has already been sent
    const existingEmail = await UserRegistrationEmail.findOne({
      where: {
        user_id: userId,
        email_type: emailType,
      },
    });

    return !existingEmail;
  } catch (error) {
    console.error(
      `[REGISTRATION_EMAIL] Error checking eligibility for user ${userId}, type ${emailType}:`,
      error
    );
    return false;
  }
};

/**
 * Get template name for email type
 */
const getTemplateForEmailType = (emailType: string): string => {
  const templateMap: { [key: string]: string } = {
    "15min": POSTMARK_TEMPLATE_NAMES.REGISTRATION_15MIN,
    "1day": POSTMARK_TEMPLATE_NAMES.REGISTRATION_1DAY,
    "3day": POSTMARK_TEMPLATE_NAMES.REGISTRATION_3DAY,
    "7day": POSTMARK_TEMPLATE_NAMES.REGISTRATION_7DAY,
  };

  return templateMap[emailType] || POSTMARK_TEMPLATE_NAMES.REGISTRATION_15MIN;
};

/**
 * Send registration follow-up email to a user
 */
export const sendRegistrationEmail = async (
  userId: string,
  emailType: string
): Promise<boolean> => {
  try {
    // Check eligibility
    const canSend = await canSendRegistrationEmail(userId, emailType);
    if (!canSend) {
      return false;
    }

    // Get user details
    const user = await User.findByPk(userId);
    if (!user) {
      console.error(
        `[REGISTRATION_EMAIL] User ${userId} not found`
      );
      return false;
    }

    // Prepare template data based on email type
    let templateData: any = {};

    // Add specific variables for each email type
    switch (emailType) {
      case "15min":
        templateData.logoUrl = process.env.LOGO_URL;
        templateData.completeProfileUrl = process.env.COMPLETE_PROFILE_URL;
        break;
      case "1day":
        templateData.logoUrl = process.env.LOGO_URL;
        templateData.learnCenterUrl = process.env.LEARN_URL;
        break;
      case "3day":
        templateData.logoUrl = process.env.LOGO_URL;
        templateData.bookCallUrl = process.env.BOOK_CALL_URL;
        break;
      case "7day":
        templateData.logoUrl = process.env.LOGO_URL;
        templateData.advisorUrl = process.env.ADVISOR_URL;
        break;
    }

    // Get template name
    const templateAlias = getTemplateForEmailType(emailType);

    // Queue email for sending
    await queueMailWithPostmarkTemplate(
      user.email,
      templateAlias,
      templateData
    );

    // Log the email in database
    await UserRegistrationEmail.create({
      user_id: userId,
      email_type: emailType,
      sent_at: new Date(),
      email_status: "sent",
    });

    console.log(
      `[REGISTRATION_EMAIL] ✅ Sent ${emailType} email to user ${userId} (${user.email})`
    );

    return true;
  } catch (error) {
    console.error(
      `[REGISTRATION_EMAIL] ❌ Error sending ${emailType} email to user ${userId}:`,
      error
    );

    // Try to log failed attempt
    try {
      await UserRegistrationEmail.create({
        user_id: userId,
        email_type: emailType,
        sent_at: new Date(),
        email_status: "failed",
      });
    } catch (logError) {
      console.error(
        `[REGISTRATION_EMAIL] Failed to log error in database:`,
        logError
      );
    }

    return false;
  }
};

/**
 * Get users who need a specific email type based on registration time
 */
export const getUsersForEmailType = async (
  emailType: string
): Promise<any[]> => {
  try {
    const timeWindow = EMAIL_TIME_WINDOWS[emailType as keyof typeof EMAIL_TIME_WINDOWS];
    if (!timeWindow) {
      console.error(`[REGISTRATION_EMAIL] Invalid email type: ${emailType}`);
      return [];
    }

    const now = new Date();
    const targetMinutesAgo = new Date(
      now.getTime() - timeWindow.targetMinutes * 60 * 1000
    );
    const windowEnd = new Date(
      targetMinutesAgo.getTime() + timeWindow.windowMinutes * 60 * 1000
    );

    // Find users with pending status created in the target time window
    // who haven't received this email yet
    const users = await User.findAll({
      where: {
        status: "pending",
        created_at: {
          [Op.between]: [targetMinutesAgo, windowEnd],
        },
        deleted_at: null,
      },
      include: [
        {
          model: UserRegistrationEmail,
          as: "registrationEmails",
          where: {
            email_type: emailType,
          },
          required: false, // LEFT JOIN to get users without this email
        },
      ],
    });

    // Filter out users who already received this email
    const eligibleUsers = users.filter((user: any) => {
      return (
        !user.registrationEmails || user.registrationEmails.length === 0
      );
    });

    return eligibleUsers;
  } catch (error) {
    console.error(
      `[REGISTRATION_EMAIL] Error getting users for ${emailType}:`,
      error
    );
    return [];
  }
};

/**
 * Process all pending registration emails for a specific type
 */
export const processRegistrationEmailsForType = async (
  emailType: string
): Promise<{ sent: number; failed: number }> => {
  const results = { sent: 0, failed: 0 };

  try {
    const users = await getUsersForEmailType(emailType);

    for (const user of users) {
      const success = await sendRegistrationEmail(user.id, emailType);
      if (success) {
        results.sent++;
      } else {
        results.failed++;
      }

      // Small delay to avoid overwhelming the email service
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    if (results.sent > 0 || results.failed > 0) {
      console.log(
        `[REGISTRATION_EMAIL] ${emailType}: Sent ${results.sent}, Failed ${results.failed}`
      );
    }
  } catch (error) {
    console.error(
      `[REGISTRATION_EMAIL] Error processing ${emailType} batch:`,
      error
    );
  }

  return results;
};

/**
 * Process all registration email types
 */
export const processAllRegistrationEmails = async (): Promise<void> => {
  const emailTypes = [
    REGISTRATION_EMAIL_TYPES.FIFTEEN_MIN,
    REGISTRATION_EMAIL_TYPES.ONE_DAY,
    REGISTRATION_EMAIL_TYPES.THREE_DAY,
    REGISTRATION_EMAIL_TYPES.SEVEN_DAY,
  ];

  for (const emailType of emailTypes) {
    await processRegistrationEmailsForType(emailType);
  }
};

/**
 * Find users who missed their scheduled emails (recovery mechanism)
 * This handles cases where server was down or emails failed to send
 */
export const getMissedEmailUsers = async (): Promise<{
  userId: string;
  emailType: string;
  registeredAt: Date;
}[]> => {
  try {
    const missedEmails: { userId: string; emailType: string; registeredAt: Date }[] = [];
    const now = new Date();

    // Check each email type
    const emailTypeConfigs = [
      { type: REGISTRATION_EMAIL_TYPES.FIFTEEN_MIN, minutes: 15 },
      { type: REGISTRATION_EMAIL_TYPES.ONE_DAY, minutes: 24 * 60 },
      { type: REGISTRATION_EMAIL_TYPES.THREE_DAY, minutes: 3 * 24 * 60 },
      { type: REGISTRATION_EMAIL_TYPES.SEVEN_DAY, minutes: 7 * 24 * 60 },
    ];

    for (const config of emailTypeConfigs) {
      // Calculate the grace period (time window + buffer)
      const timeWindow = EMAIL_TIME_WINDOWS[config.type as keyof typeof EMAIL_TIME_WINDOWS];
      const graceMinutes = config.minutes + timeWindow.windowMinutes;
      
      // Find users who registered more than grace period ago
      const cutoffTime = new Date(now.getTime() - graceMinutes * 60 * 1000);

      const users = await User.findAll({
        where: {
          status: "pending",
          created_at: {
            [Op.lt]: cutoffTime, // Registered before cutoff
          },
          deleted_at: null,
        },
        include: [
          {
            model: UserRegistrationEmail,
            as: "registrationEmails",
            where: {
              email_type: config.type,
            },
            required: false,
          },
        ],
      });

      // Filter users who haven't received this email
      const usersWithoutEmail = users.filter((user: any) => {
        return !user.registrationEmails || user.registrationEmails.length === 0;
      });

      for (const user of usersWithoutEmail) {
        missedEmails.push({
          userId: user.id,
          emailType: config.type,
          registeredAt: user.created_at,
        });
      }
    }

    return missedEmails;
  } catch (error) {
    console.error("[REGISTRATION_EMAIL] Error finding missed emails:", error);
    return [];
  }
};

/**
 * Process recovery emails for users who missed their scheduled emails
 * Runs periodically to catch any emails that weren't sent due to downtime
 */
export const processRecoveryEmails = async (): Promise<{
  sent: number;
  failed: number;
}> => {
  const results = { sent: 0, failed: 0 };

  try {
    const missedEmails = await getMissedEmailUsers();

    if (missedEmails.length === 0) {
      return results;
    }

    for (const missed of missedEmails) {
      const success = await sendRegistrationEmail(missed.userId, missed.emailType);
      if (success) {
        results.sent++;
      } else {
        results.failed++;
      }

      // Small delay
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    console.log(
      `[RECOVERY_EMAIL] Recovered ${results.sent} missed emails, Failed: ${results.failed}`
    );
  } catch (error) {
    console.error("[RECOVERY_EMAIL] Error processing recovery emails:", error);
  }

  return results;
};

import { Op } from "sequelize";
import { db } from "@/models";
import { queueMailWithPostmarkTemplate } from "@/helpers/sendEmail";
import {
  REGISTRATION_EMAIL_TYPES,
  POSTMARK_TEMPLATE_NAMES,
} from "@/helpers/constants";

// Helper function to get models (ensures they're loaded)
const getModels = () => {
  if (!db.ScheduledRegistrationEmail) {
    console.error("[SCHEDULED_EMAIL] ScheduledRegistrationEmail model not loaded yet");
    return null;
  }
  return {
    User: db.User,
    ScheduledRegistrationEmail: db.ScheduledRegistrationEmail,
    UserRegistrationEmail: db.UserRegistrationEmail,
  };
};

/**
 * Email timing configuration (in minutes)
 * TESTING MODE: Using 1, 2, 3, 4 minutes for quick testing
 */
// const EMAIL_SCHEDULES = {
//   "15min": 1,     
//   "1day": 2,      
//   "3day": 3,      
//   "7day": 4,      
// };

/**
 * Email timing configuration (in minutes)
 * PRODUCTION MODE: Using 1, 2, 3, 4 minutes for quick testing
 */
const EMAIL_SCHEDULES = {
  "15min": 15,              
  "1day": 24 * 60,         
  "3day": 3 * 24 * 60,      
  "7day": 7 * 24 * 60,     
};

/**
 * Schedule all registration emails for a user
 * Called when user registers with pending status
 */
export const scheduleRegistrationEmails = async (
  userId: string
): Promise<void> => {
  try {
    const models = getModels();
    if (!models) {
      console.error("[SCHEDULED_EMAIL] Models not ready, skipping scheduling");
      return;
    }
    const { User, ScheduledRegistrationEmail } = models;
    const user = await User.findByPk(userId);
    if (!user) {
      console.error(`[SCHEDULED_EMAIL] User ${userId} not found`);
      return;
    }

    const registrationTime = new Date(user.created_at);
    const emailTypes: Array<"15min" | "1day" | "3day" | "7day"> = [
      "15min",
      "1day",
      "3day",
      "7day",
    ];

    const scheduledEmails = [];

    for (const emailType of emailTypes) {
      const minutesToAdd = EMAIL_SCHEDULES[emailType];
      const scheduledAt = new Date(
        registrationTime.getTime() + minutesToAdd * 60 * 1000
      );

      scheduledEmails.push({
        user_id: userId,
        email_type: emailType,
        scheduled_at: scheduledAt,
        status: "pending",
        attempts: 0,
      });
    }

    await ScheduledRegistrationEmail.bulkCreate(scheduledEmails, {
      ignoreDuplicates: true, // Skip if already exists
    });

    console.log(
      `[SCHEDULED_EMAIL] Scheduled 4 emails for user ${userId} starting at ${registrationTime.toISOString()}`
    );
  } catch (error) {
    console.error(
      `[SCHEDULED_EMAIL] Error scheduling emails for user ${userId}:`,
      error
    );
  }
};

/**
 * Cancel all pending scheduled emails for a user
 * Called when user completes profile (status becomes 'active')
 */
export const cancelScheduledEmails = async (userId: string): Promise<number> => {
  try {
    const models = getModels();
    if (!models) {
      console.error("[SCHEDULED_EMAIL] Models not ready, skipping cancellation");
      return 0;
    }
    const { ScheduledRegistrationEmail } = models;
    const result = await ScheduledRegistrationEmail.update(
      { 
        status: "cancelled",
        error_message: "User profile completed"
      },
      {
        where: {
          user_id: userId,
          status: { [Op.in]: ["pending", "queued"] }, // Cancel both pending and queued
        },
      }
    );

    const cancelledCount = result[0];
    if (cancelledCount > 0) {
      console.log(
        `[SCHEDULED_EMAIL] Cancelled ${cancelledCount} pending/queued emails for user ${userId}`
      );
    }

    return cancelledCount;
  } catch (error) {
    console.error(
      `[SCHEDULED_EMAIL] Error cancelling emails for user ${userId}:`,
      error
    );
    return 0;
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
 * Get template data for email type
 */
const getTemplateData = (emailType: string): any => {
  const baseData = {
    logoUrl: process.env.LOGO_URL,
  };

  switch (emailType) {
    case "15min":
      return {
        ...baseData,
        completeProfileUrl: process.env.COMPLETE_PROFILE_URL,
      };
    case "1day":
      return {
        ...baseData,
        learnCenterUrl: process.env.LEARN_URL,
      };
    case "3day":
      return {
        ...baseData,
        bookCallUrl: process.env.BOOK_CALL_URL,
      };
    case "7day":
      return {
        ...baseData,
        advisorUrl: process.env.ADVISOR_URL,
      };
    default:
      return baseData;
  }
};

/**
 * Send a scheduled email
 */
const sendScheduledEmail = async (
  scheduledEmail: any
): Promise<boolean> => {
  try {
    const models = getModels();
    if (!models) {
      console.error("[SCHEDULED_EMAIL] Models not ready");
      return false;
    }
    const { User, UserRegistrationEmail } = models;
    // Get user details
    const user = await User.findByPk(scheduledEmail.user_id);
    if (!user) {
      await scheduledEmail.update({
        status: "failed",
        error_message: "User not found",
        attempts: scheduledEmail.attempts + 1,
      });
      return false;
    }

    // Check if user is still pending
    if (user.status !== "pending") {
      await scheduledEmail.update({
        status: "cancelled",
        error_message: "User profile completed",
      });
      return false;
    }

    // Get template and data
    const templateAlias = getTemplateForEmailType(scheduledEmail.email_type);
    const templateData = getTemplateData(scheduledEmail.email_type);

    console.log(
      `[SCHEDULED_EMAIL] 📧 Queuing ${scheduledEmail.email_type} email (ID: ${scheduledEmail.id}) with template: ${templateAlias} for user ${user.email}`
    );

    // Queue email for sending with scheduled email ID for tracking
    // Pass scheduledEmailId separately in queue metadata, not in template model
    await queueMailWithPostmarkTemplate(
      user.email,
      templateAlias,
      templateData,
      undefined,
      scheduledEmail.id // Pass ID as separate parameter
    );

    // Update scheduled email status to queued (not sent yet)
    await scheduledEmail.update({
      status: "queued",
      attempts: scheduledEmail.attempts + 1,
    });

    console.log(
      `[SCHEDULED_EMAIL] ✅ Queued ${scheduledEmail.email_type} email to user ${scheduledEmail.user_id} (${user.email})`
    );

    return true;
  } catch (error) {
    console.error(
      `[SCHEDULED_EMAIL] ❌ Error sending email to user ${scheduledEmail.user_id}:`,
      error
    );

    // Update failure status
    await scheduledEmail.update({
      status: "failed",
      error_message: error instanceof Error ? error.message : String(error),
      attempts: scheduledEmail.attempts + 1,
    });

    return false;
  }
};

/**
 * Process all due scheduled emails
 * This is called by the scheduler cron job
 */
export const processDueEmails = async (): Promise<{
  sent: number;
  failed: number;
  cancelled: number;
}> => {
  const results = { sent: 0, failed: 0, cancelled: 0 };

  try {
    console.log("[SCHEDULED_EMAIL] 🔄 Cron running - Checking for due emails...");
    
    // Clean up stuck queued emails first
    await cleanupStuckQueuedEmails();
    
    const models = getModels();
    if (!models) {
      // Models not ready yet, skip silently
      return results;
    }
    const { ScheduledRegistrationEmail } = models;
    const now = new Date();

    // Find all emails that are due to be sent
    const dueEmails = await ScheduledRegistrationEmail.findAll({
      where: {
        status: "pending",
        scheduled_at: {
          [Op.lte]: now, // scheduled_at is less than or equal to now
        },
      },
      order: [["scheduled_at", "ASC"]], // Send oldest first
      limit: 100, // Process in batches to avoid overload
    });

    if (dueEmails.length === 0) {
      console.log("[SCHEDULED_EMAIL] ✅ No emails due for sending at this time");
      return results;
    }

    console.log(
      `[SCHEDULED_EMAIL] Found ${dueEmails.length} due emails to process`
    );

    for (const scheduledEmail of dueEmails) {
      const success = await sendScheduledEmail(scheduledEmail);
      
      if (success) {
        results.sent++; // Note: This means "queued successfully", not "sent by Postmark"
      } else {
        // Check if it was cancelled or failed
        await scheduledEmail.reload();
        if (scheduledEmail.status === "cancelled") {
          results.cancelled++;
        } else {
          results.failed++;
        }
      }

      // Small delay to avoid overwhelming email service
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    console.log(
      `[SCHEDULED_EMAIL] ✅ Processing complete - Total: ${dueEmails.length} | 📤 Queued: ${results.sent} | ❌ Failed: ${results.failed} | 🚫 Cancelled: ${results.cancelled}`
    );
  } catch (error) {
    console.error("[SCHEDULED_EMAIL] Error processing due emails:", error);
  }

  return results;
};

/**
 * Clean up stuck emails that have been in 'queued' status for too long
 * This handles cases where RabbitMQ failed to process or crashed
 */
export const cleanupStuckQueuedEmails = async (): Promise<void> => {
  try {
    const models = getModels();
    if (!models) {
      return;
    }
    const { ScheduledRegistrationEmail } = models;

    // Find emails stuck in 'queued' for more than 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    
    const stuckEmails = await ScheduledRegistrationEmail.findAll({
      where: {
        status: "queued",
        updated_at: {
          [Op.lt]: fiveMinutesAgo,
        },
      },
    });

    if (stuckEmails.length > 0) {
      console.log(
        `[SCHEDULED_EMAIL] ⚠️ Found ${stuckEmails.length} emails stuck in 'queued' status, processing...`
      );

      // Reset them to pending so they can be retried
      for (const email of stuckEmails) {
        if (email.attempts >= 3) {
          // Max retries reached, mark as failed
          await email.update({
            status: "failed",
            error_message: "Queue processing timeout after 3 attempts - RabbitMQ may have crashed or email stuck in queue",
          });
          console.log(
            `[SCHEDULED_EMAIL] ❌ Email ${email.email_type} for user ${email.user_id} marked as failed after max retries`
          );
        } else {
          // Reset to pending for retry
          await email.update({
            status: "pending",
            error_message: "Queue processing timeout, retrying",
          });
          console.log(
            `[SCHEDULED_EMAIL] 🔄 Email ${email.email_type} for user ${email.user_id} reset to pending for retry (attempt ${email.attempts + 1}/3)`
          );
        }
      }
    }
  } catch (error) {
    console.error("[SCHEDULED_EMAIL] Error cleaning up stuck emails:", error);
  }
};

/**
 * Update scheduled email status after queue processing
 * Called from queue processor when email actually sends or fails
 */
export const updateScheduledEmailStatus = async (
  scheduledEmailId: number,
  success: boolean,
  errorMessage?: string
): Promise<void> => {
  try {
    console.log(
      `[SCHEDULED_EMAIL] 🔄 updateScheduledEmailStatus called - ID: ${scheduledEmailId}, Success: ${success}, Error: ${errorMessage || 'none'}`
    );
    
    const models = getModels();
    if (!models) {
      console.error("[SCHEDULED_EMAIL] Models not ready");
      return;
    }
    const { ScheduledRegistrationEmail, UserRegistrationEmail } = models;

    const scheduledEmail = await ScheduledRegistrationEmail.findByPk(scheduledEmailId);
    if (!scheduledEmail) {
      console.error(`[SCHEDULED_EMAIL] Scheduled email ${scheduledEmailId} not found`);
      return;
    }

    if (success) {
      // Email sent successfully
      await scheduledEmail.update({
        status: "sent",
        sent_at: new Date(),
      });

      // Log in history table
      await UserRegistrationEmail.create({
        user_id: scheduledEmail.user_id,
        email_type: scheduledEmail.email_type,
        sent_at: new Date(),
        email_status: "sent",
      });

      console.log(
        `[SCHEDULED_EMAIL] ✅ Email ${scheduledEmail.email_type} marked as sent for scheduled email ID ${scheduledEmailId}`
      );
    } else {
      // Email failed
      await scheduledEmail.update({
        status: "failed",
        error_message: errorMessage || "Unknown error",
      });

      console.error(
        `[SCHEDULED_EMAIL] ❌ Email ${scheduledEmail.email_type} marked as failed for scheduled email ID ${scheduledEmailId}: ${errorMessage}`
      );
    }
  } catch (error) {
    console.error("[SCHEDULED_EMAIL] Error updating scheduled email status:", error);
  }
};

/**
 * Get scheduled email statistics for monitoring
 */
export const getScheduledEmailStats = async (): Promise<{
  pending: number;
  queued: number;
  sent: number;
  failed: number;
  cancelled: number;
  overdue: number;
}> => {
  try {
    const models = getModels();
    if (!models) {
      return { pending: 0, queued: 0, sent: 0, failed: 0, cancelled: 0, overdue: 0 };
    }
    const { ScheduledRegistrationEmail } = models;
    const now = new Date();

    const [pending, queued, sent, failed, cancelled, overdue] = await Promise.all([
      ScheduledRegistrationEmail.count({ where: { status: "pending" } }),
      ScheduledRegistrationEmail.count({ where: { status: "queued" } }),
      ScheduledRegistrationEmail.count({ where: { status: "sent" } }),
      ScheduledRegistrationEmail.count({ where: { status: "failed" } }),
      ScheduledRegistrationEmail.count({ where: { status: "cancelled" } }),
      ScheduledRegistrationEmail.count({
        where: {
          status: "pending",
          scheduled_at: { [Op.lt]: now },
        },
      }),
    ]);

    return { pending, queued, sent, failed, cancelled, overdue };
  } catch (error) {
    console.error("[SCHEDULED_EMAIL] Error getting stats:", error);
    return { pending: 0, queued: 0, sent: 0, failed: 0, cancelled: 0, overdue: 0 };
  }
};

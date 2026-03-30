/**
 * Utility functions for testing the registration email system
 * 
 * Usage:
 * 1. Import this in a test script or controller
 * 2. Call the appropriate function
 */

import { db } from "@/models";
import { sendRegistrationEmail } from "@/services/registrationEmailService";
import { Op } from "sequelize";

const { User, UserRegistrationEmail } = db;

/**
 * Create a test user with a specific created_at timestamp
 * Useful for testing different time windows
 */
export const createTestUser = async (
  email: string,
  minutesAgo: number
): Promise<any> => {
  const createdAt = new Date();
  createdAt.setMinutes(createdAt.getMinutes() - minutesAgo);

  const user = await User.create({
    email,
    status: "pending",
    created_at: createdAt,
    first_name: "Test",
    last_name: "User",
  });

  console.log(`✅ Created test user: ${email} (${minutesAgo} minutes ago)`);
  return user;
};

/**
 * Manually trigger a registration email for a specific user
 * Bypasses time window checks
 */
export const sendTestEmail = async (
  userId: string,
  emailType: "15min" | "1day" | "3day" | "7day"
): Promise<boolean> => {
  try {
    const result = await sendRegistrationEmail(userId, emailType);
    console.log(`Email ${emailType} sent to user ${userId}: ${result}`);
    return result;
  } catch (error) {
    console.error("Error sending test email:", error);
    return false;
  }
};

/**
 * Check what emails have been sent to a user
 */
export const checkUserEmails = async (userId: string): Promise<void> => {
  const emails = await UserRegistrationEmail.findAll({
    where: { user_id: userId },
    order: [["sent_at", "ASC"]],
  });

  console.log(`\n📧 Emails sent to user ${userId}:`);
  if (emails.length === 0) {
    console.log("  No emails sent yet");
  } else {
    emails.forEach((email: any) => {
      console.log(
        `  - ${email.email_type}: ${email.email_status} at ${email.sent_at}`
      );
    });
  }
};

/**
 * Get all pending users for testing
 */
export const getPendingUsers = async (): Promise<any[]> => {
  const users = await User.findAll({
    where: {
      status: "pending",
      deleted_at: null,
    },
    order: [["created_at", "DESC"]],
    limit: 10,
  });

  console.log(`\n👥 Found ${users.length} pending users:`);
  users.forEach((user: any) => {
    const minutesSince = Math.floor(
      (Date.now() - new Date(user.created_at).getTime()) / 1000 / 60
    );
    console.log(
      `  - ${user.email} (${minutesSince} minutes ago, status: ${user.status})`
    );
  });

  return users;
};

/**
 * Complete example test scenario
 */
export const runTestScenario = async (): Promise<void> => {
  console.log("\n🧪 Running test scenario...\n");

  // 1. Create test user
  const testEmail = `test_${Date.now()}@example.com`;
  const user = await createTestUser(testEmail, 16); // 16 minutes ago

  // 2. Check initial state
  await checkUserEmails(user.id);

  // 3. Send test email
  console.log("\n📤 Sending 15min test email...");
  await sendTestEmail(user.id, "15min");

  // 4. Check emails sent
  await checkUserEmails(user.id);

  // 5. Try to send duplicate (should fail)
  console.log("\n🔁 Attempting to send duplicate email...");
  await sendTestEmail(user.id, "15min");

  // 6. Activate user
  console.log("\n✅ Activating user...");
  await User.update({ status: "active" }, { where: { id: user.id } });

  // 7. Try to send another email (should fail - user is active)
  console.log("\n📤 Attempting to send email to active user...");
  await sendTestEmail(user.id, "1day");

  console.log("\n✅ Test scenario complete!\n");
};

/**
 * Clean up test users
 */
export const cleanupTestUsers = async (): Promise<void> => {
  const result = await User.destroy({
    where: {
      email: {
        [Op.like]: "test_%@example.com",
      },
    },
    force: true, // Hard delete
  });

  console.log(`🗑️  Cleaned up ${result} test users`);
};

// Export all functions
export default {
  createTestUser,
  sendTestEmail,
  checkUserEmails,
  getPendingUsers,
  runTestScenario,
  cleanupTestUsers,
};

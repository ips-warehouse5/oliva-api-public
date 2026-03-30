# Registration Follow-up Email System - Implementation Summary

## ✅ Implementation Complete

The incomplete registration follow-up email system has been successfully implemented. This system automatically sends 4 follow-up emails to users who start but don't complete their registration.

---

## 📁 Files Created/Modified

### New Files Created:
1. ✅ **`src/models/UserRegistrationEmail.ts`** - Sequelize model for tracking sent emails
2. ✅ **`src/migrations/20251204000000-create-user-registration-emails.ts`** - Database migration
3. ✅ **`src/services/registrationEmailService.ts`** - Business logic for email processing
4. ✅ **`src/crons/registrationEmailCron.ts`** - Cron job scheduler (runs every 5 minutes)

### Modified Files:
5. ✅ **`src/helpers/constants.ts`** - Added email types, templates, and time windows
6. ✅ **`src/models/User.ts`** - Changed default status to "pending" & added association
7. ✅ **`src/crons/index.ts`** - Registered the cron job

---

## 🎯 Email Sequence

| Email | Trigger Time | Template Alias | Status Required |
|-------|-------------|----------------|-----------------|
| **Email #1** | 15 minutes after registration | `registration-incomplete-15min` | `pending` |
| **Email #2** | 1 day after registration | `registration-incomplete-1day` | `pending` |
| **Email #3** | 3 days after registration | `registration-incomplete-3day` | `pending` |
| **Email #4** | 7 days after registration | `registration-incomplete-7day` | `pending` |

**Important:** Emails automatically stop if user status changes from `"pending"` to `"active"`.

---

## 🗄️ Database Schema

### Table: `user_registration_emails`
```sql
CREATE TABLE user_registration_emails (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  email_type ENUM('15min', '1day', '3day', '7day'),
  sent_at TIMESTAMP DEFAULT NOW(),
  email_status ENUM('sent', 'failed', 'bounced') DEFAULT 'sent',
  postmark_message_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP,
  
  UNIQUE (user_id, email_type)  -- Prevents duplicate emails
);

-- Indexes for performance
CREATE INDEX idx_user_id ON user_registration_emails(user_id);
CREATE INDEX idx_user_email_type ON user_registration_emails(user_id, email_type);
CREATE INDEX idx_sent_at ON user_registration_emails(sent_at);
```

---

## ⚙️ How It Works

### 1. User Registration
```typescript
// When user registers, status is set to "pending" automatically
const newUser = await User.create({
  email: "user@example.com",
  // status: "pending" is set by default now
});
```

### 2. Cron Job Execution
```
Every 5 minutes → Check for eligible users → Send emails → Log in database
```

### 3. Email Eligibility Check
For each email type, the system checks:
- ✅ User status is `"pending"`
- ✅ User created in the target time window
- ✅ Email hasn't been sent yet (checked via database)
- ✅ User account still exists and not deleted

### 4. Email Sending
```typescript
// Queue email via Postmark template
queueMailWithPostmarkTemplate(
  user.email,
  "registration-incomplete-15min",
  {
    first_name: user.first_name || "there",
    email: user.email,
    registration_link: "https://joinoliva.com/complete-registration"
  }
);

// Log in database
UserRegistrationEmail.create({
  user_id: user.id,
  email_type: "15min",
  sent_at: new Date(),
  email_status: "sent"
});
```

---

## 🚀 Deployment Steps

### Step 1: Run Database Migration
```powershell
# Run the migration to create the table
npm run migrate

# Or manually with Sequelize CLI
npx sequelize-cli db:migrate
```

### Step 2: Create Postmark Templates
Create **4 templates** in your Postmark dashboard with these aliases:

1. **`registration-incomplete-15min`**
   - Subject: "Complete Your Oliva Registration - Quick Reminder"
   - Variables: `{{first_name}}`, `{{email}}`, `{{registration_link}}`

2. **`registration-incomplete-1day`**
   - Subject: "Your Oliva Account is Almost Ready"
   - Variables: `{{first_name}}`, `{{email}}`, `{{registration_link}}`

3. **`registration-incomplete-3day`**
   - Subject: "Don't Miss Out - Complete Your Oliva Profile"
   - Variables: `{{first_name}}`, `{{email}}`, `{{registration_link}}`

4. **`registration-incomplete-7day`**
   - Subject: "Last Reminder: Finish Your Oliva Registration"
   - Variables: `{{first_name}}`, `{{email}}`, `{{registration_link}}`

### Step 3: Add Environment Variable (Optional)
```env
FRONTEND_URL=https://joinoliva.com
```

### Step 4: Restart Application
```powershell
# The cron job will start automatically when the server starts
npm run dev   # Development
# or
npm start     # Production
```

### Step 5: Verify Cron is Running
Check server logs for:
```
✅ Registration email cron job scheduled (runs every 5 minutes)
✅ All cron jobs initialized successfully
```

---

## 🧪 Testing

### Manual Testing

#### 1. Test Email Sending (Bypass Time Window)
Create a test function in `src/services/registrationEmailService.ts`:
```typescript
export const testSendEmail = async (userId: string) => {
  await sendRegistrationEmail(userId, "15min");
};
```

#### 2. Test with Time Manipulation
```sql
-- Create test user with "pending" status
INSERT INTO users (id, email, status, created_at) 
VALUES (gen_random_uuid(), 'test@example.com', 'pending', NOW() - INTERVAL '16 minutes');

-- Wait for cron to run (max 5 minutes)
-- Check if email was sent
SELECT * FROM user_registration_emails WHERE email_type = '15min';
```

#### 3. Test User Status Change
```sql
-- User completes registration
UPDATE users SET status = 'active' WHERE email = 'test@example.com';

-- Verify no more emails are sent (check logs on next cron run)
```

### Automated Testing Ideas
```typescript
// tests/registrationEmail.test.ts
describe("Registration Email Service", () => {
  it("should send 15min email to eligible users", async () => {
    // Create user with created_at 16 minutes ago
    // Run cron
    // Verify email was logged
  });

  it("should not send duplicate emails", async () => {
    // Create user with existing email log
    // Run cron
    // Verify no new email sent
  });

  it("should stop sending when user becomes active", async () => {
    // Create user, send email
    // Change status to active
    // Run cron
    // Verify no more emails sent
  });
});
```

---

## 📊 Monitoring

### Check Sent Emails
```sql
-- Emails sent today
SELECT email_type, COUNT(*) as count 
FROM user_registration_emails 
WHERE DATE(sent_at) = CURRENT_DATE 
GROUP BY email_type;

-- Recent emails (last 24 hours)
SELECT u.email, ure.email_type, ure.sent_at, ure.email_status
FROM user_registration_emails ure
JOIN users u ON ure.user_id = u.id
WHERE ure.sent_at > NOW() - INTERVAL '24 hours'
ORDER BY ure.sent_at DESC;
```

### Check Pending Users
```sql
-- Users who should receive emails soon
SELECT 
  id, 
  email, 
  created_at,
  AGE(NOW(), created_at) as time_since_registration
FROM users
WHERE status = 'pending'
  AND deleted_at IS NULL
ORDER BY created_at DESC;

-- Users still pending after 7 days
SELECT 
  u.id, 
  u.email, 
  u.created_at,
  COUNT(ure.id) as emails_sent
FROM users u
LEFT JOIN user_registration_emails ure ON u.id = ure.user_id
WHERE u.status = 'pending'
  AND u.created_at < NOW() - INTERVAL '7 days'
  AND u.deleted_at IS NULL
GROUP BY u.id
ORDER BY u.created_at;
```

### Application Logs
Look for these log messages:
```
[CRON] Registration Email Cron - Started at [timestamp]
[REGISTRATION_EMAIL] Found X users eligible for 15min email
[REGISTRATION_EMAIL] ✅ Sent 15min email to user [id] ([email])
[REGISTRATION_EMAIL] 15min batch complete - Sent: X, Failed: Y
[CRON] Registration Email Cron - Completed at [timestamp]
```

### Error Logs
```
[REGISTRATION_EMAIL] ❌ Error sending 15min email to user [id]: [error]
[REGISTRATION_EMAIL] Error checking eligibility for user [id]: [error]
[CRON] Registration Email Cron - Error: [error]
```

---

## 🔧 Configuration

### Change Cron Schedule
Edit `src/crons/registrationEmailCron.ts`:
```typescript
// Current: Every 5 minutes
cron.schedule("*/5 * * * *", async () => { ... });

// Options:
// Every 10 minutes: "*/10 * * * *"
// Every 15 minutes: "*/15 * * * *"
// Every hour: "0 * * * *"
// Every day at 9 AM: "0 9 * * *"
```

### Change Time Windows
Edit `src/helpers/constants.ts`:
```typescript
export const EMAIL_TIME_WINDOWS = {
  "15min": { targetMinutes: 15, windowMinutes: 5 },  // Modify here
  "1day": { targetMinutes: 24 * 60, windowMinutes: 30 },
  // ...
};
```

### Disable Cron Temporarily
Comment out in `src/crons/index.ts`:
```typescript
const runCrons = () => {
  try {
    // startRegistrationEmailCron();  // Commented out
    console.log("✅ All cron jobs initialized successfully");
  } catch (error) {
    console.log("Something went wrong with crons ", error);
  }
};
```

---

## 🎯 When User Completes Registration

To mark a user as having completed registration, update their status:

```typescript
// In your registration completion logic (e.g., after email verification)
await User.update(
  { status: "active" },
  { where: { id: userId } }
);
```

This will automatically stop the email sequence for that user.

---

## 🛠️ Troubleshooting

### Issue: No emails being sent
**Check:**
1. Cron job is running (check logs)
2. Users have status "pending"
3. Users are in the correct time window
4. Postmark API key is valid
5. Templates exist in Postmark

**Debug:**
```sql
-- Check eligible users manually
SELECT * FROM users 
WHERE status = 'pending' 
  AND created_at BETWEEN NOW() - INTERVAL '20 minutes' AND NOW() - INTERVAL '15 minutes'
  AND deleted_at IS NULL;
```

### Issue: Duplicate emails
**Check:**
- Database constraint is in place: `UNIQUE (user_id, email_type)`
- Migration ran successfully

**Fix:**
```sql
-- Verify constraint exists
SELECT constraint_name, constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'user_registration_emails';
```

### Issue: Emails sent at wrong time
**Check:**
- Server timezone matches database timezone
- `EMAIL_TIME_WINDOWS` configuration
- Cron schedule

**Debug:**
```typescript
// Add to service to log time calculations
console.log("Current time:", new Date());
console.log("Target time:", targetMinutesAgo);
console.log("Window start:", windowStart);
```

### Issue: Performance problems with many users
**Solutions:**
1. Add batch processing limits
2. Increase cron interval
3. Add database query optimization
4. Use queue workers for email sending

---

## 📈 Future Enhancements

### Possible Improvements:
1. **Email Analytics**
   - Track open rates via Postmark webhooks
   - Track click rates on registration links
   - Conversion tracking

2. **User Preferences**
   - Allow users to opt-out of reminders
   - Let users choose email frequency

3. **A/B Testing**
   - Test different email content
   - Test different timing

4. **Advanced Segmentation**
   - Different emails for different user types
   - Personalized content based on user data

5. **SMS Fallback**
   - Send SMS if email bounces
   - SMS for high-value users

6. **Admin Dashboard**
   - View email statistics
   - Manual email triggers
   - User management

---

## 📝 Summary

✅ **Implemented:**
- New database table with proper indexes and constraints
- Sequelize model with associations
- Email service with eligibility checks
- Cron job running every 5 minutes
- Duplicate prevention
- Error handling and logging
- User model updated to default "pending" status

✅ **Ready for:**
- Creating Postmark templates
- Running migration
- Deploying to staging/production
- Monitoring and testing

✅ **Key Features:**
- No duplicate emails (database constraint)
- Automatic tracking per user
- Stops when user completes registration
- Handles multiple concurrent users
- Comprehensive error handling
- Full logging for debugging

---

## 🎉 Next Steps

1. **Create Postmark Templates** (4 templates with the specified aliases)
2. **Run Migration** (`npm run migrate`)
3. **Test in Development** (create test users with adjusted timestamps)
4. **Deploy to Staging** (monitor for 24-48 hours)
5. **Review Metrics** (check email delivery rates)
6. **Deploy to Production** (with monitoring)

---

**Implementation Date:** December 4, 2025  
**Status:** ✅ Ready for Deployment  
**Version:** 1.0

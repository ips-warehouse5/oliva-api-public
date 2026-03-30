# 📋 Quick Reference - Registration Email System

One-page reference for developers working with the registration email system.

---

## 🎯 What It Does
Automatically sends 4 follow-up emails to users with `status = "pending"`:
- **15 minutes** → Email #1
- **1 day** → Email #2  
- **3 days** → Email #3
- **7 days** → Email #4

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `src/models/UserRegistrationEmail.ts` | Database model |
| `src/services/registrationEmailService.ts` | Business logic |
| `src/crons/registrationEmailCron.ts` | Cron scheduler |
| `src/helpers/constants.ts` | Configuration |
| `src/migrations/20251204000000-create-user-registration-emails.ts` | DB migration |

---

## 🗄️ Database Table

```sql
user_registration_emails (
  id UUID PRIMARY KEY,
  user_id UUID → users(id),
  email_type ENUM('15min', '1day', '3day', '7day'),
  sent_at TIMESTAMP,
  email_status ENUM('sent', 'failed', 'bounced'),
  postmark_message_id VARCHAR(255),
  UNIQUE(user_id, email_type)  ← Prevents duplicates
)
```

---

## 🔑 Important Constants

```typescript
// Email types
REGISTRATION_EMAIL_TYPES = {
  FIFTEEN_MIN: "15min",
  ONE_DAY: "1day",
  THREE_DAY: "3day",
  SEVEN_DAY: "7day",
}

// Postmark templates
POSTMARK_TEMPLATE_NAMES = {
  REGISTRATION_15MIN: "registration-incomplete-15min",
  REGISTRATION_1DAY: "registration-incomplete-1day",
  REGISTRATION_3DAY: "registration-incomplete-3day",
  REGISTRATION_7DAY: "registration-incomplete-7day",
}

// Time windows
EMAIL_TIME_WINDOWS = {
  "15min": { targetMinutes: 15, windowMinutes: 5 },
  "1day": { targetMinutes: 1440, windowMinutes: 30 },
  "3day": { targetMinutes: 4320, windowMinutes: 30 },
  "7day": { targetMinutes: 10080, windowMinutes: 30 },
}
```

---

## ⚙️ How It Works

```
Cron runs every 5 minutes
    ↓
Check pending users in time window
    ↓
Filter out users who already got this email
    ↓
Send email via Postmark template
    ↓
Log in user_registration_emails table
    ↓
Done (duplicate-proof)
```

---

## 🔍 Common Queries

### Check emails sent to a user
```sql
SELECT * FROM user_registration_emails 
WHERE user_id = 'USER_ID' 
ORDER BY sent_at;
```

### See today's email activity
```sql
SELECT email_type, COUNT(*) 
FROM user_registration_emails 
WHERE DATE(sent_at) = CURRENT_DATE 
GROUP BY email_type;
```

### Find pending users eligible for 15min email
```sql
SELECT * FROM users 
WHERE status = 'pending'
  AND created_at BETWEEN NOW() - INTERVAL '20 minutes' 
                     AND NOW() - INTERVAL '15 minutes'
  AND deleted_at IS NULL;
```

### Users who haven't completed after all emails
```sql
SELECT u.* FROM users u
WHERE u.status = 'pending'
  AND u.created_at < NOW() - INTERVAL '8 days'
  AND EXISTS (
    SELECT 1 FROM user_registration_emails 
    WHERE user_id = u.id AND email_type = '7day'
  );
```

---

## 🔧 API Usage

### Mark user as complete
```typescript
await User.update(
  { status: "active" },
  { where: { id: userId } }
);
// Emails automatically stop
```

### Manually send email (testing)
```typescript
import { sendRegistrationEmail } from "@/services/registrationEmailService";

await sendRegistrationEmail(userId, "15min");
```

### Check if user got an email
```typescript
import { canSendRegistrationEmail } from "@/services/registrationEmailService";

const canSend = await canSendRegistrationEmail(userId, "15min");
// Returns false if already sent
```

---

## 🧪 Testing Utilities

```typescript
import testUtils from "@/utils/registrationEmailTestUtils";

// Create test user (16 minutes ago)
const user = await testUtils.createTestUser("test@example.com", 16);

// Send test email
await testUtils.sendTestEmail(user.id, "15min");

// Check what emails sent
await testUtils.checkUserEmails(user.id);

// Get all pending users
await testUtils.getPendingUsers();

// Run full test scenario
await testUtils.runTestScenario();

// Clean up test users
await testUtils.cleanupTestUsers();
```

---

## 🚨 Troubleshooting

### No emails sending?
1. Check cron is running: Look for log messages every 5 minutes
2. Check user status: Must be `"pending"`
3. Check time window: User created_at must be in range
4. Check Postmark: API key valid, templates exist

### Duplicate emails?
1. Check database constraint exists
2. Verify unique_user_email_type constraint
3. Check service logic in `canSendRegistrationEmail()`

### Wrong timing?
1. Check `EMAIL_TIME_WINDOWS` configuration
2. Verify server timezone = database timezone
3. Check cron schedule (`*/5 * * * *`)

---

## 📊 Monitoring Commands

```powershell
# Watch logs for email activity
tail -f logs/app.log | grep REGISTRATION_EMAIL

# Check cron execution
tail -f logs/app.log | grep "Registration Email Cron"

# Database monitoring
psql -d database_name -c "SELECT email_type, COUNT(*) FROM user_registration_emails WHERE sent_at > NOW() - INTERVAL '1 hour' GROUP BY email_type;"
```

---

## ⚠️ Important Notes

✅ **DO:**
- Check user status before sending
- Log all email attempts
- Handle errors gracefully
- Use the queue system for sending

❌ **DON'T:**
- Send emails to "active" users
- Bypass duplicate checks
- Modify time windows without testing
- Send emails synchronously (use queue)

---

## 🔐 Environment Variables

```env
POSTMARK_API_KEY=your_key_here
FRONTEND_URL=https://joinoliva.com
MAIL_FROM=noreply@joinoliva.com
MAIL_FROM_NAME=Oliva
```

---

## 📞 Quick Help

**Email not sent?**
```typescript
// Check eligibility
const canSend = await canSendRegistrationEmail(userId, "15min");
console.log("Can send?", canSend);

// Check user status
const user = await User.findByPk(userId);
console.log("Status:", user.status);
```

**Disable cron temporarily?**
```typescript
// src/crons/index.ts
// startRegistrationEmailCron(); // Comment out
```

**Change cron frequency?**
```typescript
// src/crons/registrationEmailCron.ts
cron.schedule("*/10 * * * *", ...); // Every 10 minutes
```

---

## 📚 Full Documentation

- **Complete Plan:** `INCOMPLETE_REGISTRATION_EMAIL_PLAN.md`
- **Implementation:** `REGISTRATION_EMAIL_IMPLEMENTATION.md`
- **Postmark Setup:** `POSTMARK_TEMPLATES_GUIDE.md`
- **Deployment:** `DEPLOYMENT_CHECKLIST.md`

---

**Quick Tips:**
- Cron runs every 5 min, check logs
- User status "pending" → emails sent
- User status "active" → emails stop
- Database unique constraint prevents duplicates
- Use test utilities for development

---

**Last Updated:** December 4, 2025  
**Version:** 1.0

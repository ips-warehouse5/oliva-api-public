# Database-Driven Email Scheduler Implementation

## ✅ Implementation Complete

This document describes the new **database-driven scheduler** system for registration follow-up emails with **exact timing**.

---

## Architecture Overview

### **How It Works:**

1. **User registers** → 4 emails scheduled in database with exact send times
2. **Scheduler cron** (runs every 30 seconds) → checks for due emails
3. **Sends emails** exactly when scheduled_at time is reached
4. **User completes profile** → cancels remaining emails
5. **Server crashes** → emails persist in database, automatically sent when server recovers

---

## Database Schema

### **Table: `scheduled_registration_emails`**

```sql
CREATE TABLE scheduled_registration_emails (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  email_type ENUM('15min', '1day', '3day', '7day'),
  scheduled_at TIMESTAMP NOT NULL,  -- Exact time to send
  status ENUM('pending', 'sent', 'failed', 'cancelled'),
  attempts INTEGER DEFAULT 0,
  sent_at TIMESTAMP,  -- Actual send time
  error_message TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  UNIQUE(user_id, email_type)
);
```

**Indexes:**
- `idx_scheduled_emails_status_time` on (status, scheduled_at) - for fast queries
- `idx_scheduled_emails_user` on (user_id)
- `idx_scheduled_emails_type` on (email_type)

---

## Email Timing

| Email Type | Scheduled After Registration | Example |
|-----------|------------------------------|---------|
| 15min | 15 minutes | User registers 2:00 PM → Email at 2:15 PM |
| 1day | 1 day (1440 minutes) | User registers 2:00 PM → Email at 2:00 PM next day |
| 3day | 3 days (4320 minutes) | User registers 2:00 PM → Email at 2:00 PM in 3 days |
| 7day | 7 days (10080 minutes) | User registers 2:00 PM → Email at 2:00 PM in 7 days |

---

## Components Created

### **1. Migration**
- `src/migrations/20251205000000-create-scheduled-registration-emails.ts`

### **2. Model**
- `src/models/ScheduledRegistrationEmail.ts`
- Updated `src/models/User.ts` - Added `scheduledEmails` association

### **3. Service**
- `src/services/scheduledEmailService.ts`
  - `scheduleRegistrationEmails(userId)` - Creates 4 scheduled emails
  - `cancelScheduledEmails(userId)` - Cancels pending emails
  - `processDueEmails()` - Main scheduler logic
  - `getScheduledEmailStats()` - Monitoring

### **4. Cron**
- `src/crons/emailSchedulerCron.ts`
  - Runs every 30 seconds
  - Queries database for due emails
  - Sends emails exactly on time

### **5. Integration Points**
- `src/services/authService.ts` - Calls `scheduleRegistrationEmails()` after user creation
- `src/services/otpService.ts` - Calls `cancelScheduledEmails()` when user verifies OTP

### **6. Updated**
- `src/crons/index.ts` - Removed old 4 crons + recovery cron, now uses single scheduler

---

## User Flow

### **Registration Flow:**

```
1. User registers at 2:00:00 PM
   POST /api/auth/register
   
2. User created with status='pending'

3. 4 emails scheduled in database:
   - 15min: 2:15:00 PM (status='pending')
   - 1day: 2:00:00 PM next day (status='pending')
   - 3day: 2:00:00 PM +3 days (status='pending')
   - 7day: 2:00:00 PM +7 days (status='pending')

4. Scheduler cron checks every 30 seconds:
   - 2:15:30 PM → Finds 15min email (due at 2:15:00)
   - Checks user status → Still 'pending'
   - Sends email → Updates status='sent', sent_at=2:15:30
   - Logs in user_registration_emails table
```

### **Profile Completion Flow:**

```
1. User verifies OTP/completes profile
   POST /api/auth/verify-otp
   
2. User status changed to 'active'

3. cancelScheduledEmails() called:
   UPDATE scheduled_registration_emails
   SET status='cancelled'
   WHERE user_id=X AND status='pending'
   
4. Remaining emails (1day, 3day, 7day) cancelled
```

---

## Server Crash Handling

### **Scenario:**

```
2:00 PM - User registers
2:00 PM - 4 emails scheduled in database
2:10 PM - SERVER CRASHES 💥
2:15 PM - (15min email should send, but server DOWN)
2:30 PM - SERVER RECOVERS ✅
2:30:30 PM - Scheduler cron runs
```

### **What Happens:**

```sql
-- Scheduler query at 2:30:30 PM
SELECT * FROM scheduled_registration_emails
WHERE status='pending' AND scheduled_at <= '2:30:30 PM'
ORDER BY scheduled_at ASC

-- Result: Finds 15min email (scheduled for 2:15 PM, now 15 min late)
```

**Scheduler Action:**
1. Checks user status (still 'pending')
2. Sends email immediately at 2:30:30 PM
3. Updates: `status='sent'`, `sent_at='2:30:30 PM'`
4. Database shows: `scheduled_at='2:15:00'` vs `sent_at='2:30:30'`

**Benefit:** You can see exactly when email should have sent vs when it actually sent!

---

## Advantages Over Previous Approach

| Feature | Old (Time Windows) | New (Scheduler) |
|---------|-------------------|-----------------|
| **Timing** | ±5min to ±6 hours | Exact to 30 seconds |
| **Crons** | 5 crons (4 email + 1 recovery) | 1 cron |
| **Complexity** | High (time window calculations) | Low (simple timestamp comparison) |
| **Crash Recovery** | Needs recovery cron | Automatic |
| **Scalability** | Good | Excellent |
| **Database Queries** | Every 5min, 30min, 1hr, 2hr | Every 30 seconds (but indexed) |
| **Monitoring** | Complex | Simple (query pending count) |
| **Flexibility** | Hard to reschedule | Easy (update scheduled_at) |

---

## How to Run

### **1. Run Migration:**

```bash
npx sequelize-cli db:migrate
```

### **2. Start Server:**

```bash
npm run dev
```

### **3. Test:**

```bash
# Register a new user
POST /api/auth/register
{
  "email": "test@example.com",
  "consent": true
}

# Check scheduled emails in database
SELECT * FROM scheduled_registration_emails
WHERE user_id='<user_id>';

# Wait for scheduler to process
# Check logs for: [SCHEDULED_EMAIL] messages
```

---

## Monitoring

### **Check Stats:**

```javascript
import { getScheduledEmailStats } from '@/services/scheduledEmailService';

const stats = await getScheduledEmailStats();
// Returns: { pending, sent, failed, cancelled, overdue }
```

### **Database Queries:**

```sql
-- Pending emails count
SELECT COUNT(*) FROM scheduled_registration_emails WHERE status='pending';

-- Overdue emails (should have been sent)
SELECT * FROM scheduled_registration_emails 
WHERE status='pending' AND scheduled_at < NOW();

-- Failed emails
SELECT * FROM scheduled_registration_emails 
WHERE status='failed'
ORDER BY updated_at DESC;

-- User's email history
SELECT * FROM scheduled_registration_emails
WHERE user_id='<user_id>'
ORDER BY scheduled_at;
```

---

## Logs to Watch

```
✅ Email scheduler cron initialized (runs every 30 seconds)
[SCHEDULED_EMAIL] Scheduled 4 emails for user <id>
[SCHEDULED_EMAIL] Found 5 due emails to process
[SCHEDULED_EMAIL] ✅ Sent 15min email to user <id> (email@example.com)
[SCHEDULED_EMAIL] Processed 5 emails - Sent: 4, Failed: 1, Cancelled: 0
[SCHEDULED_EMAIL] Cancelled 3 pending emails for user <id>
```

---

## Configuration

### **Email Schedules** (in `scheduledEmailService.ts`):

```javascript
const EMAIL_SCHEDULES = {
  "15min": 15,              // 15 minutes
  "1day": 24 * 60,          // 1440 minutes (1 day)
  "3day": 3 * 24 * 60,      // 4320 minutes (3 days)
  "7day": 7 * 24 * 60,      // 10080 minutes (7 days)
};
```

### **Cron Frequency** (in `emailSchedulerCron.ts`):

```javascript
cron.schedule("*/30 * * * * *", ...);  // Every 30 seconds
// Change to "*/15 * * * * *" for every 15 seconds if needed
```

---

## Next Steps

1. ✅ Run migration
2. ✅ Create 4 Postmark email templates
3. ✅ Test with real user registration
4. Monitor logs for 24 hours
5. Verify emails are sent on time
6. Check database for any failed emails

---

## Summary

**Before:** 5 separate crons checking time windows, complex recovery logic  
**After:** 1 simple cron checking database for due emails, automatic recovery

**Result:** Exact timing, crash-proof, scalable, and much simpler! 🎯

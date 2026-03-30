# Incomplete Registration Follow-up Email System - Implementation Plan

## 📋 Overview
This document outlines the complete plan for implementing an automated email sequence system for users who start but don't complete their registration process.

---

## 🎯 Objective
Send a series of 4 follow-up emails to users with `status = "pending"` at specific intervals:
- **15 minutes** after registration started
- **1 day** after registration started
- **3 days** after registration started
- **7 days** after registration started

---

## 🔍 Current System Analysis

### Existing Infrastructure
✅ **Email Service**: Postmark is already integrated
- Located in: `src/helpers/sendEmail.ts`
- Function: `sendMailWithPostmarkTemplate()` for template-based emails
- Queue system: `queueMailWithPostmarkTemplate()` for async email processing

✅ **User Model**: 
- Model: `src/models/User.ts`
- Field: `status` (enum: "active" | "blocked" | "pending" | "deleted")
- Field: `created_at` (timestamp)
- Default status: `"active"` (needs to be changed to `"pending"` for new registrations)

✅ **Cron Job System**: 
- File: `src/crons/index.ts`
- Package: `node-cron` (v4.2.1) already installed
- Currently empty, ready for implementation

✅ **Queue System**: 
- Already implemented for email processing
- Handles async operations efficiently

---

## 📊 Database Design

### New Table: `user_registration_emails`
Track email sending history for each user to ensure emails are sent only once per stage.

```sql
CREATE TABLE user_registration_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email_type VARCHAR(50) NOT NULL,  -- '15min', '1day', '3day', '7day'
  sent_at TIMESTAMP NOT NULL DEFAULT NOW(),
  email_status VARCHAR(20) DEFAULT 'sent',  -- 'sent', 'failed', 'bounced'
  postmark_message_id VARCHAR(255),  -- Track Postmark message ID
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Indexes for performance
  INDEX idx_user_id (user_id),
  INDEX idx_user_email_type (user_id, email_type),
  INDEX idx_sent_at (sent_at),
  
  -- Ensure one email per type per user
  UNIQUE KEY unique_user_email_type (user_id, email_type)
);
```

**Purpose of each field:**
- `id`: Unique identifier for each email record
- `user_id`: Link to the user who received the email
- `email_type`: Which email in the sequence (15min/1day/3day/7day)
- `sent_at`: When the email was sent
- `email_status`: Track delivery status
- `postmark_message_id`: Postmark tracking reference
- `created_at/updated_at`: Standard audit fields

**Why this design:**
- ✅ Prevents duplicate emails with UNIQUE constraint
- ✅ Fast lookups with proper indexes
- ✅ Easy to query what emails a user has received
- ✅ Can track email delivery status for debugging
- ✅ Maintains referential integrity with CASCADE delete

---

## 🏗️ Implementation Components

### 1. **Sequelize Model** (`src/models/UserRegistrationEmail.ts`)
Create a new model to interact with the `user_registration_emails` table.

**Key Features:**
- TypeScript interface for type safety
- Associations with User model
- Validation rules
- Timestamps enabled

### 2. **Email Service** (`src/services/registrationEmailService.ts`)
Business logic for sending registration follow-up emails.

**Responsibilities:**
- Check if user is eligible for email (status = 'pending', hasn't received this email before)
- Calculate time since registration
- Send email via Postmark template
- Log email sending in database
- Handle errors gracefully

**Key Functions:**
```typescript
- canSendEmail(userId: string, emailType: string): Promise<boolean>
- sendRegistrationEmail(userId: string, emailType: string): Promise<void>
- getUsersForEmailType(emailType: string): Promise<User[]>
- markEmailAsSent(userId: string, emailType: string, messageId: string): Promise<void>
```

### 3. **Cron Job** (`src/crons/registrationEmailCron.ts`)
Scheduled task to check and send emails at appropriate times.

**Schedule:**
- Run **every 5 minutes** to check for users who need emails
- More frequent = faster response time, less delay

**Logic:**
```typescript
For each email type:
  1. Calculate target time range
     - 15min email: created_at between 15-20 minutes ago
     - 1day email: created_at between 24-24.5 hours ago
     - 3day email: created_at between 72-72.5 hours ago
     - 7day email: created_at between 168-168.5 hours ago
  
  2. Query users who:
     - status = 'pending'
     - created_at in target range
     - Haven't received this email type yet
  
  3. For each user:
     - Send email
     - Log in database
     - Handle errors without stopping other emails
```

**Why this approach:**
- ✅ Runs frequently enough to be timely
- ✅ Processes in batches for efficiency
- ✅ Doesn't miss users due to timing windows
- ✅ Isolated error handling per user

### 4. **Constants Configuration** (`src/helpers/constants.ts`)
Add email template configurations.

```typescript
export const REGISTRATION_EMAIL_TYPES = {
  FIFTEEN_MIN: '15min',
  ONE_DAY: '1day',
  THREE_DAY: '3day',
  SEVEN_DAY: '7day',
} as const;

export const POSTMARK_TEMPLATE_NAMES = {
  ...existing,
  REGISTRATION_15MIN: 'registration-incomplete-15min',
  REGISTRATION_1DAY: 'registration-incomplete-1day',
  REGISTRATION_3DAY: 'registration-incomplete-3day',
  REGISTRATION_7DAY: 'registration-incomplete-7day',
};

export const EMAIL_TIME_WINDOWS = {
  '15min': { minutes: 15, windowMinutes: 5 },
  '1day': { hours: 24, windowMinutes: 30 },
  '3day': { hours: 72, windowMinutes: 30 },
  '7day': { hours: 168, windowMinutes: 30 },
};
```

### 5. **Migration File** (`src/migrations/XXXXXX-create-user-registration-emails.ts`)
Database migration to create the new table.

### 6. **Registration Controller Update** (`src/controllers/authController.ts`)
Modify user registration to set initial status as `"pending"` instead of `"active"`.

**Changes:**
- Set `status: "pending"` when creating new user
- Only change to `"active"` after completing all required steps
- This triggers the email sequence automatically

---

## 🔄 Flow Diagram

```
User Registration
     ↓
status = "pending"
created_at = NOW()
     ↓
┌─────────────────────────────────────────┐
│  Cron Job (runs every 5 minutes)       │
└─────────────────────────────────────────┘
     ↓
Check Users with status="pending"
     ↓
┌─────────────────────────────────────────────────────────┐
│                    15 Minutes Later                     │
│  - Check if 15-20 min since created_at                 │
│  - Check if '15min' email not sent yet                 │
│  - Send Email #1 via Postmark                          │
│  - Log in user_registration_emails                     │
└─────────────────────────────────────────────────────────┘
     ↓
┌─────────────────────────────────────────────────────────┐
│                      1 Day Later                        │
│  - Check if 24-24.5 hours since created_at             │
│  - Check if '1day' email not sent yet                  │
│  - Send Email #2 via Postmark                          │
│  - Log in user_registration_emails                     │
└─────────────────────────────────────────────────────────┘
     ↓
┌─────────────────────────────────────────────────────────┐
│                     3 Days Later                        │
│  - Check if 72-72.5 hours since created_at             │
│  - Check if '3day' email not sent yet                  │
│  - Send Email #3 via Postmark                          │
│  - Log in user_registration_emails                     │
└─────────────────────────────────────────────────────────┘
     ↓
┌─────────────────────────────────────────────────────────┐
│                     7 Days Later                        │
│  - Check if 168-168.5 hours since created_at           │
│  - Check if '7day' email not sent yet                  │
│  - Send Email #4 via Postmark                          │
│  - Log in user_registration_emails                     │
└─────────────────────────────────────────────────────────�────┐
                                                               │
     ┌─────────────────────────────────────────────────────────┘
     ↓
User Completes Registration?
     │
     ├─ YES → Update status to "active"
     │         No more emails sent
     │
     └─ NO → Remains "pending"
              All 4 emails sent
```

---

## 🎬 Example Scenarios

### Scenario 1: User A - Completes Registration Immediately
- **T=0**: User A registers → status="pending", created_at=2025-01-01 10:00:00
- **T=5min**: User A completes registration → status="active"
- **T=15min**: Cron runs → Skips User A (status is "active")
- **Result**: No follow-up emails sent ✅

### Scenario 2: User B - Abandons Registration
- **T=0**: User B registers → status="pending", created_at=2025-01-01 10:00:00
- **T=15min**: Cron sends Email #1 (15min) → Logs in DB
- **T=1day**: Cron sends Email #2 (1day) → Logs in DB
- **T=3days**: Cron sends Email #3 (3day) → Logs in DB
- **T=7days**: Cron sends Email #4 (7day) → Logs in DB
- **Result**: All 4 emails sent at correct intervals ✅

### Scenario 3: User C - Completes After 2 Days
- **T=0**: User C registers → status="pending"
- **T=15min**: Email #1 sent
- **T=1day**: Email #2 sent
- **T=2days**: User C completes registration → status="active"
- **T=3days**: Cron runs → Skips User C (status is "active")
- **T=7days**: Cron runs → Skips User C (status is "active")
- **Result**: Only 2 emails sent (15min, 1day) ✅

### Scenario 4: Multiple New Users
- **User A**: Registered at 10:00:00
- **User B**: Registered at 10:05:00
- **User C**: Registered at 10:10:00

**Cron at 10:20:00 checks:**
- User A (20min ago) → Send 15min email ✅
- User B (15min ago) → Send 15min email ✅
- User C (10min ago) → Skip (not time yet) ⏸️

**Each user tracked independently** ✅

---

## 📧 Postmark Template Requirements

You'll need to create 4 templates in Postmark dashboard with these aliases:

### 1. Template: `registration-incomplete-15min`
**Subject**: "Complete Your Oliva Registration - Quick Reminder"
**Variables**: `{{first_name}}`, `{{email}}`, `{{registration_link}}`

### 2. Template: `registration-incomplete-1day`
**Subject**: "Your Oliva Account is Almost Ready"
**Variables**: `{{first_name}}`, `{{email}}`, `{{registration_link}}`

### 3. Template: `registration-incomplete-3day`
**Subject**: "Don't Miss Out - Complete Your Oliva Profile"
**Variables**: `{{first_name}}`, `{{email}}`, `{{registration_link}}`

### 4. Template: `registration-incomplete-7day`
**Subject**: "Last Reminder: Finish Your Oliva Registration"
**Variables**: `{{first_name}}`, `{{email}}`, `{{registration_link}}`

---

## 🔧 Implementation Steps (Sequential Order)

### Phase 1: Database Setup
1. ✅ Create Sequelize model file
2. ✅ Create migration file
3. ✅ Run migration
4. ✅ Test model associations

### Phase 2: Service Layer
5. ✅ Create registration email service
6. ✅ Add constants for email types
7. ✅ Update sendEmail helper if needed
8. ✅ Write unit tests for service

### Phase 3: Cron Job
9. ✅ Create cron job file
10. ✅ Register cron in crons/index.ts
11. ✅ Test cron execution manually
12. ✅ Monitor logs for errors

### Phase 4: Integration
13. ✅ Update auth controller to set status="pending"
14. ✅ Update registration completion logic
15. ✅ Test end-to-end flow
16. ✅ Deploy to staging

### Phase 5: Postmark Templates
17. ✅ Create 4 email templates in Postmark
18. ✅ Test each template with sample data
19. ✅ Update template aliases in constants

### Phase 6: Monitoring & Testing
20. ✅ Test with real users in staging
21. ✅ Monitor email delivery rates
22. ✅ Check database logs
23. ✅ Deploy to production

---

## 🛡️ Error Handling & Edge Cases

### 1. **Email Sending Fails**
- **Solution**: Log error, continue to next user
- **Don't**: Stop entire cron job
- **Retry**: Next cron run will try again (no duplicate due to DB constraint)

### 2. **User Changes Status Mid-Sequence**
- **Solution**: Each cron run checks current status
- **Result**: No more emails sent once status != "pending"

### 3. **Database Connection Issues**
- **Solution**: Wrap DB calls in try-catch
- **Logging**: Log error with full context
- **Recovery**: Next cron execution will retry

### 4. **Postmark API Rate Limits**
- **Solution**: Use queue system (already implemented)
- **Batch**: Process in smaller batches if needed
- **Delay**: Add small delay between emails if necessary

### 5. **Time Zone Issues**
- **Solution**: All timestamps in UTC
- **Database**: Use TIMESTAMP type (timezone-aware)
- **Calculation**: Use moment/dayjs for date math

### 6. **Duplicate Email Prevention**
- **Solution**: UNIQUE constraint on (user_id, email_type)
- **Check**: Query before sending
- **DB Level**: Database enforces uniqueness

### 7. **Server Downtime During Send Window**
- **Solution**: Window buffer (5-30 minutes)
- **Recovery**: Catches up on next cron run
- **Logging**: Monitor missed sends

---

## 📊 Monitoring & Metrics

### Key Metrics to Track
1. **Emails Sent Per Day** (by type)
2. **Email Delivery Rate** (sent vs failed)
3. **Conversion Rate** (users who complete after each email)
4. **Bounce Rate** (invalid emails)
5. **Users Still Pending** (after 7 days)

### Logging Strategy
```typescript
// Log each email attempt
console.log(`[REGISTRATION_EMAIL] Type: ${emailType}, User: ${userId}, Status: sent`);

// Log errors with context
console.error(`[REGISTRATION_EMAIL_ERROR] Type: ${emailType}, User: ${userId}, Error:`, error);

// Daily summary
console.log(`[REGISTRATION_EMAIL_SUMMARY] Date: ${date}, 15min: ${count1}, 1day: ${count2}, ...`);
```

### Database Queries for Analytics
```sql
-- Total emails sent today
SELECT email_type, COUNT(*) 
FROM user_registration_emails 
WHERE DATE(sent_at) = CURRENT_DATE 
GROUP BY email_type;

-- Users still pending after all emails
SELECT u.* 
FROM users u
LEFT JOIN user_registration_emails ure ON u.id = ure.user_id AND ure.email_type = '7day'
WHERE u.status = 'pending' 
  AND ure.id IS NOT NULL
  AND u.created_at < NOW() - INTERVAL '8 days';

-- Email success rate
SELECT 
  email_type,
  COUNT(*) as total,
  SUM(CASE WHEN email_status = 'sent' THEN 1 ELSE 0 END) as successful,
  (SUM(CASE WHEN email_status = 'sent' THEN 1 ELSE 0 END) * 100.0 / COUNT(*)) as success_rate
FROM user_registration_emails
GROUP BY email_type;
```

---

## 🧪 Testing Plan

### Unit Tests
- ✅ Test time window calculations
- ✅ Test eligibility checks
- ✅ Test duplicate prevention
- ✅ Mock Postmark API calls

### Integration Tests
- ✅ Test cron job execution
- ✅ Test database logging
- ✅ Test email queue integration
- ✅ Test status changes

### Manual Testing Scenarios
1. Create user with status="pending"
2. Manually adjust created_at to test each time window
3. Run cron and verify email sent
4. Check database for correct logging
5. Verify no duplicate emails
6. Change status to "active" and verify emails stop

### Performance Testing
- Test with 1000+ pending users
- Measure cron execution time
- Verify queue doesn't get overwhelmed
- Check database query performance

---

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] All code reviewed and tested
- [ ] Migration file created and tested
- [ ] Postmark templates created and tested
- [ ] Environment variables configured
- [ ] Cron schedule verified
- [ ] Logging configured
- [ ] Error handling tested

### Staging Deployment
- [ ] Deploy code to staging
- [ ] Run migration
- [ ] Create test users
- [ ] Monitor logs for 24 hours
- [ ] Verify all 4 email types send correctly
- [ ] Check database records

### Production Deployment
- [ ] Deploy during low-traffic window
- [ ] Run migration with backup
- [ ] Enable cron job
- [ ] Monitor logs closely for first 48 hours
- [ ] Check email delivery rates
- [ ] Verify no duplicate sends
- [ ] Document any issues

### Post-Deployment
- [ ] Monitor metrics daily for first week
- [ ] Collect user feedback
- [ ] Adjust timing/content if needed
- [ ] Document lessons learned

---

## 📝 Configuration Files to Update

### 1. `src/helpers/constants.ts`
Add email type constants and Postmark template names

### 2. `src/crons/index.ts`
Import and start the registration email cron

### 3. `src/models/index.ts`
Import and register the new UserRegistrationEmail model

### 4. `.env`
Ensure Postmark API key is configured

### 5. `package.json`
Verify node-cron dependency (already present)

---

## 🎯 Success Criteria

### Functional Requirements
✅ Emails sent at correct time intervals (15min, 1day, 3day, 7day)
✅ No duplicate emails sent to same user for same stage
✅ Emails stop when user completes registration
✅ System handles multiple concurrent users correctly
✅ Failed emails don't stop the process for other users

### Non-Functional Requirements
✅ Cron job executes reliably every 5 minutes
✅ Email sending happens asynchronously via queue
✅ Database queries are optimized with proper indexes
✅ Comprehensive logging for debugging
✅ Graceful error handling
✅ Code is maintainable and well-documented

---

## 🔮 Future Enhancements (Optional)

1. **A/B Testing**: Test different email content/timing
2. **Personalization**: Use more user data in emails
3. **Analytics Dashboard**: Visual dashboard for email metrics
4. **Email Preferences**: Let users opt-out of reminders
5. **SMS Fallback**: Send SMS if email bounces
6. **Dynamic Timing**: Adjust timing based on user behavior
7. **Re-engagement**: Additional sequence after 30 days
8. **Segmentation**: Different emails for different user types

---

## 📞 Support & Maintenance

### Regular Maintenance Tasks
- Weekly: Review email delivery rates
- Monthly: Analyze conversion rates per email
- Quarterly: Review and update email content
- As needed: Adjust timing based on data

### Troubleshooting Common Issues
- **No emails sending**: Check cron job status, Postmark API key
- **Duplicate emails**: Verify database constraints
- **Timing issues**: Check server timezone settings
- **Low delivery rates**: Check Postmark reputation

---

## ✅ Summary

This plan provides a complete, production-ready system for sending automated follow-up emails to users with incomplete registrations. The architecture is:

- ✅ **Scalable**: Handles any number of users
- ✅ **Reliable**: No duplicate sends, proper error handling
- ✅ **Maintainable**: Clear code structure, good logging
- ✅ **Testable**: Comprehensive testing strategy
- ✅ **Monitored**: Full visibility into system performance

**Next Steps:**
1. Review this plan thoroughly
2. Ask any questions or request clarifications
3. Create Postmark templates
4. Approve plan to begin implementation

---

**Document Version**: 1.0  
**Last Updated**: December 4, 2025  
**Author**: Development Team  
**Status**: Ready for Review

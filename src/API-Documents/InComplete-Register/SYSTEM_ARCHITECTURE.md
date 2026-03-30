# System Architecture Diagram

## Registration Follow-up Email System - Visual Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER REGISTRATION                           │
│                                                                     │
│  User Signs Up → User Record Created (status = "pending")          │
│                  created_at = NOW()                                │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                           DATABASE                                  │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ users table                                                  │  │
│  ├──────────────┬───────────────────┬──────────────────────────┤  │
│  │ id (UUID)    │ email             │ status = "pending"       │  │
│  │ user_123     │ john@example.com  │ created_at: 10:00:00    │  │
│  └──────────────┴───────────────────┴──────────────────────────┘  │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ user_registration_emails table (initially empty)            │  │
│  ├──────────┬──────────┬────────────┬──────────┬──────────────┤  │
│  │ id       │ user_id  │ email_type │ sent_at  │ email_status │  │
│  │ (empty until emails are sent)                               │  │
│  └─────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        CRON JOB SYSTEM                              │
│                      (runs every 5 minutes)                         │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │  src/crons/registrationEmailCron.ts                        │   │
│  │                                                             │   │
│  │  Schedule: */5 * * * *                                     │   │
│  │  (Every 5 minutes)                                         │   │
│  └────────────────────────┬───────────────────────────────────┘   │
│                           │                                        │
│                           ▼                                        │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │  processAllRegistrationEmails()                            │   │
│  │  ├─ Process 15min email type                               │   │
│  │  ├─ Process 1day email type                                │   │
│  │  ├─ Process 3day email type                                │   │
│  │  └─ Process 7day email type                                │   │
│  └────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      EMAIL SERVICE LAYER                            │
│           src/services/registrationEmailService.ts                  │
│                                                                     │
│  For each email type (15min, 1day, 3day, 7day):                   │
│                                                                     │
│  Step 1: getUsersForEmailType(emailType)                           │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ Query database for users:                                     │ │
│  │  • status = "pending"                                         │ │
│  │  • created_at in time window                                  │ │
│  │  • No record in user_registration_emails for this type       │ │
│  └────────────────────────┬─────────────────────────────────────┘ │
│                           │                                        │
│                           ▼                                        │
│  Step 2: For each eligible user                                   │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ canSendRegistrationEmail(userId, emailType)                   │ │
│  │  ✓ Check user still pending                                   │ │
│  │  ✓ Check email not already sent                               │ │
│  └────────────────────────┬─────────────────────────────────────┘ │
│                           │                                        │
│                           ▼                                        │
│  Step 3: sendRegistrationEmail(userId, emailType)                 │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ • Get user details from database                              │ │
│  │ • Prepare template data (first_name, email, link)             │ │
│  │ • Queue email via Postmark                                    │ │
│  │ • Log in user_registration_emails table                       │ │
│  └────────────────────────┬─────────────────────────────────────┘ │
└────────────────────────────┼────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       EMAIL QUEUE SYSTEM                            │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ queueMailWithPostmarkTemplate()                               │ │
│  │                                                                │ │
│  │ Queues email for async processing via:                        │ │
│  │ src/helpers/sendEmail.ts                                      │ │
│  └────────────────────────┬─────────────────────────────────────┘ │
└────────────────────────────┼────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      POSTMARK EMAIL SERVICE                         │
│                                                                     │
│  Template Mapping:                                                 │
│  ┌────────────┬─────────────────────────────────────────────────┐ │
│  │ 15min      │ → registration-incomplete-15min                  │ │
│  │ 1day       │ → registration-incomplete-1day                   │ │
│  │ 3day       │ → registration-incomplete-3day                   │ │
│  │ 7day       │ → registration-incomplete-7day                   │ │
│  └────────────┴─────────────────────────────────────────────────┘ │
│                                                                     │
│  Template Variables:                                               │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ {                                                              │ │
│  │   first_name: "John",                                          │ │
│  │   email: "john@example.com",                                   │ │
│  │   registration_link: "https://joinoliva.com/complete-reg"     │ │
│  │ }                                                              │ │
│  └────────────────────────┬─────────────────────────────────────┘ │
└────────────────────────────┼────────────────────────────────────────┘
                             │
                             ▼
                    📧 Email Sent to User
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     DATABASE UPDATE                                 │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ user_registration_emails                                     │  │
│  ├──────────┬──────────┬────────────┬──────────┬──────────────┤  │
│  │ email_1  │ user_123 │ 15min      │ 10:15:00 │ sent         │  │
│  └──────────┴──────────┴────────────┴──────────┴──────────────┘  │
│                                                                     │
│  Unique constraint (user_id, email_type) prevents duplicates       │
└─────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════
                          TIME PROGRESSION
═══════════════════════════════════════════════════════════════════════

T = 0:00       User registers (status = "pending")
               created_at = 10:00:00
               ⏰ No emails yet

T = 0:15       Cron runs (10:15:00)
               ├─ Checks 15min window: 10:00 - 10:05
               ├─ Finds user_123 (created at 10:00:00)
               ├─ Sends Email #1 (15min reminder)
               └─ Logs: user_123 + "15min" + sent
               📧 Email #1 delivered

T = 24:00      Cron runs (next day, 10:00:00)
               ├─ Checks 1day window: ~24 hours ago
               ├─ Finds user_123 (still pending)
               ├─ No "1day" email sent yet
               ├─ Sends Email #2 (1day follow-up)
               └─ Logs: user_123 + "1day" + sent
               📧 Email #2 delivered

T = 72:00      Cron runs (3 days later)
               ├─ Checks 3day window: ~72 hours ago
               ├─ Finds user_123 (still pending)
               ├─ No "3day" email sent yet
               ├─ Sends Email #3 (3day follow-up)
               └─ Logs: user_123 + "3day" + sent
               📧 Email #3 delivered

T = 168:00     Cron runs (7 days later)
               ├─ Checks 7day window: ~168 hours ago
               ├─ Finds user_123 (still pending)
               ├─ No "7day" email sent yet
               ├─ Sends Email #4 (7day final reminder)
               └─ Logs: user_123 + "7day" + sent
               📧 Email #4 delivered

═══════════════════════════════════════════════════════════════════════


═══════════════════════════════════════════════════════════════════════
                   USER COMPLETES REGISTRATION
═══════════════════════════════════════════════════════════════════════

Scenario: User completes registration after Email #2

T = 36:00      User completes registration
               └─ Update: status = "active"

T = 72:00      Cron runs (3 days later)
               ├─ Checks 3day window
               ├─ Finds user_123 BUT status = "active"
               └─ SKIPS (not eligible)
               ❌ No email sent

T = 168:00     Cron runs (7 days later)
               ├─ Checks 7day window
               ├─ Finds user_123 BUT status = "active"
               └─ SKIPS (not eligible)
               ❌ No email sent

Result: Only 2 emails sent (15min, 1day) ✅

═══════════════════════════════════════════════════════════════════════


═══════════════════════════════════════════════════════════════════════
                    DUPLICATE PREVENTION
═══════════════════════════════════════════════════════════════════════

Attempt to send duplicate email:

1. Cron runs at 10:15
   └─ Sends "15min" email to user_123
   └─ Logs in database

2. Cron runs at 10:20 (5 minutes later)
   └─ Checks 15min window
   └─ Finds user_123 in window
   └─ Queries user_registration_emails
   └─ Finds existing "15min" record
   └─ SKIPS user_123
   ❌ No duplicate email

Database constraint also prevents duplicates:
  UNIQUE(user_id, email_type)

═══════════════════════════════════════════════════════════════════════


═══════════════════════════════════════════════════════════════════════
                    MULTIPLE USERS EXAMPLE
═══════════════════════════════════════════════════════════════════════

Users:
  A → registered at 10:00
  B → registered at 10:05  
  C → registered at 10:10

Cron runs at 10:20:
  ├─ Check 15min window (15-20 min ago)
  ├─ Window: 10:00 - 10:05
  ├─ Find: User A (10:00) ✓
  ├─ Find: User B (10:05) ✓
  ├─ Skip: User C (10:10) - too recent
  ├─ Send email to User A
  └─ Send email to User B

Cron runs at 10:25:
  ├─ Check 15min window (15-20 min ago)
  ├─ Window: 10:05 - 10:10
  ├─ Skip: User A - already sent
  ├─ Skip: User B - already sent
  ├─ Find: User C (10:10) ✓
  └─ Send email to User C

All users processed independently! ✅

═══════════════════════════════════════════════════════════════════════


═══════════════════════════════════════════════════════════════════════
                         DATA FLOW SUMMARY
═══════════════════════════════════════════════════════════════════════

[User] → [Database (users)]
           ↓
[Cron Job] → [Service Layer]
           ↓
[Database Query] → [Filter Eligible Users]
           ↓
[Postmark Template] → [Email Queue]
           ↓
[Send Email] → [User Inbox]
           ↓
[Log Result] → [Database (user_registration_emails)]

═══════════════════════════════════════════════════════════════════════
```

## Key Components

### 1. **Database Tables**
- `users` - Main user table
- `user_registration_emails` - Email tracking table

### 2. **Cron System**
- Runs every 5 minutes
- Checks all 4 email types per run
- Non-blocking, processes in batches

### 3. **Service Layer**
- Eligibility checking
- Email sending orchestration
- Error handling

### 4. **Email System**
- Postmark integration
- Template-based emails
- Async queue processing

### 5. **Safety Mechanisms**
- Database unique constraint
- Service-level duplicate check
- Status validation
- Time window filtering

## Success Indicators

✅ Email sent exactly once per type per user  
✅ Emails stop when user becomes active  
✅ Multiple users handled independently  
✅ System scales with user growth  
✅ No race conditions or duplicates

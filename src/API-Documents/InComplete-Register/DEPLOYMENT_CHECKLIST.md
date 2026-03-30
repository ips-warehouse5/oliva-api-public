# 🚀 Deployment Checklist - Registration Email System

Use this checklist to ensure proper deployment of the registration follow-up email system.

---

## 📋 Pre-Deployment Tasks

### 1. Code Review
- [ ] Review all created files for correctness
- [ ] Check TypeScript compilation (no errors)
- [ ] Review business logic in `registrationEmailService.ts`
- [ ] Verify cron schedule (5 minutes is appropriate)
- [ ] Confirm User model default status changed to "pending"

### 2. Database Preparation
- [ ] Review migration file: `20251204000000-create-user-registration-emails.ts`
- [ ] Ensure database backup is recent
- [ ] Verify database credentials in `.env`
- [ ] Test migration on local/dev database first

### 3. Postmark Configuration
- [ ] Create all 4 email templates in Postmark dashboard
- [ ] Verify template aliases match exactly:
  - [ ] `registration-incomplete-15min`
  - [ ] `registration-incomplete-1day`
  - [ ] `registration-incomplete-3day`
  - [ ] `registration-incomplete-7day`
- [ ] Test each template with sample data
- [ ] Activate all templates (not in draft mode)
- [ ] Verify `POSTMARK_API_KEY` in `.env`

### 4. Environment Variables
- [ ] Add `FRONTEND_URL` to `.env` (optional, defaults to joinoliva.com)
- [ ] Verify all email-related environment variables are set
- [ ] Check environment variables in production/staging

---

## 🔧 Local Testing

### 1. Run Migration
```powershell
npm run migrate
# or
npx sequelize-cli db:migrate
```
- [ ] Migration completed successfully
- [ ] Table `user_registration_emails` created
- [ ] Indexes created properly
- [ ] Unique constraint added

### 2. Verify Database
```sql
-- Check table structure
\d user_registration_emails

-- Verify indexes
SELECT indexname, indexdef FROM pg_indexes 
WHERE tablename = 'user_registration_emails';

-- Check constraints
SELECT constraint_name, constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'user_registration_emails';
```
- [ ] All columns present
- [ ] Indexes exist
- [ ] Unique constraint on (user_id, email_type)

### 3. Test Email Sending
```powershell
# Start the application
npm run dev
```
- [ ] Server starts without errors
- [ ] Cron job initialized message appears
- [ ] No immediate errors in console

### 4. Create Test User
```sql
-- Create a test user with pending status (16 minutes ago)
INSERT INTO users (id, email, status, created_at, first_name) 
VALUES (
  gen_random_uuid(), 
  'test@example.com', 
  'pending', 
  NOW() - INTERVAL '16 minutes',
  'Test'
);
```
- [ ] Test user created
- [ ] Status is "pending"
- [ ] created_at is in the past

### 5. Wait for Cron Execution
- [ ] Wait up to 5 minutes for cron to run
- [ ] Check console logs for cron execution
- [ ] Verify email sent message in logs
- [ ] Check `user_registration_emails` table for record

### 6. Verify Email Sent
```sql
-- Check if email was logged
SELECT * FROM user_registration_emails 
WHERE email_type = '15min' 
ORDER BY sent_at DESC LIMIT 5;
```
- [ ] Record exists in database
- [ ] email_status is "sent"
- [ ] postmark_message_id is present (if available)

### 7. Test Duplicate Prevention
- [ ] Wait another 5 minutes
- [ ] Cron should skip the same user
- [ ] No duplicate record in database

### 8. Test Status Change
```sql
-- Update test user to active
UPDATE users SET status = 'active' WHERE email = 'test@example.com';
```
- [ ] User status changed to "active"
- [ ] Cron should skip this user on next run
- [ ] No more emails sent to this user

### 9. Clean Up Test Data
```sql
DELETE FROM user_registration_emails WHERE user_id IN 
  (SELECT id FROM users WHERE email = 'test@example.com');
DELETE FROM users WHERE email = 'test@example.com';
```
- [ ] Test data cleaned up

---

## 🎭 Staging Deployment

### 1. Deploy Code
```powershell
# Commit changes
git add .
git commit -m "feat: Add registration follow-up email system"
git push origin development

# Or deploy to staging server
# (Your deployment process here)
```
- [ ] Code pushed to staging branch
- [ ] CI/CD pipeline runs successfully
- [ ] Application deployed to staging environment

### 2. Run Migration on Staging
```powershell
# SSH to staging server
ssh user@staging-server

# Run migration
cd /path/to/app
npm run migrate
```
- [ ] Migration executed on staging database
- [ ] Table created successfully
- [ ] No errors in migration logs

### 3. Restart Application
```powershell
# Restart the staging application
pm2 restart oliva-api
# or
systemctl restart oliva-api
```
- [ ] Application restarted successfully
- [ ] Cron job initialized
- [ ] No errors in startup logs

### 4. Monitor Staging (24-48 Hours)
- [ ] Check logs every few hours
- [ ] Verify cron runs every 5 minutes
- [ ] Monitor email sending logs
- [ ] Check database for email records
- [ ] Verify no duplicate emails
- [ ] Test with real staging users
- [ ] Check Postmark delivery dashboard

### 5. Staging Metrics
```sql
-- Emails sent in last 24 hours
SELECT email_type, COUNT(*) as count
FROM user_registration_emails
WHERE sent_at > NOW() - INTERVAL '24 hours'
GROUP BY email_type;

-- Pending users
SELECT COUNT(*) FROM users 
WHERE status = 'pending' AND deleted_at IS NULL;

-- Email success rate
SELECT 
  email_type,
  COUNT(*) as total,
  SUM(CASE WHEN email_status = 'sent' THEN 1 ELSE 0 END) as successful
FROM user_registration_emails
GROUP BY email_type;
```
- [ ] Metrics look normal
- [ ] Email success rate > 95%
- [ ] No unusual patterns

---

## 🚀 Production Deployment

### Pre-Production Checklist
- [ ] Staging testing completed (minimum 24 hours)
- [ ] No critical issues found in staging
- [ ] All stakeholders notified of deployment
- [ ] Database backup completed
- [ ] Rollback plan prepared

### 1. Schedule Deployment Window
- [ ] Choose low-traffic time (if applicable)
- [ ] Notify team of deployment
- [ ] Have monitoring tools ready

### 2. Create Database Backup
```powershell
# Backup production database
pg_dump -h localhost -U username -d database_name > backup_$(date +%Y%m%d_%H%M%S).sql
```
- [ ] Backup created successfully
- [ ] Backup file verified
- [ ] Backup stored securely

### 3. Deploy Code to Production
```powershell
# Deploy to production
git checkout main
git merge development
git push origin main
# Or use your deployment pipeline
```
- [ ] Code deployed to production
- [ ] Build successful
- [ ] No deployment errors

### 4. Run Migration on Production
```powershell
# SSH to production server
ssh user@production-server

# Run migration
cd /path/to/app
npm run migrate
```
- [ ] Migration executed successfully
- [ ] Table created
- [ ] Indexes and constraints added
- [ ] No errors

### 5. Restart Production Application
```powershell
# Restart with zero-downtime if possible
pm2 reload oliva-api
# or
systemctl restart oliva-api
```
- [ ] Application restarted
- [ ] Health check passes
- [ ] Cron job initialized

### 6. Verify Postmark Templates in Production
- [ ] All 4 templates exist
- [ ] All templates are active
- [ ] Template aliases correct
- [ ] Test emails sent successfully

### 7. Initial Production Monitoring (First Hour)
- [ ] Monitor application logs (tail -f logs)
- [ ] Check for any errors
- [ ] Verify cron job runs
- [ ] Monitor CPU/Memory usage
- [ ] Check database connections

### 8. Extended Monitoring (First 24 Hours)
- [ ] Check logs every 2 hours
- [ ] Monitor email sending rate
- [ ] Check Postmark dashboard
- [ ] Verify no duplicate emails
- [ ] Monitor user feedback
- [ ] Check error rates

---

## 📊 Post-Deployment Validation

### Day 1 Checks
- [ ] Cron job running every 5 minutes
- [ ] Emails being sent to pending users
- [ ] No duplicate emails
- [ ] Database logs correct
- [ ] No performance issues
- [ ] Postmark delivery rate > 95%

### Day 3 Checks
- [ ] Review all 3 email types sent (15min, 1day, 3day)
- [ ] Check conversion rates (users completing registration)
- [ ] Review any error logs
- [ ] Monitor bounce rates
- [ ] Check user feedback

### Week 1 Checks
- [ ] All 4 email types functioning
- [ ] Review complete email sequence
- [ ] Analyze metrics and KPIs
- [ ] Document any issues found
- [ ] Plan optimizations if needed

---

## 📈 Metrics to Track

### Daily Metrics
```sql
-- Daily email summary
SELECT 
  DATE(sent_at) as date,
  email_type,
  COUNT(*) as count,
  SUM(CASE WHEN email_status = 'sent' THEN 1 ELSE 0 END) as successful
FROM user_registration_emails
WHERE sent_at > NOW() - INTERVAL '7 days'
GROUP BY DATE(sent_at), email_type
ORDER BY date DESC, email_type;
```

### Weekly Metrics
- [ ] Total emails sent per type
- [ ] Email delivery success rate
- [ ] User conversion rate (pending → active)
- [ ] Average time to complete registration
- [ ] Bounce rate
- [ ] User complaints/feedback

---

## 🔥 Rollback Plan

### If Critical Issues Occur:

#### 1. Disable Cron Job
```typescript
// In src/crons/index.ts, comment out:
// startRegistrationEmailCron();
```
- [ ] Cron job disabled
- [ ] Application restarted
- [ ] No more emails sent

#### 2. Revert User Model Change
```typescript
// In src/models/User.ts, change back to:
defaultValue: "active"  // Instead of "pending"
```
- [ ] Default status reverted
- [ ] New users get "active" status
- [ ] Application restarted

#### 3. Full Rollback (if necessary)
```powershell
# Rollback migration
npx sequelize-cli db:migrate:undo

# Revert code deployment
git revert <commit-hash>
git push origin main

# Redeploy previous version
```
- [ ] Migration rolled back
- [ ] Code reverted
- [ ] Previous version deployed
- [ ] System stable

---

## ✅ Success Criteria

### Functional Requirements Met:
- [ ] Emails sent at correct intervals (15min, 1day, 3day, 7day)
- [ ] No duplicate emails to same user
- [ ] Emails stop when user becomes "active"
- [ ] Multiple users handled correctly
- [ ] Error handling works properly

### Performance Requirements Met:
- [ ] Cron executes reliably every 5 minutes
- [ ] No performance degradation
- [ ] Database queries performant
- [ ] Email queue not overwhelmed

### Quality Requirements Met:
- [ ] No critical bugs
- [ ] Logs are clear and helpful
- [ ] Code is maintainable
- [ ] Documentation complete

---

## 📞 Support & Contacts

### Technical Issues
- **Developer:** [Your Name]
- **Database Admin:** [DBA Name]
- **DevOps:** [DevOps Team]

### Email Issues
- **Postmark Support:** https://postmarkapp.com/support
- **Email Admin:** [Email Admin]

### Emergency Contacts
- **On-Call Developer:** [Phone]
- **System Admin:** [Phone]

---

## 📝 Post-Deployment Notes

### Date Deployed: _________________
### Deployed By: _________________
### Version/Commit: _________________

### Issues Encountered:
```
[Document any issues and their resolutions]
```

### Optimizations Needed:
```
[Note any potential improvements]
```

### User Feedback:
```
[Collect and document user feedback]
```

---

**Last Updated:** December 4, 2025  
**Status:** Ready for Deployment  
**Checklist Version:** 1.0

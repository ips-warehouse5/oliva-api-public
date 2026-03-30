# Postmark Email Templates - Setup Guide

This guide helps you create the 4 required email templates in Postmark for the incomplete registration follow-up system.

---

## 📋 Templates Overview

You need to create **4 templates** in your Postmark dashboard. Each template represents a different stage in the follow-up sequence.

| Template Alias | When Sent | Purpose |
|---------------|-----------|---------|
| `registration-incomplete-15min` | 15 minutes | Gentle reminder - user might have been distracted |
| `registration-incomplete-1day` | 1 day | First follow-up - highlight benefits |
| `registration-incomplete-3day` | 3 days | Second follow-up - address concerns |
| `registration-incomplete-7day` | 7 days | Final reminder - create urgency |

---

## 🔑 Template Variables

All templates use these variables:

```json
{
  "first_name": "John",
  "email": "user@example.com",
  "registration_link": "https://joinoliva.com/complete-registration"
}
```

**Usage in templates:**
- `{{first_name}}` - User's first name (or "there" if not provided)
- `{{email}}` - User's email address
- `{{registration_link}}` - Link to complete registration

---

## 🎨 Template Creation Steps

### Step 1: Access Postmark Dashboard
1. Log in to [Postmark](https://postmarkapp.com)
2. Select your server
3. Go to **Templates** section
4. Click **Create Template**

### Step 2: Create Each Template
For each of the 4 templates below:

1. Click **"Create Template"**
2. Choose **"Create from scratch"** or **"Start with a layout"**
3. Set the **Template Alias** (IMPORTANT: must match exactly)
4. Set the **Subject Line**
5. Add the **HTML Body** (plain text or styled)
6. Add the **Text Body** (plain text version)
7. Test with sample data
8. **Save & Activate**

---

## 📧 Template #1: 15-Minute Reminder

### Configuration:
- **Template Alias:** `registration-incomplete-15min`
- **Template Name:** Registration Incomplete - 15 Minutes
- **Subject:** `Complete Your Oliva Registration - Quick Reminder`

### Plain Text Version:
```
Hi {{first_name}},

We noticed you started creating your Oliva account just a few minutes ago, but didn't complete the registration process.

It only takes 2 minutes to finish!

Click here to complete your registration:
{{registration_link}}

If you have any questions or need help, just reply to this email.

Best regards,
The Oliva Team

---
This email was sent to {{email}}
```

### HTML Version (Simple):
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Complete Your Registration</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  
  <h2 style="color: #2c3e50;">Hi {{first_name}},</h2>
  
  <p>We noticed you started creating your Oliva account just a few minutes ago, but didn't complete the registration process.</p>
  
  <p><strong>It only takes 2 minutes to finish!</strong></p>
  
  <div style="margin: 30px 0;">
    <a href="{{registration_link}}" 
       style="display: inline-block; padding: 12px 30px; background-color: #3498db; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
      Complete Your Registration
    </a>
  </div>
  
  <p>If you have any questions or need help, just reply to this email.</p>
  
  <p style="margin-top: 30px;">
    Best regards,<br>
    The Oliva Team
  </p>
  
  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
  
  <p style="font-size: 12px; color: #999;">
    This email was sent to {{email}}
  </p>
  
</body>
</html>
```

---

## 📧 Template #2: 1-Day Follow-Up

### Configuration:
- **Template Alias:** `registration-incomplete-1day`
- **Template Name:** Registration Incomplete - 1 Day
- **Subject:** `Your Oliva Account is Almost Ready`

### Plain Text Version:
```
Hi {{first_name}},

You're just one step away from accessing your Oliva account!

Yesterday, you started the registration process but didn't complete it. We'd love to help you get started.

With Oliva, you can:
✓ Access exclusive property listings
✓ Get personalized financing options
✓ Connect with trusted advisors
✓ Track your property journey

Complete your registration now:
{{registration_link}}

Need help? Reply to this email and we'll assist you right away.

Best regards,
The Oliva Team

---
This email was sent to {{email}}
```

### HTML Version (Simple):
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Your Oliva Account is Almost Ready</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  
  <h2 style="color: #2c3e50;">Hi {{first_name}},</h2>
  
  <p><strong>You're just one step away from accessing your Oliva account!</strong></p>
  
  <p>Yesterday, you started the registration process but didn't complete it. We'd love to help you get started.</p>
  
  <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
    <p style="margin: 0 0 10px 0;"><strong>With Oliva, you can:</strong></p>
    <ul style="margin: 0; padding-left: 20px;">
      <li>Access exclusive property listings</li>
      <li>Get personalized financing options</li>
      <li>Connect with trusted advisors</li>
      <li>Track your property journey</li>
    </ul>
  </div>
  
  <div style="margin: 30px 0; text-align: center;">
    <a href="{{registration_link}}" 
       style="display: inline-block; padding: 15px 40px; background-color: #27ae60; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">
      Complete Your Registration
    </a>
  </div>
  
  <p>Need help? Reply to this email and we'll assist you right away.</p>
  
  <p style="margin-top: 30px;">
    Best regards,<br>
    The Oliva Team
  </p>
  
  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
  
  <p style="font-size: 12px; color: #999;">
    This email was sent to {{email}}
  </p>
  
</body>
</html>
```

---

## 📧 Template #3: 3-Day Follow-Up

### Configuration:
- **Template Alias:** `registration-incomplete-3day`
- **Template Name:** Registration Incomplete - 3 Days
- **Subject:** `Don't Miss Out - Complete Your Oliva Profile`

### Plain Text Version:
```
Hi {{first_name}},

Your Oliva account is still waiting for you!

It's been 3 days since you started your registration. We wanted to reach out and see if there's anything we can help with.

Common questions:
• "Is it really free?" - Yes, registration is 100% free with no hidden costs
• "Is my data secure?" - Absolutely! We use bank-level encryption
• "Will I get spam?" - Never. We respect your privacy

Ready to continue? Click here:
{{registration_link}}

Have questions or concerns? Just reply to this email - we're here to help!

Best regards,
The Oliva Team

---
This email was sent to {{email}}
```

### HTML Version (Simple):
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Don't Miss Out</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  
  <h2 style="color: #2c3e50;">Hi {{first_name}},</h2>
  
  <p><strong>Your Oliva account is still waiting for you!</strong></p>
  
  <p>It's been 3 days since you started your registration. We wanted to reach out and see if there's anything we can help with.</p>
  
  <div style="background-color: #fff3cd; padding: 20px; border-left: 4px solid #ffc107; border-radius: 5px; margin: 20px 0;">
    <p style="margin: 0 0 15px 0;"><strong>Common questions:</strong></p>
    <p style="margin: 5px 0;">
      <strong>❓ "Is it really free?"</strong><br>
      Yes, registration is 100% free with no hidden costs
    </p>
    <p style="margin: 5px 0;">
      <strong>🔒 "Is my data secure?"</strong><br>
      Absolutely! We use bank-level encryption
    </p>
    <p style="margin: 5px 0;">
      <strong>📧 "Will I get spam?"</strong><br>
      Never. We respect your privacy
    </p>
  </div>
  
  <div style="margin: 30px 0; text-align: center;">
    <a href="{{registration_link}}" 
       style="display: inline-block; padding: 15px 40px; background-color: #e67e22; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">
      Complete Your Registration Now
    </a>
  </div>
  
  <p>Have questions or concerns? Just reply to this email - we're here to help!</p>
  
  <p style="margin-top: 30px;">
    Best regards,<br>
    The Oliva Team
  </p>
  
  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
  
  <p style="font-size: 12px; color: #999;">
    This email was sent to {{email}}
  </p>
  
</body>
</html>
```

---

## 📧 Template #4: 7-Day Final Reminder

### Configuration:
- **Template Alias:** `registration-incomplete-7day`
- **Template Name:** Registration Incomplete - 7 Days (Final)
- **Subject:** `Last Reminder: Finish Your Oliva Registration`

### Plain Text Version:
```
Hi {{first_name}},

This is our last reminder about your incomplete Oliva registration.

It's been a week since you started the process, and we don't want you to miss out on what Oliva has to offer.

⏰ Last chance to:
• Access exclusive property opportunities
• Get personalized financing recommendations
• Connect with verified advisors
• Join the Oliva community

Complete your registration now:
{{registration_link}}

If you're not interested, no worries - we won't bother you again. But if you need any help, we're just an email away.

Best regards,
The Oliva Team

---
This email was sent to {{email}}
```

### HTML Version (Simple):
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Last Reminder</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  
  <h2 style="color: #2c3e50;">Hi {{first_name}},</h2>
  
  <p>This is our <strong>last reminder</strong> about your incomplete Oliva registration.</p>
  
  <p>It's been a week since you started the process, and we don't want you to miss out on what Oliva has to offer.</p>
  
  <div style="background-color: #ffe5e5; padding: 20px; border-left: 4px solid #e74c3c; border-radius: 5px; margin: 20px 0;">
    <p style="margin: 0 0 15px 0;">⏰ <strong>Last chance to:</strong></p>
    <ul style="margin: 0; padding-left: 20px;">
      <li>Access exclusive property opportunities</li>
      <li>Get personalized financing recommendations</li>
      <li>Connect with verified advisors</li>
      <li>Join the Oliva community</li>
    </ul>
  </div>
  
  <div style="margin: 30px 0; text-align: center;">
    <a href="{{registration_link}}" 
       style="display: inline-block; padding: 15px 40px; background-color: #e74c3c; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">
      Complete Your Registration Now
    </a>
  </div>
  
  <p style="font-size: 14px; color: #666;">
    If you're not interested, no worries - we won't bother you again. But if you need any help, we're just an email away.
  </p>
  
  <p style="margin-top: 30px;">
    Best regards,<br>
    The Oliva Team
  </p>
  
  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
  
  <p style="font-size: 12px; color: #999;">
    This email was sent to {{email}}
  </p>
  
</body>
</html>
```

---

## ✅ Testing Templates

### Test Data:
Use this JSON to test your templates in Postmark:

```json
{
  "first_name": "John",
  "email": "john.doe@example.com",
  "registration_link": "https://joinoliva.com/complete-registration?token=test123"
}
```

### Checklist for Each Template:
- [ ] Template alias is correct (copy/paste from this guide)
- [ ] Subject line is set
- [ ] All variables (`{{first_name}}`, etc.) are used correctly
- [ ] HTML version looks good in preview
- [ ] Plain text version is included
- [ ] Links work correctly
- [ ] Template is **activated** (not draft)
- [ ] Tested with sample data

---

## 🔍 Verification

After creating all templates, verify in Postmark:

1. Go to **Templates** → **All Templates**
2. You should see 4 templates with these aliases:
   - ✅ `registration-incomplete-15min`
   - ✅ `registration-incomplete-1day`
   - ✅ `registration-incomplete-3day`
   - ✅ `registration-incomplete-7day`

3. Each template should be **Active** (green status)

---

## 🎨 Design Tips

### Color Scheme Suggestions:
- **15min:** Blue (#3498db) - Calm, informative
- **1day:** Green (#27ae60) - Positive, encouraging
- **3day:** Orange (#e67e22) - Attention-grabbing
- **7day:** Red (#e74c3c) - Urgent

### Best Practices:
- ✅ Keep subject lines under 50 characters
- ✅ Use clear, prominent CTA buttons
- ✅ Include plain text version for accessibility
- ✅ Test on mobile devices
- ✅ Keep the design simple and clean
- ✅ Make unsubscribe easy (optional footer)

### Advanced (Optional):
- Add your brand logo at the top
- Use custom fonts (web-safe)
- Add social media links in footer
- Include tracking pixels for analytics
- Add dynamic content based on user data

---

## 🚨 Important Notes

⚠️ **Template Aliases Must Match Exactly**
The aliases in this guide must match what's in your code. Don't change them!

⚠️ **Test Before Going Live**
Send test emails to yourself before deploying to production.

⚠️ **Spam Considerations**
- Include physical address in footer (required by law in many countries)
- Add unsubscribe link (best practice)
- Don't use spam trigger words in subject lines

---

## 📞 Need Help?

If you encounter issues:
1. Check Postmark documentation: https://postmarkapp.com/support
2. Verify template aliases match exactly
3. Test with sample data in Postmark dashboard
4. Check server logs for email sending errors

---

**Setup Time:** ~30 minutes for all 4 templates  
**Difficulty:** Easy  
**Status:** Ready to create

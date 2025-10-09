# 📧 Email Notification Setup Guide

## Overview

FixMate now sends professional email notifications to vendors when their application status changes (Approved, Rejected, On Hold, Under Review, or Needs Information).

## ✨ Features

- **Beautiful, Professional Email Templates** - Modern, responsive design that works on all email clients
- **Status-Specific Messaging** - Tailored content for each application status
- **Admin Notes & Feedback** - Include personalized messages from the admin team
- **Automatic Notifications** - Emails sent automatically when admin updates application status

---

## 🚀 Quick Setup

### Option 1: Gmail (Recommended for Quick Setup)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Create an App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name it "FixMate"
   - Copy the 16-character password

3. **Update your `.env` file**:
```env
# Email Configuration (Gmail)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
ADMIN_NAME=FixMate Admin Team

# Optional: Frontend URL for email links
FRONTEND_URL=http://localhost:3000
```

### Option 2: SendGrid (Recommended for Production)

1. **Create SendGrid Account**: https://signup.sendgrid.com/
2. **Generate API Key**:
   - Navigate to Settings > API Keys
   - Click "Create API Key"
   - Give it "Mail Send" permissions
   - Copy the API key (you'll only see it once!)

3. **Update your `.env` file**:
```env
# Email Configuration (SendGrid)
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxx
EMAIL_USER=noreply@yourdomain.com
ADMIN_NAME=FixMate Admin Team

# Optional: Frontend URL for email links
FRONTEND_URL=https://fixmate.com
```

### Option 3: Custom SMTP Server

```env
# Email Configuration (Custom SMTP)
EMAIL_SERVICE=custom
EMAIL_HOST=smtp.yourdomain.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=admin@yourdomain.com
EMAIL_PASS=your-password
ADMIN_NAME=FixMate Admin Team

# Optional: Frontend URL for email links
FRONTEND_URL=https://fixmate.com
```

---

## 📝 Complete .env Configuration

Here's a complete example of email-related environment variables:

```env
# ============================================
# EMAIL CONFIGURATION
# ============================================

# Email Service Provider (gmail, sendgrid, or custom)
EMAIL_SERVICE=gmail

# Gmail Configuration
EMAIL_USER=your-admin-email@gmail.com
EMAIL_PASS=your-app-password-here

# SendGrid Configuration (if using SendGrid)
# SENDGRID_API_KEY=SG.your-sendgrid-api-key

# Custom SMTP Configuration (if using custom SMTP)
# EMAIL_HOST=smtp.yourdomain.com
# EMAIL_PORT=587
# EMAIL_SECURE=false

# Email Display Name
ADMIN_NAME=FixMate Admin Team

# Application URLs (for email links)
FRONTEND_URL=http://localhost:3000

# Node Environment (development or production)
NODE_ENV=development
```

---

## 🧪 Testing Email Setup

### Method 1: Test from Admin Dashboard

1. Log in to Admin Dashboard
2. Go to System Health or Settings
3. Click "Test Email Configuration"
4. Enter a test email address
5. Check that email for the test message

### Method 2: Test by Updating Application Status

1. Log in to Admin Dashboard
2. Go to Vendor Applications
3. Select any pending application
4. Update its status (e.g., to "Under Review")
5. Add some test feedback/notes
6. Click "Update Status"
7. Check the backend console logs for email sending status

### Method 3: API Endpoint Test (Development)

```bash
# Test OTP email (Admin Login)
curl -X POST http://localhost:5000/api/admin/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@fixmate.com"}'

# The OTP will be logged to console if SMTP is configured
# Or check your email if SMTP is working
```

---

## 📊 Email Statuses & Templates

### 1. **Approved** ✅
- **Subject**: "Welcome to FixMate! Your application has been approved"
- **Color**: Green gradient
- **Includes**: Welcome message, next steps, vendor portal link
- **Call-to-Action**: "Access Vendor Portal"

### 2. **Rejected** ❌
- **Subject**: "Update on your FixMate application"
- **Color**: Red/Pink
- **Includes**: Polite rejection message, encouragement to reapply
- **Call-to-Action**: Contact support for feedback

### 3. **Needs Info / On Hold** ⏸
- **Subject**: "Additional information needed for your FixMate application"
- **Color**: Yellow/Amber
- **Includes**: Request for additional information, specific feedback
- **Call-to-Action**: Provide requested information

### 4. **Under Review** 🔍
- **Subject**: "Your FixMate application is under review"
- **Color**: Blue
- **Includes**: Review in progress message, estimated timeline
- **Call-to-Action**: Wait for next update (no action needed)

---

## 🐛 Troubleshooting

### Issue: "SMTP not configured" in logs

**Solution**: Make sure you have set `EMAIL_USER` and `EMAIL_PASS` in your `.env` file.

```bash
# Check if environment variables are loaded
cd backend
node -e "require('dotenv').config(); console.log('EMAIL_USER:', process.env.EMAIL_USER)"
```

### Issue: "Invalid credentials" error

**Gmail Users**: Make sure you're using an App Password, NOT your regular Gmail password.

1. Enable 2FA on your Google account
2. Generate App Password at: https://myaccount.google.com/apppasswords
3. Use that 16-character password in your `.env` file

### Issue: Emails go to spam folder

**Solutions**:
1. **For Development**: Add `noreply@fixmate.com` to your contacts
2. **For Production**: 
   - Use a verified domain with SendGrid
   - Set up SPF, DKIM, and DMARC records
   - Use a professional email address from your domain

### Issue: "Connection refused" or timeout

**Solutions**:
1. Check firewall settings
2. Verify SMTP port (usually 587 for TLS, 465 for SSL)
3. Check if your ISP blocks outgoing SMTP connections
4. Try using SendGrid instead of SMTP

### Issue: Email template not displaying correctly

**Solution**: The email template uses inline CSS and is compatible with all major email clients. If you see issues:
1. Check if your email client supports HTML emails
2. Try viewing in a different email client (Gmail, Outlook, etc.)
3. Check spam folder

---

## 📋 Email Content Customization

### Customize Email Sender Name

Update in `.env`:
```env
ADMIN_NAME=Your Company Name
```

### Customize Frontend URL

Update in `.env`:
```env
FRONTEND_URL=https://yourdomain.com
```

This URL is used for:
- Vendor Portal links in approval emails
- Logo and branding links
- Support contact information

### Customize Email Colors & Branding

Edit: `backend/services/emailService.js`

Look for the `generateVendorStatusEmailHTML()` method and modify:
- Header gradient colors
- Status badge colors
- Button colors
- Font styles

---

## 🔒 Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use App Passwords** for Gmail (not your main password)
3. **Rotate API keys** regularly (every 90 days)
4. **Use environment-specific keys** (different keys for dev/staging/prod)
5. **Monitor email sending logs** for suspicious activity
6. **Set up rate limiting** to prevent email spam

---

## 📈 Monitoring & Logs

### Check Email Sending Status

Look for these log messages in your backend console:

```
✅ Success:
📧 SENDING VENDOR STATUS EMAIL
✅ Status notification email sent successfully to vendor@example.com
   Message ID: <message-id>

⚠️ Warning (SMTP not configured):
⚠️ WARNING: SMTP not configured - email cannot be sent!
⚠️ Please configure EMAIL_USER and EMAIL_PASS in .env file

❌ Error:
❌ Failed to send status notification email: <error message>
   Stack: <error stack trace>
```

### Email Service Health Check

The email service status is available in the Admin Dashboard:
- Navigate to: System Health
- Check: Email Service Status
- View: SMTP configuration status, last email sent, etc.

---

## 🎨 Email Preview

The new email template includes:

✨ **Modern Design Features**:
- Gradient header with logo
- Responsive layout (mobile-friendly)
- Status-specific color schemes
- Professional typography
- Clear call-to-action buttons
- Contact information
- Support links

📱 **Mobile Responsive**:
- Adapts to screen size
- Touch-friendly buttons
- Readable on all devices

🔗 **Interactive Elements**:
- Clickable buttons
- Email links
- Portal access links

---

## 🆘 Support

If you're still having issues:

1. **Check Backend Logs**: Look for email-related errors in your backend console
2. **Test SMTP Connection**: Use an SMTP testing tool
3. **Verify Environment Variables**: Make sure all required vars are set
4. **Check Email Service Status**: Some providers have service outages

Need more help? Contact the FixMate development team or check the documentation at:
- GitHub Issues: [Your Repo URL]
- Documentation: [Your Docs URL]

---

## 📚 Additional Resources

- [Gmail App Passwords Guide](https://support.google.com/accounts/answer/185833)
- [SendGrid Documentation](https://docs.sendgrid.com/)
- [Nodemailer Documentation](https://nodemailer.com/)
- [Email Template Best Practices](https://www.campaignmonitor.com/resources/guides/email-design/)

---

**Last Updated**: October 2025  
**Version**: 2.0  
**Author**: FixMate Development Team


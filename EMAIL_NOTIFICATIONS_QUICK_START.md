# 📧 Email Notifications - Quick Start Guide

## 🎉 What's New?

FixMate now automatically sends **beautiful, professional email notifications** to vendors when you update their application status!

---

## ⚡ Quick Setup (5 Minutes)

### Step 1: Get Gmail App Password

1. Go to your Gmail account
2. Enable 2-Factor Authentication (if not already enabled)
3. Visit: https://myaccount.google.com/apppasswords
4. Select "Mail" → "Other (Custom name)" → Enter "FixMate"
5. **Copy the 16-character password** (example: `abcd efgh ijkl mnop`)

### Step 2: Update Backend .env File

Open `backend/.env` and add these lines:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
ADMIN_NAME=FixMate Admin Team
```

### Step 3: Restart Backend Server

```bash
cd backend
npm run dev
```

### Step 4: Test It!

1. Log in to Admin Dashboard
2. Go to "Vendor Applications"
3. Click on any application
4. Update status to "Approved", "Rejected", or "On Hold"
5. Add some feedback notes
6. Click "Update Status"
7. **Check your backend console** - you should see:

```
📧 SENDING VENDOR STATUS EMAIL
✅ Status notification email sent successfully to vendor@example.com
```

8. **Check the vendor's email inbox** for the beautiful notification!

---

## 📧 What Emails Look Like

### ✅ Approved Application
- **Beautiful green gradient header** with FixMate logo
- **Congratulations message** with celebration emoji
- **Welcome to the network** message
- **Next steps** for onboarding
- **Call-to-action button** to access vendor portal

### ❌ Rejected Application
- **Professional, empathetic message**
- **Polite explanation** of the decision
- **Encouragement to reapply** in the future
- **Contact information** for questions

### ⏸ On Hold / Needs Info
- **Clear indication** that action is required
- **Specific feedback** from admin (your notes)
- **Instructions** on how to provide information
- **Support contact** for assistance

### 🔍 Under Review
- **Status update** that review is in progress
- **Expected timeline** for completion
- **No action required** message

---

## 🎨 Email Features

✨ **Professional Design**
- Modern, responsive layout
- Beautiful gradient colors
- Status-specific color schemes
- Mobile-friendly design

📝 **Personalized Content**
- Admin notes and feedback included
- Company-specific information
- Application ID for reference
- Formatted date and time

🔗 **Interactive Elements**
- Call-to-action buttons
- Support email links
- Vendor portal access (for approved vendors)

---

## 🐛 Troubleshooting

### Problem: "SMTP not configured" in logs

**Solution**: You need to add email credentials to your `.env` file

```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Problem: "Invalid credentials" error

**Solution**: For Gmail, you MUST use an App Password, NOT your regular password

1. Enable 2FA on Google account
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use the 16-character password in `.env`

### Problem: Email works but vendor doesn't receive it

**Solution**: Check spam folder

- Ask vendor to check spam/junk folder
- Add `noreply@fixmate.com` to contacts
- For production, use a verified domain with SendGrid

### Problem: Email template looks broken

**Solution**: Email is HTML-based and works in all major clients

- Try opening in Gmail, Outlook, or Apple Mail
- Clear browser cache if viewing in web client
- Check if the email client supports HTML emails

---

## 📋 Testing Checklist

- [ ] Backend `.env` file has email credentials
- [ ] Backend server restarted after adding credentials
- [ ] Console shows "Email service initialized" on startup
- [ ] Console shows "Status notification email sent" when updating status
- [ ] Vendor receives email in inbox (check spam folder too)
- [ ] Email displays correctly with all formatting
- [ ] Admin notes and feedback appear in email
- [ ] Status badge shows correct status

---

## 🎯 When Are Emails Sent?

Emails are automatically sent when admin updates application status to:

1. **Approved** ✅ - Vendor receives congratulations and onboarding info
2. **Rejected** ❌ - Vendor receives polite rejection with encouragement
3. **On Hold** ⏸ - Vendor receives request for additional information
4. **Needs Info** ℹ️ - Vendor receives specific feedback and instructions
5. **Under Review** 🔍 - Vendor receives status update that review is in progress

**Note**: Emails are NOT sent when status is "Pending" (initial state)

---

## 🔒 Security Notes

- **Never commit `.env` file** to version control (already in .gitignore)
- **Use App Passwords** for Gmail (not main password)
- **Rotate credentials** every 90 days
- **Monitor logs** for suspicious activity

---

## 📞 Need Help?

If emails still don't work after following this guide:

1. **Check backend console logs** for specific error messages
2. **Verify environment variables** are loaded: 
   ```bash
   cd backend
   node -e "require('dotenv').config(); console.log('EMAIL_USER:', process.env.EMAIL_USER)"
   ```
3. **Test SMTP connection** with a different tool
4. **Consider using SendGrid** for production (more reliable than SMTP)

See the full **EMAIL_SETUP_GUIDE.md** for detailed configuration options and troubleshooting.

---

## 🎓 Pro Tips

💡 **For Development**: Gmail with App Password is the fastest setup

💡 **For Production**: Use SendGrid with a verified domain for best deliverability

💡 **Personalization**: Always add admin notes and feedback - vendors appreciate the personal touch

💡 **Testing**: Update a test application first to see how emails look before sending to real vendors

---

**✅ You're all set! Vendors will now receive beautiful email notifications when you update their applications.**

---

*Last Updated: October 2025*


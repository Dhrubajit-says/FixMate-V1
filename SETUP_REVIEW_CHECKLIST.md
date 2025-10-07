# Setup Review Checklist System

## 📋 What You Get

✅ **Section-by-Section Review**: Admin can check off 5 sections while reviewing
✅ **Progress Tracking**: Visual progress bar (0-100%)
✅ **Validation**: Cannot approve until 100% complete
✅ **Email Notifications**: Vendor receives email on approval/rejection
✅ **Supabase Primary**: All data stored in Supabase (local storage as fallback)

## 🚀 Quick Setup (2 Steps)

### Step 1: Apply Database Migration

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Copy and paste this SQL:

```sql
-- Add review checklist fields to vendor_applications table
ALTER TABLE vendor_applications 
ADD COLUMN IF NOT EXISTS review_checklist JSONB DEFAULT '{
  "business_information": {"checked": false, "checked_at": null},
  "contact_information": {"checked": false, "checked_at": null},
  "service_details": {"checked": false, "checked_at": null},
  "financial_information": {"checked": false, "checked_at": null},
  "documents_verification": {"checked": false, "checked_at": null}
}'::jsonb;

ALTER TABLE vendor_applications 
ADD COLUMN IF NOT EXISTS review_progress INTEGER DEFAULT 0 CHECK (review_progress >= 0 AND review_progress <= 100);

-- Update existing records
UPDATE vendor_applications 
SET review_checklist = '{
  "business_information": {"checked": false, "checked_at": null},
  "contact_information": {"checked": false, "checked_at": null},
  "service_details": {"checked": false, "checked_at": null},
  "financial_information": {"checked": false, "checked_at": null},
  "documents_verification": {"checked": false, "checked_at": null}
}'::jsonb,
review_progress = 0
WHERE review_checklist IS NULL;
```

3. Click **Run**

### Step 2: Restart Services

```bash
# Backend
cd backend
npm start

# Frontend (new terminal)
cd frontend
npm start
```

## ✨ How It Works

### For Admin:

1. **Open Application** → Go to Approvals tab, click "View Details"
2. **Review Each Section** → Check off sections as you review:
   - ☐ Business Information
   - ☐ Contact Information
   - ☐ Service Details
   - ☐ Financial Information
   - ☐ Documents Verification
3. **Watch Progress** → Progress bar fills up (0% → 20% → 40% → 60% → 80% → 100%)
4. **Approve When Complete** → "Approve" button works only at 100%
5. **Vendor Gets Email** → Automatic email notification sent!

### Validation Rules:

| Action | Required | What Happens |
|--------|----------|--------------|
| ✅ **Approve** | 100% (all 5 sections) | Email sent, status updated |
| ❌ **Reject** | No requirement | Email sent, status updated |
| ⏸️ **On Hold** | No requirement | Email sent, status updated |

### Email Notifications:

The system uses the **existing emailService** that's already configured:
- **Approval**: "Welcome to FixMate!" email
- **Rejection**: Professional rejection email
- **On Hold**: Request for more information email

## 🎨 UI Preview

```
┌─────────────────────────────────────────┐
│  Admin Review Checklist           80%  │
│  ██████████████████░░░░░               │
│                                         │
│  ☑ Business Information      ✓ Verified│
│  ☑ Contact Information       ✓ Verified│
│  ☑ Service Details           ✓ Verified│
│  ☑ Financial Information     ✓ Verified│
│  ☐ Documents Verification              │
│                                         │
│  ℹ Complete all sections (1 remaining) │
└─────────────────────────────────────────┘
```

## 🔧 API Endpoints

### Update Checklist Section
```
PATCH /api/vendor-applications/admin/applications/:id/checklist/:section
Body: { "checked": true }
```

### Update Status (with validation)
```
PATCH /api/vendor-applications/admin/applications/:id/status
Body: { "status": "approved", "adminNotes": "", "adminFeedback": "" }

Response if incomplete:
{
  "success": false,
  "message": "Cannot approve: All review sections must be completed",
  "currentProgress": 80,
  "requiredProgress": 100,
  "checklistRequired": true
}
```

## 📧 Email Configuration

Already configured in your `.env`:
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

Emails will be sent automatically when status changes!

## 🧪 Test It

1. Submit a test vendor application
2. Go to Admin Dashboard → Approvals
3. Click "View Details" on the application
4. See the review checklist appear!
5. Check off sections one by one
6. Try to approve at 80% → See validation error
7. Complete all 5 sections → Approve button works!
8. Check vendor's email → Notification received! 📧

## 🐛 Troubleshooting

**Checklist not showing?**
- Make sure application status is "pending"
- Check if migration was applied in Supabase
- Refresh the page

**Can't approve even at 100%?**
- Check browser console for errors
- Verify backend is running
- Check Supabase connection

**Emails not sending?**
- Check `.env` file configuration
- In development, emails may be logged to console
- Verify SMTP settings

## 🎉 That's It!

You now have a complete review system with:
- ✅ Visual progress tracking
- ✅ Section-by-section checkmarks  
- ✅ Validation before approval
- ✅ Automatic email notifications
- ✅ Supabase data persistence

**Time to setup**: ~5 minutes  
**Complexity**: Simple & clean  
**Production ready**: Yes! ✨

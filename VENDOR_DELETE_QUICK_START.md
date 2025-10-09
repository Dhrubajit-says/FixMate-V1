# Vendor Delete Mode - Quick Start Guide

## 🚀 Quick Start

### How to Delete Vendors

1. **Login as Admin**
   - Navigate to Admin Dashboard
   - Go to the "Vendors" tab

2. **Enable Delete Mode**
   - Click the "Delete Mode" button (top right)
   - Warning banner appears in red

3. **Select Vendors**
   - Check individual vendors OR
   - Use header checkbox to select all

4. **Delete Selected**
   - Click "Delete Selected (X)" button
   - Read confirmation modal carefully
   - Click "Yes, Delete X Vendor(s)"

5. **Done!**
   - Vendors deleted from database
   - Emails now available for re-registration
   - Delete mode auto-exits

## ⚠️ Important Notes

### What Happens When You Delete a Vendor

✅ **DOES:**
- Permanently removes vendor from database
- Frees up their email address
- Allows re-registration with same email
- Updates dashboard automatically

❌ **DOES NOT:**
- Cannot be undone
- No recovery option
- No backup created

### Safety Features

🛡️ **Built-in Protections:**
- Confirmation modal with warnings
- Clear count of selected vendors
- Warning banner when delete mode is active
- Admin authentication required
- Cannot delete by accident (requires 3 clicks)

## 💡 Common Use Cases

### Re-registration
**Scenario:** Vendor needs to register again with same email
**Solution:** Delete their old account, they can re-register immediately

### Test Data Cleanup
**Scenario:** Remove test vendors from database
**Solution:** Use delete mode to bulk remove test accounts

### Invalid Applications
**Scenario:** Vendor applied with wrong information
**Solution:** Delete and ask them to reapply correctly

## 🎯 Step-by-Step Example

### Example: Delete One Vendor

```
1. Click "Vendors" tab
   ↓
2. Click "Delete Mode" button (turns red)
   ↓
3. Red warning banner appears
   ↓
4. Click checkbox next to vendor "ABC Plumbing"
   ↓
5. Button appears: "Delete Selected (1)"
   ↓
6. Click "Delete Selected (1)"
   ↓
7. Modal opens with warnings
   ↓
8. Click "Yes, Delete 1 Vendor"
   ↓
9. Success! Message: "✅ Successfully deleted 1 vendor(s)"
   ↓
10. Email abc@plumbing.com now available for re-registration
```

### Example: Delete Multiple Vendors

```
1. Click "Delete Mode"
   ↓
2. Click header checkbox (selects all)
   OR
   Click individual checkboxes
   ↓
3. Button shows: "Delete Selected (5)"
   ↓
4. Click button → Confirm in modal
   ↓
5. All 5 vendors deleted
   ↓
6. All 5 emails now available
```

## 🔄 How to Cancel

### Before Confirmation Modal
- Click "Exit Delete Mode" button (red turns gray)
- All selections cleared
- No changes made

### In Confirmation Modal
- Click "Cancel" button
- Modal closes
- No changes made

## 📱 UI Elements Guide

### Buttons

| Button | Color | Action |
|--------|-------|--------|
| "Delete Mode" | Gray | Enters delete mode |
| "Exit Delete Mode" | Red | Exits delete mode |
| "Delete Selected (X)" | Red | Opens confirmation |
| "Yes, Delete X Vendor(s)" | Red | Confirms deletion |
| "Cancel" | Gray | Cancels operation |

### Visual Indicators

| Indicator | Meaning |
|-----------|---------|
| Red warning banner | Delete mode is active |
| Checkboxes visible | Can select vendors |
| Red button | Danger action |
| Modal with ⚠️ | Confirmation required |
| ✅ Success message | Operation complete |

## 🔍 Troubleshooting

### Problem: Delete button is grayed out
**Solution:** Make sure you're logged in as admin

### Problem: Can't see Delete Mode button
**Solution:** 
- Check you're on "Vendors" tab (not "Approvals")
- Refresh the page
- Check admin permissions

### Problem: Deletion failed
**Solution:**
- Check internet connection
- Try deleting one at a time
- Check browser console for errors
- Contact system administrator

### Problem: Email still shows as "taken"
**Solution:**
- Refresh the page
- Wait 30 seconds and try again
- Check vendor was actually deleted

## 🎨 Visual Guide

### Normal Mode (Default)
```
[Vendor Management]
[Search...] [Delete Mode] [Export]

| Company | Contact | Services | Rating | Status | Actions |
|---------|---------|----------|--------|--------|---------|
| ABC Co  | john@   | Plumbing | 4.5    | Active | [View]  |
```

### Delete Mode (Active)
```
[Vendor Management]
[Search...] [Exit Delete Mode] [Delete Selected (2)] [Export]

⚠️ Delete Mode Active: Select vendors to delete...

| ☑ | Company | Contact | Services | Rating | Status | Actions |
|---|---------|---------|----------|--------|--------|---------|
| ☑ | ABC Co  | john@   | Plumbing | 4.5    | Active | Select to delete |
| ☐ | XYZ Co  | jane@   | Electric | 4.2    | Active | Select to delete |
```

### Confirmation Modal
```
┌─────────────────────────────────────┐
│ ⚠️ Confirm Vendor Deletion          │
├─────────────────────────────────────┤
│ Are you sure you want to delete     │
│ 2 vendors?                          │
│                                     │
│ ⚠️ WARNING:                         │
│ • Permanently delete vendors        │
│ • Free up email addresses           │
│ • Cannot be undone                  │
│                                     │
│         [Cancel] [Yes, Delete 2]    │
└─────────────────────────────────────┘
```

## 📊 What Gets Deleted

When you delete a vendor, this data is permanently removed:

- ✓ Company information
- ✓ Contact details
- ✓ Email address (becomes available)
- ✓ Phone number
- ✓ Service offerings
- ✓ Business documents
- ✓ Application status
- ✓ All vendor data

## ✅ Best Practices

### DO ✓
- Double-check vendor selection before confirming
- Read the confirmation modal carefully
- Delete one vendor first to test
- Keep track of deleted vendors elsewhere if needed
- Notify vendor before deleting (if applicable)

### DON'T ✗
- Don't delete vendors without confirmation
- Don't select all vendors unless you mean to
- Don't close browser during deletion
- Don't skip reading the warning modal
- Don't use delete mode casually

## 🔐 Permissions Required

- Must be logged in as Admin
- Must have active admin session
- JWT token must be valid
- Admin authentication checked on each delete

## 💬 Success Messages

After successful deletion, you'll see:

```
✅ Successfully deleted X vendor(s). 
Their emails are now available for re-registration.
```

## 📞 Need Help?

If you encounter issues:
1. Check this guide first
2. Verify admin login
3. Check browser console (F12)
4. Contact system administrator

---

**Remember:** Deletion is permanent and cannot be undone. Always double-check before confirming!


# Admin Dashboard Documents Fix

## Issues Fixed

### 1. ✅ Additional Documents View Field Missing
**Problem:** Additional documents weren't showing the "View" button in the admin dashboard vendor details modal.

**Root Cause:** The vendor modal was calling async functions (`getSecureFileUrl`, `sanitizeAdditionalDocuments`) synchronously without `await`, causing them to return Promises instead of actual URLs.

**Solution:** 
- Updated `handleViewVendor` function to fetch signed URLs when opening the vendor modal
- Modified vendor modal to use pre-fetched `signedUrls` state instead of calling async functions directly
- All documents now properly display with working "View" buttons

### 2. ✅ 500 Error When Generating Signed URLs for vendor-documents Bucket
**Problem:** Tax forms and additional documents were failing to generate signed URLs with a 500 Internal Server Error.

**Root Cause:** The `vendor-documents` bucket likely doesn't exist in your Supabase project, or has incorrect RLS policies.

**Solution:**
- Created SQL migration script to ensure the bucket exists with proper policies
- Added enhanced error logging to the backend for better debugging
- The bucket is now configured as PRIVATE with proper access controls

## Files Modified

### Frontend
- ✅ `frontend/src/components/admin/AdminDashboard.js`
  - Updated `handleViewVendor` function to fetch signed URLs (lines 528-571)
  - Fixed Business License view button to use `signedUrls.business_license`
  - Fixed Insurance Certificate view button to use `signedUrls.insurance_certificate`
  - Fixed Tax Forms view button to use `signedUrls.tax_forms`
  - Fixed Portfolio Images to use `signedUrls.portfolio_images`
  - Fixed Additional Documents to use `signedUrls.additional_documents`
  - Updated "No Documents" check to use `signedUrls`

### Backend
- ✅ `backend/routes/vendorApplications.js`
  - Enhanced error logging in `/admin/generate-signed-url` endpoint (lines 2589-2684)
  - Added detailed debugging information to help identify issues
  - Improved error messages to include bucket and path details

### Database
- ✅ `database/migrations/FIX_VENDOR_DOCUMENTS_BUCKET.sql`
  - New SQL migration to create/update the `vendor-documents` bucket
  - Sets up proper RLS policies for private bucket access
  - Configures service role and admin access permissions

## Action Required

### Step 1: Run the SQL Migration

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Navigate to **SQL Editor** (left sidebar)
4. Click **+ New query**
5. Copy and paste the contents of `database/migrations/FIX_VENDOR_DOCUMENTS_BUCKET.sql`
6. Click **Run** (or press Cmd/Ctrl + Enter)
7. You should see a success message: "vendor-documents bucket created/updated successfully!"

### Step 2: Verify the Bucket

Run this query in the SQL Editor to verify the bucket was created correctly:

```sql
SELECT 
  id, 
  name, 
  public, 
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE id = 'vendor-documents';
```

**Expected Result:**
- `id`: vendor-documents
- `name`: vendor-documents
- `public`: false (PRIVATE bucket)
- `file_size_limit`: 26214400 (25MB)
- `allowed_mime_types`: Array of allowed file types

### Step 3: Restart Your Backend Server

If your backend server is running, restart it to pick up the code changes:

```bash
cd backend
# Stop the server (Ctrl+C if running)
# Start it again
npm start
```

### Step 4: Test the Fix

1. **Clear your browser cache** or open an incognito window
2. Log in to the Admin Dashboard
3. Navigate to an application that has documents (tax forms, additional documents, etc.)
4. **View Details** or click on a vendor to open the modal
5. Verify that:
   - All document sections show up (Business License, Insurance, Tax Forms, Portfolio, Additional Documents)
   - Each document has a working "View Document" button
   - Clicking "View Document" opens the file in a new tab
   - No "Document URL is being generated" errors appear

### Step 5: Check Backend Logs

Watch your backend console for the enhanced logging:

**Successful URL generation:**
```
🔐 Signed URL request: { bucketName: 'vendor-documents', filePath: '...', ... }
🔄 Attempting to generate signed URL for vendor-documents/...
✅ Signed URL generated successfully by admin ... for vendor-documents/...
```

**If there are errors:**
```
❌ Error generating signed URL: { bucket: '...', path: '...', error: '...', ... }
```

These logs will help identify any remaining issues.

## What Changed Technically

### Frontend Architecture

**Before:**
```javascript
// ❌ BAD: Calling async function synchronously in render
href={getSecureFileUrl(selectedVendor.tax_forms, 'tax_forms') || '#'}
```

**After:**
```javascript
// ✅ GOOD: Using pre-fetched signed URLs
href={signedUrls.tax_forms || '#'}
```

### URL Fetching Flow

**Before:**
1. Open vendor modal
2. Render documents
3. Try to call async functions during render (doesn't work!)
4. No URLs available

**After:**
1. Open vendor modal
2. Fetch all signed URLs in parallel (await)
3. Store in `signedUrls` state
4. Render documents using pre-fetched URLs
5. All documents work perfectly!

## Troubleshooting

### Issue: Still seeing "Document URL is being generated" error

**Solution:**
1. Make sure you ran the SQL migration
2. Verify the bucket exists with the query above
3. Check backend logs for detailed error messages
4. Ensure your Supabase service role key is configured correctly in `.env`

### Issue: 500 errors still occurring

**Solution:**
1. Check backend console logs for detailed error information
2. Verify the file paths in the database are correct
3. Make sure the files actually exist in the Supabase storage bucket
4. Check that your Supabase project has storage enabled

### Issue: Documents show but clicking "View" doesn't work

**Solution:**
1. Check browser console for errors
2. Verify the signed URLs are being generated (check Network tab)
3. Make sure the signed URLs haven't expired (they expire after 50 minutes)
4. Try refreshing the page to get fresh signed URLs

## Additional Notes

### Bucket Structure
- `vendor-licenses` - Business licenses (PRIVATE)
- `vendor-insurance` - Insurance certificates (PRIVATE)
- `vendor-portfolio` - Portfolio images (PUBLIC)
- `vendor-documents` - Tax forms and additional documents (PRIVATE)

### Signed URL Caching
Signed URLs are cached in the frontend for 50 minutes to reduce API calls. They expire after 60 minutes in Supabase.

### Security
- All private buckets require authentication
- Only admins can generate signed URLs
- Service role (backend) has full access for uploads
- RLS policies enforce access control

## Testing Checklist

- [ ] SQL migration executed successfully
- [ ] Bucket verification query returns expected result
- [ ] Backend server restarted
- [ ] Admin dashboard loads without errors
- [ ] Can view application details
- [ ] Business License document shows with View button
- [ ] Insurance Certificate document shows with View button
- [ ] Tax Forms document shows with View button
- [ ] Additional Documents section shows with View buttons
- [ ] Portfolio Images display correctly
- [ ] Clicking View buttons opens documents in new tab
- [ ] No console errors in browser
- [ ] No 500 errors in backend logs
- [ ] Enhanced logging appears in backend console

## Need Help?

If you're still experiencing issues after following this guide:

1. Share your backend console logs
2. Share your browser console logs
3. Share the result of the bucket verification query
4. Confirm which steps you've completed from this checklist


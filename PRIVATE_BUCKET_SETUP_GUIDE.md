# Private Bucket Setup Guide for Secure Document Access

## 🔐 Overview

This guide will help you set up private buckets with signed URL authentication for secure document access. Your sensitive vendor documents will be protected with Row Level Security (RLS) and only accessible via authenticated signed URLs.

## ✅ What Has Been Fixed

Your issue was that after making buckets private, you were still trying to access files via `/public/` URLs which don't work for private buckets. The solution implements:

1. **Backend API endpoints** to generate signed URLs with authentication
2. **Frontend utility updates** to request signed URLs instead of using direct public URLs
3. **Supabase storage policies** with RLS for secure access control
4. **Signed URL caching** to reduce API calls and improve performance

## 📋 Implementation Steps

### Step 1: Apply Supabase Storage Policies

1. Open your Supabase Dashboard
2. Go to **SQL Editor**
3. Click **New Query**
4. Copy and paste the contents of `database/migrations/PRIVATE_BUCKET_POLICIES.sql`
5. Click **Run** to execute the migration
6. Verify the buckets are now private:

```sql
SELECT id, public FROM storage.buckets WHERE id LIKE 'vendor%';
```

Expected output:
```
vendor-licenses              | false
vendor-insurance             | false
vendor-documents             | false
vendor-tax-forms             | false
vendor-additional-documents  | false
vendor-portfolio             | true  (remains public for non-sensitive images)
```

### Step 2: Verify Environment Variables

Make sure your backend has the Supabase Service Role key (not the anon key):

**Backend `.env` file:**
```bash
SUPABASE_URL=https://nkgbolrmuifaabdvejdo.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here  # Important: Use service role key!
JWT_SECRET=your-jwt-secret
```

**Frontend `.env` file:**
```bash
REACT_APP_SUPABASE_URL=https://nkgbolrmuifaabdvejdo.supabase.co
REACT_APP_API_BASE_URL=http://localhost:5001  # Or your production backend URL
```

⚠️ **Important:** The backend MUST use the **service role key** to generate signed URLs. The anon key won't work for private buckets.

### Step 3: Restart Your Services

```bash
# Backend
cd backend
npm install
npm start

# Frontend (in a new terminal)
cd frontend  
npm install
npm start
```

### Step 4: Test Document Access

1. Log in as admin at `http://localhost:3000/admin/login`
2. Navigate to Admin Dashboard
3. Click on any vendor application to view details
4. Try viewing documents:
   - Business License
   - Insurance Certificate
   - Tax Forms
   - Additional Documents

**Expected behavior:**
- Documents should load without 404 errors
- URLs should contain `/sign/` with a token parameter (signed URLs)
- Documents should be accessible for 1 hour (default expiry)
- Console should show: `🔐 Generated signed URL for private bucket`

## 🔍 How It Works

### Before (Public Buckets - INSECURE)
```
Frontend → Direct URL → Supabase Storage → Document
                ❌ Anyone with URL can access!
```

### After (Private Buckets with Signed URLs - SECURE)
```
Frontend → Backend API → Supabase (Service Role) → Signed URL
         ↓
       Uses signed URL → Supabase Storage → Document
                        ✅ Only authorized users with valid signed URLs!
```

## 🔐 Security Features

### 1. Private Buckets
- All sensitive document buckets are set to `public = false`
- Direct access via `/public/` URLs is blocked
- Only accessible via signed URLs or with proper authentication

### 2. Row Level Security (RLS)
- Policies enforce access control at the database level
- Only authenticated admins can request signed URLs
- Service role key required for file operations

### 3. Signed URLs
- Temporary URLs that expire after 1 hour
- Contain authentication tokens
- Cannot be reused after expiration
- Logged for audit purposes

### 4. Authentication Required
- Frontend must be logged in as admin
- JWT token validated on backend
- Admin credentials stored securely

## 🧪 Testing Checklist

- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Admin login works
- [ ] Dashboard loads vendor applications
- [ ] Clicking "View Details" on application works
- [ ] Business License document opens (no 404)
- [ ] Insurance Certificate document opens (no 404)
- [ ] Tax Forms document opens (if present)
- [ ] Console shows: `🔐 Fetching signed URLs for application documents...`
- [ ] Console shows: `✅ Signed URLs fetched successfully`
- [ ] URLs in browser contain `/sign/` with token
- [ ] Documents remain accessible for ~1 hour

## 🐛 Troubleshooting

### Issue: "Bucket not found" Error

**Cause:** Buckets are private but backend is using anon key instead of service role key.

**Solution:**
1. Verify `SUPABASE_SERVICE_ROLE_KEY` in backend `.env`
2. Restart backend server
3. Check backend logs for connection confirmation

### Issue: "Failed to generate signed URL"

**Cause:** RLS policies not applied or incorrect.

**Solution:**
1. Re-run `PRIVATE_BUCKET_POLICIES.sql` in Supabase SQL Editor
2. Verify policies exist:
```sql
SELECT policyname FROM pg_policies 
WHERE tablename = 'objects' 
AND schemaname = 'storage';
```

### Issue: "No auth token available for signed URL generation"

**Cause:** Admin not logged in or token expired.

**Solution:**
1. Log out and log back in as admin
2. Check browser localStorage for `adminToken`
3. Verify JWT_SECRET matches between backend and token

### Issue: Documents load but show 404 after 1 hour

**Cause:** Signed URLs have expired (normal behavior).

**Solution:**
- This is expected! Signed URLs expire for security
- Refresh the page to generate new signed URLs
- Consider increasing expiry time in backend if needed:
```javascript
// In backend/routes/vendorApplications.js
expiresIn: 3600 // Change to 7200 for 2 hours
```

### Issue: "CORS error" when requesting signed URLs

**Cause:** Backend CORS not configured for frontend domain.

**Solution:**
Add CORS configuration to backend `server.js`:
```javascript
const cors = require('cors');
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
```

## 📊 Monitoring and Auditing

### Backend Logs
Monitor backend console for signed URL generation:
```
🔐 Signed URL generated by admin abc-123 for vendor-licenses/document.pdf
```

### Supabase Dashboard
1. Go to **Storage** → **Policies**
2. Verify all vendor buckets have proper policies
3. Check **Logs** for access patterns

### Security Best Practices
- Rotate service role key periodically
- Monitor failed access attempts
- Set reasonable signed URL expiry times (1-2 hours)
- Never expose service role key in frontend code
- Use HTTPS in production

## 🚀 Production Deployment

### Environment Variables (Production)

**Backend:**
```bash
SUPABASE_URL=https://nkgbolrmuifaabdvejdo.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-production-service-role-key
JWT_SECRET=your-strong-jwt-secret
NODE_ENV=production
```

**Frontend:**
```bash
REACT_APP_SUPABASE_URL=https://nkgbolrmuifaabdvejdo.supabase.co
REACT_APP_API_BASE_URL=https://your-backend-domain.com
NODE_ENV=production
```

### SSL/HTTPS Required
- Signed URLs and authentication tokens must be transmitted over HTTPS
- Configure SSL certificates for both frontend and backend
- Use environment-specific API URLs

## 📝 API Reference

### Generate Signed URL (Single Document)

**Endpoint:** `POST /api/vendor-applications/admin/generate-signed-url`

**Headers:**
```json
{
  "Authorization": "Bearer <admin-jwt-token>",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "bucketName": "vendor-licenses",
  "filePath": "business_license/1760007926696_document.pdf",
  "expiresIn": 3600
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "signedUrl": "https://...supabase.co/storage/v1/object/sign/vendor-licenses/...",
    "expiresIn": 3600,
    "expiresAt": "2025-10-09T15:30:00.000Z"
  }
}
```

### Batch Generate Signed URLs

**Endpoint:** `POST /api/vendor-applications/admin/generate-signed-urls-batch`

**Request Body:**
```json
{
  "documents": [
    {
      "bucketName": "vendor-licenses",
      "filePath": "business_license/doc1.pdf",
      "documentType": "business_license"
    },
    {
      "bucketName": "vendor-insurance",
      "filePath": "insurance_certificate/doc2.pdf",
      "documentType": "insurance_certificate"
    }
  ],
  "expiresIn": 3600
}
```

## ✅ Success Indicators

You'll know everything is working correctly when:

1. ✅ No "Bucket not found" errors in browser console
2. ✅ Document URLs contain `/sign/` with authentication token
3. ✅ Documents open immediately without errors
4. ✅ Backend logs show signed URL generation
5. ✅ New uploads continue to work
6. ✅ Sensitive documents are inaccessible without authentication

## 🎯 Next Steps

After successful setup:

1. **Test thoroughly** with different document types
2. **Monitor performance** and signed URL cache hit rates
3. **Review security logs** periodically
4. **Document your workflow** for team members
5. **Plan for production deployment** with proper SSL/HTTPS

## 📞 Support

If you encounter issues not covered in this guide:

1. Check backend and frontend console logs
2. Verify Supabase dashboard for policy errors
3. Test API endpoints directly using Postman/curl
4. Review network tab in browser DevTools for failed requests

---

**Last Updated:** October 9, 2025  
**Version:** 1.0  
**Status:** Production Ready ✅


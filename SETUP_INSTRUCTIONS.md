# 🚀 Setup Instructions - Private Buckets with Signed URLs

## ⚠️ You Got a Permission Error - Here's the Fix

The error you saw:
```
ERROR: 42501: must be owner of table objects
```

This happens because the original SQL tried to modify Supabase system tables directly. The solution below uses the **Supabase UI** instead for those operations.

---

## 📋 Complete Setup Guide (Follow in Order)

### Step 1: Set Buckets to Private (Supabase UI)

**Why:** You can't do this via SQL due to permissions, so we use the UI.

1. Open **Supabase Dashboard** → **Storage**
2. For each bucket below, click **⋮** (three dots) → **Edit bucket**:
   - `vendor-licenses`
   - `vendor-insurance`
   - `vendor-documents`
   - `vendor-tax-forms`
   - `vendor-additional-documents`

3. **UNCHECK** "Public bucket" checkbox
4. Click **Save**

**Note:** Keep `vendor-portfolio` as **public** (non-sensitive images)

---

### Step 2: Create RLS Policies (SQL Editor)

1. Go to **SQL Editor** in Supabase Dashboard
2. Click **New Query**
3. Open the file: `database/migrations/PRIVATE_BUCKET_POLICIES_SIMPLIFIED.sql`
4. Copy ALL the contents
5. Paste into SQL Editor
6. Click **RUN**

**Success message:**
```
✅ Storage policies created successfully!
```

---

### Step 3: Configure Backend Environment Variables

Create a file called `.env` in your `backend` folder:

```bash
# backend/.env

# Supabase Configuration
SUPABASE_URL=https://nkgbolrmuifaabdvejdo.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here  # IMPORTANT!
JWT_SECRET=your-jwt-secret-here

# Server Configuration
PORT=5001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

#### 🔑 How to Get Your Service Role Key:

1. Go to Supabase Dashboard → **Settings** → **API**
2. Scroll to **Project API keys**
3. Find "**service_role**" (NOT "anon"!)
4. Click **Reveal** and copy the key
5. It should start with `eyJhbGc...` and be quite long
6. Paste it as the value for `SUPABASE_SERVICE_ROLE_KEY`

**⚠️ CRITICAL:** You MUST use the **service_role** key (not the anon key) for generating signed URLs!

---

### Step 4: Configure Frontend Environment Variables

Create a file called `.env` in your `frontend` folder:

```bash
# frontend/.env

REACT_APP_SUPABASE_URL=https://nkgbolrmuifaabdvejdo.supabase.co
REACT_APP_API_BASE_URL=http://localhost:5001
```

---

### Step 5: Install Dependencies (if needed)

```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

---

### Step 6: Start Your Services

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Expected output:**
```
✅ Supabase client initialized successfully
🚀 Server running on port 5001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

**Expected output:**
```
webpack compiled successfully
Local: http://localhost:3000
```

---

### Step 7: Test Document Access

1. Open browser: `http://localhost:3000`
2. Navigate to: **Admin Login** (`/admin/login`)
3. Login with your admin credentials
4. Go to **Admin Dashboard**
5. Click on any vendor application
6. Try viewing documents:
   - ✅ Business License
   - ✅ Insurance Certificate
   - ✅ Tax Forms
   - ✅ Additional Documents

**Expected Result:** Documents open without 404 errors!

**Console Messages (F12 → Console):**
```
🔐 Fetching signed URLs for application documents...
🔐 Generating signed URL for private bucket: vendor-licenses
✅ Signed URLs fetched successfully
```

---

## ✅ Verification Checklist

Run this in Supabase SQL Editor to verify everything:

```sql
-- 1. Check bucket privacy (all should be false except portfolio)
SELECT 
  id as bucket_name,
  public,
  created_at
FROM storage.buckets
WHERE id LIKE 'vendor%'
ORDER BY id;

-- Expected:
-- vendor-licenses: false
-- vendor-insurance: false
-- vendor-documents: false
-- vendor-tax-forms: false
-- vendor-additional-documents: false
-- vendor-portfolio: true (stays public)

-- 2. Check RLS policies (should have 24 total)
SELECT 
  policyname,
  cmd as operation
FROM pg_policies
WHERE tablename = 'objects'
AND schemaname = 'storage'
AND policyname LIKE '%vendor%'
ORDER BY policyname;

-- Expected: 24 policies (4 operations × 6 buckets)
```

---

## 🎯 How It Works Now

### Old Way (Public Buckets - INSECURE):
```
Anyone → Direct URL → Document ❌
```

### New Way (Private Buckets - SECURE):
```
Admin → Login → Backend API → Supabase (service role)
  ↓                              ↓
  Verify JWT                Generate Signed URL
  ↓                              ↓
  Frontend ← Signed URL (expires in 1 hour)
  ↓
  Document Access ✅
```

**Benefits:**
- ✅ Sensitive documents protected
- ✅ Authentication required
- ✅ Signed URLs expire automatically
- ✅ All access logged
- ✅ RLS policies enforce security

---

## 🐛 Common Issues & Solutions

### Issue 1: "Bucket not found" Error

**Cause:** Backend is using anon key instead of service role key

**Solution:**
1. Check `backend/.env` → `SUPABASE_SERVICE_ROLE_KEY`
2. Go to Supabase Dashboard → Settings → API
3. Copy the **service_role** key (starts with `eyJhbGc...`)
4. Update `.env` file
5. **Restart backend**

---

### Issue 2: "Failed to generate signed URL"

**Cause:** RLS policies not created

**Solution:**
1. Re-run `PRIVATE_BUCKET_POLICIES_SIMPLIFIED.sql` in SQL Editor
2. Verify with:
   ```sql
   SELECT count(*) FROM pg_policies 
   WHERE tablename = 'objects' 
   AND policyname LIKE '%vendor%';
   ```
3. Should return: 24

---

### Issue 3: Files Upload but Can't Be Viewed

**Cause:** Buckets still set to public

**Solution:**
1. Go to Supabase Dashboard → Storage
2. For each vendor bucket, click ⋮ → Edit bucket
3. **UNCHECK** "Public bucket"
4. Save
5. Refresh frontend page

---

### Issue 4: Console Shows "No auth token available"

**Cause:** Admin not logged in or token expired

**Solution:**
1. Log out from admin dashboard
2. Log back in
3. Try viewing documents again

---

### Issue 5: Documents Work But Stop After 1 Hour

**Cause:** Signed URLs expired (this is normal!)

**Solution:**
- This is expected behavior for security
- Simply refresh the page to generate new signed URLs
- Or increase expiry time in backend if needed:
  ```javascript
  // backend/routes/vendorApplications.js
  expiresIn: 7200  // 2 hours instead of 1
  ```

---

## 📊 Understanding Signed URLs

### What is a Signed URL?

A signed URL is a temporary, authenticated URL that:
- Contains a cryptographic signature
- Expires after a set time (default: 1 hour)
- Cannot be guessed or forged
- Logs all access attempts

### URL Format Comparison

**Public URL (OLD - Insecure):**
```
https://nkgbolrmuifaabdvejdo.supabase.co/storage/v1/object/public/vendor-licenses/doc.pdf
```
❌ Anyone with this URL can access the document forever

**Signed URL (NEW - Secure):**
```
https://nkgbolrmuifaabdvejdo.supabase.co/storage/v1/object/sign/vendor-licenses/doc.pdf?token=eyJhbGc...&exp=1728492600
```
✅ Only valid for 1 hour, requires proper authentication

---

## 🔒 Security Best Practices

1. **Never Expose Service Role Key**
   - Keep it in `.env` file only
   - Never commit to git
   - Never send to frontend

2. **Use HTTPS in Production**
   - Signed URLs should only be transmitted over HTTPS
   - Configure SSL certificates

3. **Set Reasonable Expiry Times**
   - 1-2 hours is good for documents
   - Shorter for highly sensitive data

4. **Monitor Access Logs**
   - Check Supabase Dashboard → Logs
   - Look for unusual access patterns

5. **Rotate Keys Periodically**
   - Update service role key every few months
   - Update in backend .env and restart

---

## 🚀 Production Deployment

When deploying to production:

### 1. Update Environment Variables

**Backend (e.g., Heroku, Railway, Render):**
```bash
SUPABASE_URL=https://nkgbolrmuifaabdvejdo.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-production-service-role-key
JWT_SECRET=your-strong-production-jwt-secret
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
```

**Frontend (e.g., Vercel, Netlify):**
```bash
REACT_APP_SUPABASE_URL=https://nkgbolrmuifaabdvejdo.supabase.co
REACT_APP_API_BASE_URL=https://your-backend-domain.com
```

### 2. Enable HTTPS
- Configure SSL certificates for both frontend and backend
- Use Let's Encrypt (free) or your hosting platform's SSL

### 3. Update CORS
Make sure backend allows your production frontend domain:
```javascript
// backend/server.js
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
```

---

## 📝 Summary

**What You Need to Do:**

1. ✅ Set buckets to private (Supabase UI)
2. ✅ Run SQL migration (SQL Editor)
3. ✅ Configure backend .env (with service role key!)
4. ✅ Configure frontend .env
5. ✅ Restart both services
6. ✅ Test document viewing

**Time Required:** ~10 minutes

**Difficulty:** Easy (mostly point-and-click)

**Breaking Changes:** None (existing files work fine)

---

## 🎉 Success Indicators

You'll know it's working when:

1. ✅ Documents open without 404 errors
2. ✅ URLs contain `/sign/` with token parameter
3. ✅ Console shows signed URL generation messages
4. ✅ New uploads continue to work
5. ✅ Documents remain accessible for 1 hour

---

## 📞 Need Help?

If you're still having issues:

1. Check both terminal outputs for error messages
2. Check browser console (F12) for frontend errors
3. Verify all environment variables are set correctly
4. Ensure buckets are marked as private in Supabase
5. Confirm RLS policies were created successfully

---

**Last Updated:** October 9, 2025  
**Version:** 2.0 - Simplified for Supabase Permissions  
**Status:** Ready to Use ✅

Good luck! Your documents will be secure in just a few minutes. 🔒


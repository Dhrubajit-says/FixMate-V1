# 🚀 Quick Fix: Private Buckets Setup (5 Minutes)

## The Error You Got

```
ERROR: 42501: must be owner of table objects
```

This means you can't directly alter Supabase's system tables via SQL. We need to use the Supabase UI for some steps instead.

## ✅ Solution: Two-Part Setup

### **Part 1: Set Buckets to Private (Supabase UI)**

1. Open your **Supabase Dashboard**
2. Go to **Storage** (in the left sidebar)
3. For EACH of these buckets, click the **⋮** (three dots) → **Edit bucket**:
   - `vendor-licenses`
   - `vendor-insurance`
   - `vendor-documents`
   - `vendor-tax-forms` (if it exists)
   - `vendor-additional-documents` (if it exists)

4. **UNCHECK** the box that says "**Public bucket**"
5. Click **Save**

**Keep PUBLIC:** Leave `vendor-portfolio` as public (non-sensitive images)

**Visual Guide:**
```
Storage → Select Bucket → ⋮ → Edit bucket
→ [ ] Public bucket  ← UNCHECK THIS
→ Save
```

### **Part 2: Create RLS Policies (SQL Editor)**

1. Go to **SQL Editor** in Supabase Dashboard
2. Click **New Query**
3. Copy and paste the contents of `database/migrations/PRIVATE_BUCKET_POLICIES_SIMPLIFIED.sql`
4. Click **Run**

You should see:
```
✅ Storage policies created successfully!
```

## 🔐 Verify It Worked

Run this query in SQL Editor:

```sql
-- Check bucket privacy settings
SELECT 
  id as bucket_name,
  public,
  created_at
FROM storage.buckets
WHERE id LIKE 'vendor%'
ORDER BY id;
```

**Expected Result:**
```
bucket_name                      | public | created_at
---------------------------------|--------|------------
vendor-additional-documents      | false  | ...
vendor-documents                 | false  | ...
vendor-insurance                 | false  | ...
vendor-licenses                  | false  | ...
vendor-portfolio                 | true   | ...  (this one stays public)
vendor-tax-forms                 | false  | ...
```

## 🧪 Test It Now

1. **Restart your backend:**
   ```bash
   cd backend
   npm start
   ```

2. **Restart your frontend:**
   ```bash
   cd frontend
   npm start
   ```

3. **Login as admin** at `http://localhost:3000/admin/login`

4. **Go to Admin Dashboard** and click on any vendor application

5. **Try viewing documents** - Business License, Insurance, etc.

**Expected:** ✅ Documents open without 404 errors!

**In console you should see:**
```
🔐 Fetching signed URLs for application documents...
🔐 Generating signed URL for private bucket: vendor-licenses
✅ Signed URLs fetched successfully
```

## 🐛 Still Getting Errors?

### Error: "Bucket not found" still appears

**Solution:** Check your backend environment variable

```bash
# backend/.env - Make sure you're using SERVICE ROLE KEY!
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...your-long-service-role-key-here
```

**Where to find it:**
1. Supabase Dashboard → **Settings** → **API**
2. Look for "**service_role secret**" (NOT the anon key!)
3. Copy the entire key starting with `eyJhbGc...`
4. Paste it in your backend `.env`
5. Restart backend

### Error: "Failed to generate signed URL"

**Solution:** The policies might not have been created. Run this verification:

```sql
SELECT count(*) as policy_count
FROM pg_policies
WHERE tablename = 'objects'
AND schemaname = 'storage'
AND policyname LIKE '%vendor%';
```

**Expected:** Should return 24 (4 policies × 6 buckets)

If it returns 0, re-run the simplified SQL migration.

### Error: Documents upload fails

**Solution:** Your backend needs to authenticate with Supabase. Check:

1. `backend/config/supabase.js` - Should create client with service role key:
   ```javascript
   const { createClient } = require('@supabase/supabase-js');
   
   const supabase = createClient(
     process.env.SUPABASE_URL,
     process.env.SUPABASE_SERVICE_ROLE_KEY  // Not anon key!
   );
   ```

2. Restart backend after any changes

## ✅ Success Checklist

- [ ] All buckets set to private via Supabase UI (except vendor-portfolio)
- [ ] SQL migration ran successfully
- [ ] Backend uses service role key in .env
- [ ] Backend restarted
- [ ] Frontend restarted
- [ ] Can view documents without 404 errors
- [ ] Console shows signed URL generation messages

## 📊 How Your URLs Should Look Now

**❌ BEFORE (public bucket - insecure):**
```
https://nkgbolrmuifaabdvejdo.supabase.co/storage/v1/object/public/vendor-licenses/doc.pdf
```

**✅ AFTER (signed URL - secure):**
```
https://nkgbolrmuifaabdvejdo.supabase.co/storage/v1/object/sign/vendor-licenses/doc.pdf?token=eyJ...expires-in-1-hour
```

## 🎯 Quick Recap

What we did:
1. ✅ Made buckets private (Supabase UI)
2. ✅ Created RLS policies (SQL)
3. ✅ Backend generates signed URLs (already implemented)
4. ✅ Frontend requests signed URLs (already implemented)

What you need to do:
1. ⏳ Set buckets to private in Supabase UI
2. ⏳ Run the simplified SQL migration
3. ⏳ Verify service role key in backend .env
4. ⏳ Restart services
5. ⏳ Test document viewing

## 💡 Why This Works

```
Private Bucket + RLS Policies + Signed URLs = Secure Access
```

- **Private bucket** = Direct access blocked
- **RLS policies** = Control who can access
- **Signed URLs** = Temporary authenticated access
- **Service role key** = Backend has permission to generate signed URLs

---

That's it! Once you complete Part 1 (UI) and Part 2 (SQL), your documents will be secure and accessible. 🎉

**Time Required:** ~5 minutes  
**Difficulty:** Easy (just point and click + run SQL)  
**Breaking Changes:** None (existing files work fine)


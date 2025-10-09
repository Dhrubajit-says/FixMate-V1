# 🔧 Fix 404 Bucket Errors - Quick Guide

## 🐛 **Problem**
You're getting this error:
```
{"statusCode":"404","error":"Bucket not found","message":"Bucket not found"}
```

This happens because the storage buckets don't exist in your Supabase project yet!

---

## ✅ **Solution - Run This SQL Script**

### **Step 1: Open Supabase SQL Editor**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar

### **Step 2: Run the Script**
Copy and paste this file into the SQL Editor:

```
database/migrations/CREATE_ALL_REQUIRED_BUCKETS.sql
```

Or copy-paste this script directly:

```sql
-- Create all required buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-licenses', 'vendor-licenses', false),
    ('vendor-insurance', 'vendor-insurance', false),
    ('vendor-portfolio', 'vendor-portfolio', true),
    ('vendor-documents', 'vendor-documents', false)
ON CONFLICT (id) DO NOTHING;
```

### **Step 3: Click "Run"** (or press F5)

You should see:
```
✅ SUCCESS! All 4 required buckets created:
   - vendor-licenses
   - vendor-insurance
   - vendor-portfolio
   - vendor-documents
```

### **Step 4: Test Your App**

Now try uploading files again - it should work! ✅

---

## 📊 **What Gets Created**

| Bucket Name | Purpose | Public? |
|------------|---------|---------|
| `vendor-licenses` | Business license files | ❌ Private (admin only) |
| `vendor-insurance` | Insurance certificates | ❌ Private (admin only) |
| `vendor-portfolio` | Portfolio images | ✅ Public |
| `vendor-documents` | Tax forms & additional documents | ❌ Private (admin only) |

---

## 🔍 **Verify Buckets Exist**

Run this query in Supabase SQL Editor:

```sql
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE id LIKE 'vendor-%'
ORDER BY id;
```

You should see all 4 buckets listed!

---

## 🚀 **Alternative: Create Buckets in UI**

If you prefer using the Supabase UI:

1. Go to **Storage** in Supabase Dashboard
2. Click **"New bucket"**
3. Create these buckets:
   - Name: `vendor-licenses`, Public: NO
   - Name: `vendor-insurance`, Public: NO
   - Name: `vendor-portfolio`, Public: YES
   - Name: `vendor-documents`, Public: NO

Then run the policy script to add security rules.

---

## ⚠️ **Important Notes**

- ✅ **Safe to run multiple times** - Uses `ON CONFLICT DO NOTHING`
- ✅ **No data loss** - Only creates buckets, doesn't modify existing ones
- ✅ **Backward compatible** - Works with current code

---

## 📝 **After Creating Buckets**

Your app will immediately start working! The code is already configured to use these buckets:

- **Business licenses** → `vendor-licenses`
- **Insurance certificates** → `vendor-insurance`
- **Portfolio images** → `vendor-portfolio`
- **Tax forms** → `vendor-documents`
- **Additional documents** → `vendor-documents`

---

## 🎯 **Quick Summary**

1. **Problem**: Buckets don't exist in Supabase
2. **Solution**: Run `CREATE_ALL_REQUIRED_BUCKETS.sql` in Supabase SQL Editor
3. **Result**: All 404 errors fixed! ✅

**That's it!** Your app should work perfectly now! 🎉


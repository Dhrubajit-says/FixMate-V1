# 🗑️ Old Bucket Deletion - Quick Reference

## ✅ What You Need to Know

The old `vendor-documents` bucket is **no longer needed** and will be automatically deleted by the migration script!

---

## 🚀 Automatic Deletion Process

### When You Run the Migration Script:

**Scenario 1: Bucket is Empty** ✅
```
✅ vendor-documents bucket is empty - safe to delete!
✅ Old vendor-documents bucket has been deleted successfully
```
→ **Nothing to do!** Bucket is gone automatically.

**Scenario 2: Bucket Has Files** ⚠️
```
⚠️ WARNING: vendor-documents bucket still contains 15 files
⚠️ Old vendor-documents bucket still exists (has files)
   Move files manually, then run this script again to delete it
```
→ **Action needed:** Move files first, then re-run script.

---

## 📋 Step-by-Step if Bucket Has Files

### Step 1: Check What's in the Bucket
Go to: **Supabase Dashboard** → **Storage** → **vendor-documents**

You'll see folders like:
- `tax_forms/`
- `additional_documents/`

### Step 2: Move Files

**For tax_forms files:**
1. Select all files in `tax_forms/` folder
2. Move to → `vendor-tax-forms` bucket

**For additional_documents files:**
1. Select all files in `additional_documents/` folder  
2. Move to → `vendor-additional-documents` bucket

### Step 3: Delete the Bucket

**Option A: Automatic (Recommended)**
Run this script in Supabase SQL Editor:
```
database/migrations/DELETE_OLD_VENDOR_DOCUMENTS_BUCKET.sql
```

**Option B: Manual**
1. Go to Supabase Dashboard → Storage
2. Click on `vendor-documents` bucket
3. Verify it's empty
4. Click "Delete" button

---

## 🎯 Final Result

After deletion, your Supabase Storage will have only these buckets:

```
vendor-licenses/              ← Business licenses
vendor-insurance/             ← Insurance certificates  
vendor-portfolio/             ← Portfolio images
vendor-tax-forms/             ← Tax forms (NEW)
vendor-additional-documents/  ← Additional documents (NEW)
```

✅ **No more `vendor-documents` bucket!**

---

## ⚠️ Important Safety Notes

1. **The script is SAFE** - it won't delete if files exist
2. **You can't lose data** - deletion only happens when empty
3. **Run anytime** - you can re-run the script as many times as needed
4. **Backward compatible** - old code still works during migration

---

## 🔍 How to Verify Deletion

Run this in Supabase SQL Editor:

```sql
-- Check if vendor-documents bucket exists
SELECT id, name, public,
       (SELECT COUNT(*) FROM storage.objects WHERE bucket_id = 'vendor-documents') as file_count
FROM storage.buckets
WHERE id = 'vendor-documents';
```

**Expected result after deletion:**
- No rows returned = ✅ Bucket successfully deleted!

---

## 📞 Quick Commands

### Check bucket status:
```sql
SELECT id AS bucket_name,
       public AS is_public,
       (SELECT COUNT(*) FROM storage.objects WHERE bucket_id = storage.buckets.id) AS file_count
FROM storage.buckets
WHERE id LIKE 'vendor-%'
ORDER BY id;
```

### Force delete (only if you're 100% sure):
```sql
-- WARNING: This will fail if bucket has files or dependencies
DELETE FROM storage.buckets WHERE id = 'vendor-documents';
```

---

## ✨ Summary

| Status | Action |
|--------|--------|
| 📦 Bucket empty | ✅ Auto-deleted by migration script |
| 📦 Bucket has files | ⚠️ Move files → Re-run script |
| 📦 Bucket deleted | ✅ Nothing to do - you're done! |

**Bottom Line:** The old `vendor-documents` bucket is obsolete and will be automatically cleaned up! 🎉


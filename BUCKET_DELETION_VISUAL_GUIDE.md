# 🗑️ Deleting vendor-documents Bucket - Visual Guide

## 🎬 What Happens When You Run the Migration

```
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: Run BUCKET_RESTRUCTURE_MIGRATION.sql               │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: Script checks vendor-documents bucket              │
└─────────────────────────────────────────────────────────────┘
                         ↓
         ┌───────────────┴───────────────┐
         ↓                                ↓
┌──────────────────┐            ┌──────────────────┐
│  Bucket EMPTY?   │            │  Bucket HAS      │
│                  │            │  FILES?          │
└──────────────────┘            └──────────────────┘
         ↓                                ↓
         ↓                                ↓
┌──────────────────┐            ┌──────────────────┐
│  ✅ AUTO DELETE  │            │  ⚠️  WARNING      │
│                  │            │  Move files      │
│  "vendor-        │            │  first!          │
│  documents       │            │                  │
│  bucket deleted  │            │  Re-run script   │
│  successfully"   │            │  after moving    │
└──────────────────┘            └──────────────────┘
         ↓                                ↓
         ↓                      ┌──────────────────┐
         ↓                      │ Move files in    │
         ↓                      │ Supabase UI      │
         ↓                      └──────────────────┘
         ↓                                ↓
         ↓                      ┌──────────────────┐
         ↓                      │ Run deletion     │
         ↓                      │ script again     │
         ↓                      └──────────────────┘
         ↓                                ↓
         └────────────┬───────────────────┘
                      ↓
         ┌────────────────────────┐
         │  ✅ BUCKET DELETED     │
         │                        │
         │  Old: vendor-documents │
         │       ❌ GONE!         │
         │                        │
         │  New structure:        │
         │  ✅ vendor-licenses    │
         │  ✅ vendor-insurance   │
         │  ✅ vendor-portfolio   │
         │  ✅ vendor-tax-forms   │
         │  ✅ vendor-additional- │
         │     documents          │
         └────────────────────────┘
```

---

## 📊 Before vs After

### BEFORE Migration (Inconsistent)

```
Supabase Storage
│
├── 📦 vendor-documents/          ← This will be DELETED
│   ├── 📁 tax_forms/
│   │   └── 📄 file1.pdf
│   └── 📁 additional_documents/
│       └── 📄 file2.pdf
│
├── 📦 vendor-licenses/
│   └── 📄 license.pdf
│
├── 📦 vendor-insurance/
│   └── 📄 insurance.pdf
│
└── 📦 vendor-portfolio/
    └── 🖼️ image.jpg
```

### AFTER Migration (Clean & Consistent)

```
Supabase Storage
│
├── 📦 vendor-licenses/
│   └── 📄 license.pdf
│
├── 📦 vendor-insurance/
│   └── 📄 insurance.pdf
│
├── 📦 vendor-portfolio/
│   └── 🖼️ image.jpg
│
├── 📦 vendor-tax-forms/           ← NEW (moved from vendor-documents)
│   └── 📄 file1.pdf
│
└── 📦 vendor-additional-documents/ ← NEW (moved from vendor-documents)
    └── 📄 file2.pdf

✅ vendor-documents bucket DELETED!
```

---

## 🎯 Three Ways to Delete

### Method 1: Automatic (Best) ⭐

Run the main migration script - it handles everything!

```sql
-- File: database/migrations/BUCKET_RESTRUCTURE_MIGRATION.sql
-- This script automatically deletes the bucket if it's empty
```

**Result:**
- ✅ Creates new buckets
- ✅ Updates policies  
- ✅ Updates database records
- ✅ Deletes old bucket (if empty)

---

### Method 2: Standalone Script

If you want to delete the bucket separately:

```sql
-- File: database/migrations/DELETE_OLD_VENDOR_DOCUMENTS_BUCKET.sql
-- Run this anytime to safely delete the old bucket
```

**Features:**
- ✅ Checks for files before deletion
- ✅ Won't delete if files exist
- ✅ Shows clear feedback
- ✅ Can run multiple times safely

---

### Method 3: Manual (Simple)

If you prefer the UI:

1. **Supabase Dashboard** → **Storage**
2. Click **vendor-documents** bucket
3. Verify it's **empty** (no files)
4. Click **"Delete"** button
5. Confirm deletion

⚠️ **Note:** You can only delete if the bucket is empty!

---

## 🔔 What the Script Tells You

### If Successful:
```
====================================================================
✅ vendor-documents bucket is empty - safe to delete!
====================================================================
Proceeding with deletion...

====================================================================
DELETION RESULT
====================================================================
✅ SUCCESS! vendor-documents bucket has been deleted

Your new bucket structure:
  ✅ vendor-licenses
  ✅ vendor-insurance
  ✅ vendor-portfolio
  ✅ vendor-tax-forms
  ✅ vendor-additional-documents
====================================================================
```

### If Has Files:
```
====================================================================
⚠️  WARNING: vendor-documents bucket still contains 15 files
====================================================================
Before deleting the bucket, please manually move files:
  1. Go to Supabase Dashboard → Storage → vendor-documents
  2. Move tax_forms/* to vendor-tax-forms bucket
  3. Move additional_documents/* to vendor-additional-documents bucket
  4. Run this script again after moving files
====================================================================
```

---

## 🛡️ Safety Features

| Safety Check | What It Does |
|-------------|--------------|
| 🔍 **File Count Check** | Counts files before deletion |
| 🚫 **Prevent Data Loss** | Won't delete if files exist |
| 🔄 **Idempotent** | Can run multiple times safely |
| 📊 **Verification** | Shows status after execution |
| ⚠️ **Clear Warnings** | Tells you exactly what to do |

---

## ✅ Final Checklist

- [ ] Run migration script
- [ ] Check if bucket was auto-deleted
- [ ] If not deleted: Move files manually
- [ ] Re-run script or delete manually
- [ ] Verify deletion successful
- [ ] Test file uploads/downloads
- [ ] Update any external documentation

---

## 🎉 Result

**Old bucket = GONE! ✅**

Your storage is now clean, organized, and consistent!

No more confusion about where documents go - each type has its own clear home! 🏡


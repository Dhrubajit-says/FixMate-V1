# Storage Bucket Restructure Guide

## 🎯 Overview

This document explains the storage bucket restructuring implemented to make the FixMate codebase more maintainable and easier for developers to understand.

## 📋 What Changed?

### Old Structure (Inconsistent)
```
vendor-documents/         ← Common bucket containing multiple document types
  ├── tax_forms/
  └── additional_documents/
vendor-licenses/          ← Separate bucket
vendor-insurance/         ← Separate bucket
vendor-portfolio/         ← Separate bucket
```

**Problem**: Tax forms and additional documents were grouped in a common `vendor-documents` bucket, making it less clear and harder to maintain.

### New Structure (Consistent)
```
vendor-licenses/              ← Separate bucket for business licenses
vendor-insurance/             ← Separate bucket for insurance certificates
vendor-portfolio/             ← Separate bucket for portfolio images
vendor-tax-forms/             ← NEW: Separate bucket for tax forms
vendor-additional-documents/  ← NEW: Separate bucket for additional documents
```

**Benefits**:
- ✅ **Consistency**: Every document type has its own dedicated bucket
- ✅ **Clarity**: Easy to understand what each bucket is for at a glance
- ✅ **Maintainability**: Easier for developers to locate and manage documents
- ✅ **Scalability**: Simple to add new document types in the future

## 🔧 Files Modified

### Database Schema Files
1. **`database/schemas/storage-buckets.sql`**
   - Updated bucket creation to include new buckets
   - Updated storage policies to reference new buckets

2. **`database/schemas/schema.sql`**
   - Updated bucket definitions
   - Updated security policies

3. **`database/schemas/robust-file-handling-schema.sql`**
   - Updated bucket references
   - Updated storage policies

### Backend Files
1. **`backend/routes/vendorApplications.js`**
   - Updated bucket mapping logic (lines 334-350)
   - Changed default bucket from `vendor-documents` to `vendor-additional-documents`
   - Updated signed URL generation to include new buckets
   - Updated file URL conversion for tax forms and additional documents

### Frontend Files
1. **`frontend/src/utils/secureFileUrl.js`**
   - Updated bucket mapping (lines 97-103)
   - Changed `tax_forms` bucket from `vendor-documents` to `vendor-tax-forms`
   - Changed `additional_documents` bucket from `vendor-documents` to `vendor-additional-documents`

### New Files Created
1. **`database/migrations/BUCKET_RESTRUCTURE_MIGRATION.sql`**
   - Comprehensive migration script
   - Creates new buckets
   - Updates storage policies
   - Updates database records to reflect new bucket structure

## 🚀 How to Apply the Changes

### Step 1: Run the Migration Script
Execute the migration script in your Supabase SQL Editor:

```sql
-- Run this file
database/migrations/BUCKET_RESTRUCTURE_MIGRATION.sql
```

This will:
- ✅ Create the new buckets (`vendor-tax-forms`, `vendor-additional-documents`)
- ✅ Update storage policies
- ✅ Update database records in `vendor_document_files` table

### Step 2: Manually Migrate Files in Supabase Storage

Since Supabase doesn't support automatic file migration via SQL, you need to manually move files:

1. **Go to Supabase Dashboard** → Storage
2. **Open `vendor-documents` bucket**
3. **Move files to new buckets**:
   - Move all files in `tax_forms/` folder → `vendor-tax-forms` bucket
   - Move all files in `additional_documents/` folder → `vendor-additional-documents` bucket

### Step 3: Update File URLs (if needed)

If you have existing applications with files in the old bucket structure:

```sql
-- Update tax forms URLs in vendor_applications table
UPDATE vendor_applications
SET tax_forms = REPLACE(
    tax_forms, 
    '/vendor-documents/tax_forms/', 
    '/vendor-tax-forms/'
)
WHERE tax_forms LIKE '%/vendor-documents/tax_forms/%';

-- Note: additional_documents is stored as JSONB array, 
-- so you might need custom logic to update those URLs
```

### Step 4: Delete Old Bucket

The migration script will **automatically delete** the old `vendor-documents` bucket if it's empty!

**How it works:**
- ✅ Script checks if bucket has files
- ✅ If empty → Deletes automatically
- ⚠️ If has files → Shows warning, you need to move them first

**If bucket wasn't deleted (had files):**
1. Move all files from `vendor-documents` to new buckets
2. Run the deletion script:
   ```
   database/migrations/DELETE_OLD_VENDOR_DOCUMENTS_BUCKET.sql
   ```
3. Or manually delete in Supabase Dashboard → Storage

**Verification:**
The script will display:
- ✅ "Old vendor-documents bucket has been deleted successfully" (if deleted)
- ⚠️ "Old vendor-documents bucket still exists" (if files remain)

## 🧪 Testing

### Test File Upload
1. Go to vendor registration page
2. Upload a tax form → Should go to `vendor-tax-forms` bucket
3. Upload additional documents → Should go to `vendor-additional-documents` bucket
4. Upload portfolio images → Should go to `vendor-portfolio` bucket

### Test File Retrieval
1. Go to admin dashboard
2. View a vendor application
3. Click "View Document" for each document type
4. Verify all documents load correctly

### Verify in Supabase
1. Go to Supabase Dashboard → Storage
2. Check that new buckets exist:
   - `vendor-licenses`
   - `vendor-insurance`
   - `vendor-portfolio`
   - `vendor-tax-forms` ← NEW
   - `vendor-additional-documents` ← NEW

## 🔍 Code Reference

### Backend Bucket Mapping
```javascript
// backend/routes/vendorApplications.js (lines 334-350)
let bucketName;
if (documentType === 'portfolio_image') {
  bucketName = 'vendor-portfolio';
} else if (documentType === 'business_license') {
  bucketName = 'vendor-licenses';
} else if (documentType === 'insurance_certificate') {
  bucketName = 'vendor-insurance';
} else if (documentType === 'tax_forms') {
  bucketName = 'vendor-tax-forms';              // ← UPDATED
} else if (documentType === 'additional_document') {
  bucketName = 'vendor-additional-documents';   // ← UPDATED
}
```

### Frontend Bucket Mapping
```javascript
// frontend/src/utils/secureFileUrl.js (lines 97-103)
const bucketMapping = {
  'business_license': 'vendor-licenses',
  'insurance_certificate': 'vendor-insurance',
  'portfolio_images': 'vendor-portfolio',
  'tax_forms': 'vendor-tax-forms',                      // ← UPDATED
  'additional_documents': 'vendor-additional-documents'  // ← UPDATED
};
```

## ⚠️ Important Notes

1. **No Breaking Changes**: The code is backward compatible. Existing URLs will still work if files haven't been migrated yet.

2. **Gradual Migration**: You can migrate files gradually. The system will handle both old and new URL formats.

3. **Security**: All private buckets maintain the same security policies (admin access only). Only `vendor-portfolio` remains public.

4. **File Uploads**: New file uploads will automatically use the new bucket structure.

## 📊 Summary

| Document Type | Old Bucket | New Bucket |
|--------------|------------|------------|
| Business License | `vendor-licenses` | `vendor-licenses` ✅ (unchanged) |
| Insurance Certificate | `vendor-insurance` | `vendor-insurance` ✅ (unchanged) |
| Portfolio Images | `vendor-portfolio` | `vendor-portfolio` ✅ (unchanged) |
| Tax Forms | `vendor-documents` | `vendor-tax-forms` 🆕 (NEW) |
| Additional Documents | `vendor-documents` | `vendor-additional-documents` 🆕 (NEW) |

## 🤝 Developer Impact

### For New Developers
- ✅ **Easier Onboarding**: Clear bucket structure is self-documenting
- ✅ **Less Confusion**: No need to guess which folder in `vendor-documents` to use
- ✅ **Better Organization**: One bucket = one document type

### For Existing Developers
- ✅ **No Learning Curve**: Pattern is consistent with existing buckets
- ✅ **Clearer Code**: Bucket names match document types exactly
- ✅ **Easier Debugging**: Can quickly identify which bucket a file belongs to

## 🎉 Result

The codebase is now more maintainable, consistent, and developer-friendly! Each document type has its own clear, dedicated storage location.


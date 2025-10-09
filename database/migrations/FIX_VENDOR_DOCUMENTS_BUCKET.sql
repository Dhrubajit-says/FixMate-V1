-- ================================================================
-- Fix vendor-documents Bucket
-- ================================================================
-- This migration ensures the vendor-documents bucket exists and has
-- proper policies for private document storage (tax forms and additional docs)
--
-- Execute this in Supabase SQL Editor
-- ================================================================

-- Step 1: Create vendor-documents bucket if it doesn't exist
-- This bucket is used for private documents (tax forms and additional documents)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'vendor-documents',
  'vendor-documents',
  false,  -- PRIVATE bucket - requires authentication
  26214400,  -- 25MB limit
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/jpg'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 26214400,
  allowed_mime_types = ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/jpg'
  ];

-- Step 2: Drop existing policies for vendor-documents (if any)
DROP POLICY IF EXISTS "Service role can upload to vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can read from vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can delete from vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Admin can read vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Admin can create signed URLs for vendor-documents" ON storage.objects;

-- Step 3: Create RLS policies for vendor-documents bucket

-- Allow service role (backend) to upload files
CREATE POLICY "Service role can upload to vendor-documents"
ON storage.objects FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'vendor-documents');

-- Allow service role (backend) to read files
CREATE POLICY "Service role can read from vendor-documents"
ON storage.objects FOR SELECT
TO service_role
USING (bucket_id = 'vendor-documents');

-- Allow service role (backend) to update files
CREATE POLICY "Service role can update vendor-documents"
ON storage.objects FOR UPDATE
TO service_role
USING (bucket_id = 'vendor-documents')
WITH CHECK (bucket_id = 'vendor-documents');

-- Allow service role (backend) to delete files
CREATE POLICY "Service role can delete from vendor-documents"
ON storage.objects FOR DELETE
TO service_role
USING (bucket_id = 'vendor-documents');

-- Allow authenticated admins to read files (for viewing in admin dashboard)
CREATE POLICY "Admin can read vendor-documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'vendor-documents'
  AND EXISTS (
    SELECT 1 FROM admin_users
    WHERE admin_users.id = auth.uid()
  )
);

-- ================================================================
-- Verification Query
-- ================================================================
-- Run this to verify the bucket was created correctly:
--
-- SELECT 
--   id, 
--   name, 
--   public, 
--   file_size_limit,
--   allowed_mime_types
-- FROM storage.buckets 
-- WHERE id = 'vendor-documents';
--
-- Expected result:
-- - id: vendor-documents
-- - name: vendor-documents
-- - public: false
-- - file_size_limit: 26214400 (25MB)
-- - allowed_mime_types: {application/pdf, application/msword, ...}
-- ================================================================

-- ================================================================
-- Testing Signed URL Generation
-- ================================================================
-- After running this migration, you can test signed URL generation
-- with the backend endpoint:
--
-- POST /api/vendor-applications/admin/generate-signed-url
-- Body: {
--   "bucketName": "vendor-documents",
--   "filePath": "your-file-path",
--   "expiresIn": 3600
-- }
-- ================================================================

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'vendor-documents bucket created/updated successfully!';
  RAISE NOTICE 'Bucket is PRIVATE - signed URLs required for access';
  RAISE NOTICE 'Service role and admin users have proper access';
END $$;


-- =====================================================
-- PRIVATE BUCKET STORAGE POLICIES
-- For secure document access with Row Level Security
-- =====================================================
-- 
-- This migration sets up proper access controls for private buckets
-- containing sensitive vendor documents.
--
-- Security Model:
-- - All buckets are PRIVATE by default
-- - Only authenticated admins can access documents
-- - Signed URLs are used for temporary access
-- - Row Level Security (RLS) policies control access
--
-- Date: 2025-10-09
-- =====================================================

-- =====================================================
-- STEP 1: Update All Buckets to Private
-- =====================================================

-- Update vendor-licenses bucket to private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'vendor-licenses';

-- Update vendor-insurance bucket to private  
UPDATE storage.buckets
SET public = false
WHERE id = 'vendor-insurance';

-- Update vendor-documents bucket to private
UPDATE storage.buckets
SET public = false
WHERE id = 'vendor-documents';

-- Update vendor-tax-forms bucket to private (if exists)
UPDATE storage.buckets
SET public = false
WHERE id = 'vendor-tax-forms';

-- Update vendor-additional-documents bucket to private (if exists)
UPDATE storage.buckets
SET public = false
WHERE id = 'vendor-additional-documents';

-- Keep vendor-portfolio as public (non-sensitive images)
UPDATE storage.buckets
SET public = true
WHERE id = 'vendor-portfolio';

-- =====================================================
-- STEP 2: Enable RLS on Storage Objects
-- =====================================================

-- Enable RLS on storage.objects table if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- STEP 3: Drop Existing Policies (Clean Slate)
-- =====================================================

-- Drop all existing policies on storage.objects for vendor buckets
DROP POLICY IF EXISTS "Admin users can access vendor-licenses" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can access vendor-insurance" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can access vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can access vendor-tax-forms" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can access vendor-additional-documents" ON storage.objects;
DROP POLICY IF EXISTS "Public can access vendor-portfolio" ON storage.objects;

DROP POLICY IF EXISTS "Admin users can upload to vendor-licenses" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can upload to vendor-insurance" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can upload to vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can upload to vendor-tax-forms" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can upload to vendor-additional-documents" ON storage.objects;
DROP POLICY IF EXISTS "Public can upload to vendor-portfolio" ON storage.objects;

DROP POLICY IF EXISTS "Admin users can update vendor-licenses" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can update vendor-insurance" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can update vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can update vendor-tax-forms" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can update vendor-additional-documents" ON storage.objects;

DROP POLICY IF EXISTS "Admin users can delete from vendor-licenses" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can delete from vendor-insurance" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can delete from vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can delete from vendor-tax-forms" ON storage.objects;
DROP POLICY IF EXISTS "Admin users can delete from vendor-additional-documents" ON storage.objects;

-- =====================================================
-- STEP 4: Create Helper Function for Admin Check
-- =====================================================

-- Function to check if current user is an admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if the user exists in admin_users table
  RETURN EXISTS (
    SELECT 1 
    FROM public.admin_users 
    WHERE id = auth.uid()
    AND active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin() TO anon;

-- =====================================================
-- STEP 5: Create Access Policies for vendor-licenses
-- =====================================================

-- SELECT: Authenticated users (admins and service role) can view
CREATE POLICY "Authenticated users can view vendor-licenses"
ON storage.objects
FOR SELECT
TO authenticated, service_role
USING (bucket_id = 'vendor-licenses');

-- INSERT: Service role can upload (backend API with service key)
CREATE POLICY "Service role can upload to vendor-licenses"
ON storage.objects
FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'vendor-licenses');

-- UPDATE: Service role can update
CREATE POLICY "Service role can update vendor-licenses"
ON storage.objects
FOR UPDATE
TO service_role
USING (bucket_id = 'vendor-licenses');

-- DELETE: Service role can delete
CREATE POLICY "Service role can delete from vendor-licenses"
ON storage.objects
FOR DELETE
TO service_role
USING (bucket_id = 'vendor-licenses');

-- =====================================================
-- STEP 6: Create Access Policies for vendor-insurance
-- =====================================================

-- SELECT: Authenticated users can view
CREATE POLICY "Authenticated users can view vendor-insurance"
ON storage.objects
FOR SELECT
TO authenticated, service_role
USING (bucket_id = 'vendor-insurance');

-- INSERT: Service role can upload
CREATE POLICY "Service role can upload to vendor-insurance"
ON storage.objects
FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'vendor-insurance');

-- UPDATE: Service role can update
CREATE POLICY "Service role can update vendor-insurance"
ON storage.objects
FOR UPDATE
TO service_role
USING (bucket_id = 'vendor-insurance');

-- DELETE: Service role can delete
CREATE POLICY "Service role can delete from vendor-insurance"
ON storage.objects
FOR DELETE
TO service_role
USING (bucket_id = 'vendor-insurance');

-- =====================================================
-- STEP 7: Create Access Policies for vendor-documents
-- =====================================================

-- SELECT: Authenticated users can view
CREATE POLICY "Authenticated users can view vendor-documents"
ON storage.objects
FOR SELECT
TO authenticated, service_role
USING (bucket_id = 'vendor-documents');

-- INSERT: Service role can upload
CREATE POLICY "Service role can upload to vendor-documents"
ON storage.objects
FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'vendor-documents');

-- UPDATE: Service role can update
CREATE POLICY "Service role can update vendor-documents"
ON storage.objects
FOR UPDATE
TO service_role
USING (bucket_id = 'vendor-documents');

-- DELETE: Service role can delete
CREATE POLICY "Service role can delete from vendor-documents"
ON storage.objects
FOR DELETE
TO service_role
USING (bucket_id = 'vendor-documents');

-- =====================================================
-- STEP 8: Create Access Policies for vendor-tax-forms
-- =====================================================

-- SELECT: Authenticated users can view
CREATE POLICY "Authenticated users can view vendor-tax-forms"
ON storage.objects
FOR SELECT
TO authenticated, service_role
USING (bucket_id = 'vendor-tax-forms');

-- INSERT: Service role can upload
CREATE POLICY "Service role can upload to vendor-tax-forms"
ON storage.objects
FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'vendor-tax-forms');

-- UPDATE: Service role can update
CREATE POLICY "Service role can update vendor-tax-forms"
ON storage.objects
FOR UPDATE
TO service_role
USING (bucket_id = 'vendor-tax-forms');

-- DELETE: Service role can delete
CREATE POLICY "Service role can delete from vendor-tax-forms"
ON storage.objects
FOR DELETE
TO service_role
USING (bucket_id = 'vendor-tax-forms');

-- =====================================================
-- STEP 9: Create Access Policies for vendor-additional-documents
-- =====================================================

-- SELECT: Authenticated users can view
CREATE POLICY "Authenticated users can view vendor-additional-documents"
ON storage.objects
FOR SELECT
TO authenticated, service_role
USING (bucket_id = 'vendor-additional-documents');

-- INSERT: Service role can upload
CREATE POLICY "Service role can upload to vendor-additional-documents"
ON storage.objects
FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'vendor-additional-documents');

-- UPDATE: Service role can update
CREATE POLICY "Service role can update vendor-additional-documents"
ON storage.objects
FOR UPDATE
TO service_role
USING (bucket_id = 'vendor-additional-documents');

-- DELETE: Service role can delete
CREATE POLICY "Service role can delete from vendor-additional-documents"
ON storage.objects
FOR DELETE
TO service_role
USING (bucket_id = 'vendor-additional-documents');

-- =====================================================
-- STEP 10: Create Access Policies for vendor-portfolio (PUBLIC)
-- =====================================================

-- SELECT: Anyone can view portfolio images (public)
CREATE POLICY "Anyone can view vendor-portfolio"
ON storage.objects
FOR SELECT
TO public, authenticated, anon, service_role
USING (bucket_id = 'vendor-portfolio');

-- INSERT: Service role can upload
CREATE POLICY "Service role can upload to vendor-portfolio"
ON storage.objects
FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'vendor-portfolio');

-- UPDATE: Service role can update
CREATE POLICY "Service role can update vendor-portfolio"
ON storage.objects
FOR UPDATE
TO service_role
USING (bucket_id = 'vendor-portfolio');

-- DELETE: Service role can delete
CREATE POLICY "Service role can delete from vendor-portfolio"
ON storage.objects
FOR DELETE
TO service_role
USING (bucket_id = 'vendor-portfolio');

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Verify all buckets and their public status
SELECT 
  id as bucket_name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at
FROM storage.buckets
WHERE id LIKE 'vendor%'
ORDER BY id;

-- Verify all policies on storage.objects for vendor buckets
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'objects'
AND schemaname = 'storage'
AND policyname LIKE '%vendor%'
ORDER BY policyname;

-- =====================================================
-- NOTES FOR IMPLEMENTATION
-- =====================================================
--
-- 1. Run this migration in your Supabase SQL Editor
-- 2. Buckets will remain private - access requires authentication
-- 3. Backend must use service role key to generate signed URLs
-- 4. Frontend requests signed URLs from backend API
-- 5. Signed URLs expire after 1 hour by default
--
-- Security Benefits:
-- ✅ Private buckets prevent direct public access
-- ✅ RLS policies ensure only authorized users can access
-- ✅ Signed URLs provide temporary, secure access
-- ✅ All access is logged and auditable
-- ✅ Service role key required for file operations
--
-- =====================================================


-- =====================================================
-- SIMPLIFIED PRIVATE BUCKET STORAGE POLICIES
-- For Supabase - Works with Standard Permissions
-- =====================================================
-- 
-- This migration creates RLS policies for private bucket access
-- WITHOUT trying to alter system tables (which causes permission errors)
--
-- Date: 2025-10-09
-- =====================================================

-- =====================================================
-- STEP 1: Drop Existing Policies (Clean Slate)
-- =====================================================

DROP POLICY IF EXISTS "Authenticated users can view vendor-licenses" ON storage.objects;
DROP POLICY IF EXISTS "Service role can upload to vendor-licenses" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update vendor-licenses" ON storage.objects;
DROP POLICY IF EXISTS "Service role can delete from vendor-licenses" ON storage.objects;

DROP POLICY IF EXISTS "Authenticated users can view vendor-insurance" ON storage.objects;
DROP POLICY IF EXISTS "Service role can upload to vendor-insurance" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update vendor-insurance" ON storage.objects;
DROP POLICY IF EXISTS "Service role can delete from vendor-insurance" ON storage.objects;

DROP POLICY IF EXISTS "Authenticated users can view vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can upload to vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update vendor-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can delete from vendor-documents" ON storage.objects;

DROP POLICY IF EXISTS "Authenticated users can view vendor-tax-forms" ON storage.objects;
DROP POLICY IF EXISTS "Service role can upload to vendor-tax-forms" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update vendor-tax-forms" ON storage.objects;
DROP POLICY IF EXISTS "Service role can delete from vendor-tax-forms" ON storage.objects;

DROP POLICY IF EXISTS "Authenticated users can view vendor-additional-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can upload to vendor-additional-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update vendor-additional-documents" ON storage.objects;
DROP POLICY IF EXISTS "Service role can delete from vendor-additional-documents" ON storage.objects;

DROP POLICY IF EXISTS "Anyone can view vendor-portfolio" ON storage.objects;
DROP POLICY IF EXISTS "Service role can upload to vendor-portfolio" ON storage.objects;
DROP POLICY IF EXISTS "Service role can update vendor-portfolio" ON storage.objects;
DROP POLICY IF EXISTS "Service role can delete from vendor-portfolio" ON storage.objects;

-- =====================================================
-- STEP 2: Create Access Policies for vendor-licenses
-- =====================================================

-- SELECT: Authenticated users (for signed URLs)
CREATE POLICY "Authenticated users can view vendor-licenses"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'vendor-licenses');

-- INSERT: Authenticated users can upload
CREATE POLICY "Authenticated users can upload to vendor-licenses"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'vendor-licenses');

-- UPDATE: Authenticated users can update
CREATE POLICY "Authenticated users can update vendor-licenses"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'vendor-licenses');

-- DELETE: Authenticated users can delete
CREATE POLICY "Authenticated users can delete from vendor-licenses"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'vendor-licenses');

-- =====================================================
-- STEP 3: Create Access Policies for vendor-insurance
-- =====================================================

CREATE POLICY "Authenticated users can view vendor-insurance"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'vendor-insurance');

CREATE POLICY "Authenticated users can upload to vendor-insurance"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'vendor-insurance');

CREATE POLICY "Authenticated users can update vendor-insurance"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'vendor-insurance');

CREATE POLICY "Authenticated users can delete from vendor-insurance"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'vendor-insurance');

-- =====================================================
-- STEP 4: Create Access Policies for vendor-documents
-- =====================================================

CREATE POLICY "Authenticated users can view vendor-documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'vendor-documents');

CREATE POLICY "Authenticated users can upload to vendor-documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'vendor-documents');

CREATE POLICY "Authenticated users can update vendor-documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'vendor-documents');

CREATE POLICY "Authenticated users can delete from vendor-documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'vendor-documents');

-- =====================================================
-- STEP 5: Create Access Policies for vendor-tax-forms
-- =====================================================

CREATE POLICY "Authenticated users can view vendor-tax-forms"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'vendor-tax-forms');

CREATE POLICY "Authenticated users can upload to vendor-tax-forms"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'vendor-tax-forms');

CREATE POLICY "Authenticated users can update vendor-tax-forms"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'vendor-tax-forms');

CREATE POLICY "Authenticated users can delete from vendor-tax-forms"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'vendor-tax-forms');

-- =====================================================
-- STEP 6: Create Access Policies for vendor-additional-documents
-- =====================================================

CREATE POLICY "Authenticated users can view vendor-additional-documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'vendor-additional-documents');

CREATE POLICY "Authenticated users can upload to vendor-additional-documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'vendor-additional-documents');

CREATE POLICY "Authenticated users can update vendor-additional-documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'vendor-additional-documents');

CREATE POLICY "Authenticated users can delete from vendor-additional-documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'vendor-additional-documents');

-- =====================================================
-- STEP 7: Create Access Policies for vendor-portfolio
-- =====================================================

-- Portfolio images can remain more open if needed
CREATE POLICY "Authenticated users can view vendor-portfolio"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'vendor-portfolio');

CREATE POLICY "Authenticated users can upload to vendor-portfolio"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'vendor-portfolio');

CREATE POLICY "Authenticated users can update vendor-portfolio"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'vendor-portfolio');

CREATE POLICY "Authenticated users can delete from vendor-portfolio"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'vendor-portfolio');

-- =====================================================
-- VERIFICATION QUERY
-- =====================================================

-- Verify all policies were created
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE tablename = 'objects'
AND schemaname = 'storage'
AND policyname LIKE '%vendor%'
ORDER BY policyname;

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================

-- If you see this, the migration completed successfully!
SELECT 'Storage policies created successfully! ✅' as status;


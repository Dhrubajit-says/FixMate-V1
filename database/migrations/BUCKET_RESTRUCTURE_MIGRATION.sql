-- ====================================================================
-- BUCKET RESTRUCTURE MIGRATION
-- ====================================================================
-- This script migrates from the old structure with a common 
-- vendor-documents bucket to a new structure where each document 
-- type has its own dedicated bucket for better maintainability.
--
-- OLD STRUCTURE:
--   - vendor-documents (contained tax_forms + additional_documents)
--   - vendor-licenses
--   - vendor-insurance
--   - vendor-portfolio
--
-- NEW STRUCTURE:
--   - vendor-licenses
--   - vendor-insurance
--   - vendor-portfolio
--   - vendor-tax-forms (NEW)
--   - vendor-additional-documents (NEW)
-- ====================================================================

-- Step 1: Create new buckets if they don't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-tax-forms', 'vendor-tax-forms', false),
    ('vendor-additional-documents', 'vendor-additional-documents', false)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- Step 2: Drop old storage policies that reference vendor-documents
DROP POLICY IF EXISTS "Vendor documents are accessible by admins" ON storage.objects;
DROP POLICY IF EXISTS "Vendor portfolio images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload vendor documents during application" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete vendor documents" ON storage.objects;

-- Step 3: Create new storage policies with updated bucket references
CREATE POLICY "Vendor documents are accessible by admins" ON storage.objects
    FOR SELECT USING (
        bucket_id IN ('vendor-licenses', 'vendor-insurance', 'vendor-tax-forms', 'vendor-additional-documents') AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Vendor portfolio images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'vendor-portfolio');

CREATE POLICY "Anyone can upload vendor documents during application" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id IN ('vendor-licenses', 'vendor-insurance', 'vendor-portfolio', 'vendor-tax-forms', 'vendor-additional-documents')
    );

CREATE POLICY "Admins can update vendor documents" ON storage.objects
    FOR UPDATE USING (
        bucket_id IN ('vendor-licenses', 'vendor-insurance', 'vendor-tax-forms', 'vendor-additional-documents') AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can delete vendor documents" ON storage.objects
    FOR DELETE USING (
        bucket_id IN ('vendor-licenses', 'vendor-insurance', 'vendor-tax-forms', 'vendor-additional-documents') AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Step 4: Update vendor_document_files table to reflect new bucket structure
-- This updates the bucket_name for files that were in vendor-documents bucket
UPDATE vendor_document_files
SET bucket_name = 'vendor-tax-forms'
WHERE bucket_name = 'vendor-documents' 
  AND document_type = 'tax_forms';

UPDATE vendor_document_files
SET bucket_name = 'vendor-additional-documents'
WHERE bucket_name = 'vendor-documents' 
  AND (document_type = 'additional_document' OR document_type = 'additional_documents');

-- Step 5: Verify the migration
SELECT 
    bucket_name,
    document_type,
    COUNT(*) as file_count
FROM vendor_document_files
GROUP BY bucket_name, document_type
ORDER BY bucket_name, document_type;

-- Step 6: Verify all buckets are created
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE id IN (
    'vendor-licenses', 
    'vendor-insurance', 
    'vendor-portfolio', 
    'vendor-tax-forms', 
    'vendor-additional-documents'
)
ORDER BY id;

-- Step 7: Check if old bucket has files
DO $$
DECLARE
    file_count INTEGER;
BEGIN
    -- Count files in vendor-documents bucket
    SELECT COUNT(*) INTO file_count
    FROM storage.objects
    WHERE bucket_id = 'vendor-documents';
    
    IF file_count > 0 THEN
        RAISE NOTICE '====================================================================';
        RAISE NOTICE '⚠️  WARNING: vendor-documents bucket still contains % files', file_count;
        RAISE NOTICE '====================================================================';
        RAISE NOTICE 'Before deleting the bucket, please manually move files:';
        RAISE NOTICE '  1. Go to Supabase Dashboard → Storage → vendor-documents';
        RAISE NOTICE '  2. Move tax_forms/* to vendor-tax-forms bucket';
        RAISE NOTICE '  3. Move additional_documents/* to vendor-additional-documents bucket';
        RAISE NOTICE '  4. Run this script again after moving files';
        RAISE NOTICE '====================================================================';
    ELSE
        RAISE NOTICE '====================================================================';
        RAISE NOTICE '✅ vendor-documents bucket is empty - safe to delete!';
        RAISE NOTICE '====================================================================';
    END IF;
END $$;

-- Step 8: Delete old vendor-documents bucket (only if empty)
-- This will fail safely if bucket still has files
DELETE FROM storage.buckets 
WHERE id = 'vendor-documents'
  AND NOT EXISTS (
    SELECT 1 FROM storage.objects 
    WHERE bucket_id = 'vendor-documents'
  );

-- Step 9: Display final summary
DO $$
DECLARE
    old_bucket_exists BOOLEAN;
BEGIN
    -- Check if old bucket still exists
    SELECT EXISTS(
        SELECT 1 FROM storage.buckets WHERE id = 'vendor-documents'
    ) INTO old_bucket_exists;
    
    RAISE NOTICE '====================================================================';
    RAISE NOTICE 'BUCKET RESTRUCTURE MIGRATION COMPLETED';
    RAISE NOTICE '====================================================================';
    RAISE NOTICE 'New bucket structure:';
    RAISE NOTICE '  ✅ vendor-licenses (for business licenses)';
    RAISE NOTICE '  ✅ vendor-insurance (for insurance certificates)';
    RAISE NOTICE '  ✅ vendor-portfolio (for portfolio images)';
    RAISE NOTICE '  ✅ vendor-tax-forms (NEW - for tax forms)';
    RAISE NOTICE '  ✅ vendor-additional-documents (NEW - for additional documents)';
    RAISE NOTICE '';
    
    IF old_bucket_exists THEN
        RAISE NOTICE '⚠️  Old vendor-documents bucket still exists (has files or dependencies)';
        RAISE NOTICE '   Move files manually, then run this script again to delete it';
    ELSE
        RAISE NOTICE '✅ Old vendor-documents bucket has been deleted successfully';
    END IF;
    
    RAISE NOTICE '====================================================================';
END $$;


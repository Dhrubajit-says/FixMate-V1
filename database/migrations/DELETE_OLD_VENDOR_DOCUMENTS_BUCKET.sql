-- ====================================================================
-- DELETE OLD VENDOR-DOCUMENTS BUCKET
-- ====================================================================
-- This script safely deletes the old vendor-documents bucket after
-- all files have been migrated to the new dedicated buckets.
--
-- SAFETY FEATURES:
-- - Checks if bucket has files before deleting
-- - Will NOT delete if files still exist
-- - Provides clear feedback on what needs to be done
-- ====================================================================

-- Check if bucket exists and has files
DO $$
DECLARE
    bucket_exists BOOLEAN;
    file_count INTEGER;
BEGIN
    -- Check if bucket exists
    SELECT EXISTS(
        SELECT 1 FROM storage.buckets WHERE id = 'vendor-documents'
    ) INTO bucket_exists;
    
    IF NOT bucket_exists THEN
        RAISE NOTICE '====================================================================';
        RAISE NOTICE '✅ vendor-documents bucket does not exist - already deleted!';
        RAISE NOTICE '====================================================================';
        RETURN;
    END IF;
    
    -- Count files in bucket
    SELECT COUNT(*) INTO file_count
    FROM storage.objects
    WHERE bucket_id = 'vendor-documents';
    
    RAISE NOTICE '====================================================================';
    RAISE NOTICE 'VENDOR-DOCUMENTS BUCKET STATUS';
    RAISE NOTICE '====================================================================';
    RAISE NOTICE 'Bucket exists: Yes';
    RAISE NOTICE 'Files in bucket: %', file_count;
    RAISE NOTICE '';
    
    IF file_count > 0 THEN
        RAISE NOTICE '⚠️  CANNOT DELETE - Bucket still contains % files!', file_count;
        RAISE NOTICE '';
        RAISE NOTICE 'Action Required:';
        RAISE NOTICE '  1. Go to Supabase Dashboard → Storage → vendor-documents';
        RAISE NOTICE '  2. Move all files from tax_forms/* to vendor-tax-forms bucket';
        RAISE NOTICE '  3. Move all files from additional_documents/* to vendor-additional-documents bucket';
        RAISE NOTICE '  4. Verify all files are moved (bucket should be empty)';
        RAISE NOTICE '  5. Run this script again';
        RAISE NOTICE '';
        RAISE NOTICE 'TIP: You can also manually delete the bucket in Supabase Dashboard after moving files';
    ELSE
        RAISE NOTICE '✅ Bucket is empty - safe to delete!';
        RAISE NOTICE 'Proceeding with deletion...';
    END IF;
    
    RAISE NOTICE '====================================================================';
END $$;

-- Delete bucket only if it's empty
DELETE FROM storage.buckets 
WHERE id = 'vendor-documents'
  AND NOT EXISTS (
    SELECT 1 FROM storage.objects 
    WHERE bucket_id = 'vendor-documents'
  );

-- Verify deletion
DO $$
DECLARE
    bucket_exists BOOLEAN;
BEGIN
    SELECT EXISTS(
        SELECT 1 FROM storage.buckets WHERE id = 'vendor-documents'
    ) INTO bucket_exists;
    
    RAISE NOTICE '';
    RAISE NOTICE '====================================================================';
    RAISE NOTICE 'DELETION RESULT';
    RAISE NOTICE '====================================================================';
    
    IF bucket_exists THEN
        RAISE NOTICE '❌ Bucket still exists - deletion failed (bucket has files or dependencies)';
        RAISE NOTICE 'Please move all files manually and try again';
    ELSE
        RAISE NOTICE '✅ SUCCESS! vendor-documents bucket has been deleted';
        RAISE NOTICE '';
        RAISE NOTICE 'Your new bucket structure:';
        RAISE NOTICE '  ✅ vendor-licenses';
        RAISE NOTICE '  ✅ vendor-insurance';
        RAISE NOTICE '  ✅ vendor-portfolio';
        RAISE NOTICE '  ✅ vendor-tax-forms';
        RAISE NOTICE '  ✅ vendor-additional-documents';
    END IF;
    
    RAISE NOTICE '====================================================================';
END $$;

-- Display current bucket list
SELECT 
    id AS bucket_name,
    public AS is_public,
    created_at,
    (SELECT COUNT(*) FROM storage.objects WHERE bucket_id = storage.buckets.id) AS file_count
FROM storage.buckets
WHERE id LIKE 'vendor-%'
ORDER BY id;


-- ====================================================================
-- QUICK FIX: CREATE NEW BUCKETS
-- ====================================================================
-- Run this in Supabase SQL Editor to immediately fix the 404 error
-- ====================================================================

-- Create the new buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-tax-forms', 'vendor-tax-forms', false),
    ('vendor-additional-documents', 'vendor-additional-documents', false)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- Update storage policies to include new buckets
DROP POLICY IF EXISTS "Vendor documents are accessible by admins" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload vendor documents during application" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete vendor documents" ON storage.objects;

-- Recreate policies with new buckets
CREATE POLICY "Vendor documents are accessible by admins" ON storage.objects
    FOR SELECT USING (
        bucket_id IN ('vendor-licenses', 'vendor-insurance', 'vendor-tax-forms', 'vendor-additional-documents') AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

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

-- Verify buckets were created
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE id IN ('vendor-tax-forms', 'vendor-additional-documents')
ORDER BY id;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '====================================================================';
    RAISE NOTICE '✅ SUCCESS! New buckets created:';
    RAISE NOTICE '  ✅ vendor-tax-forms';
    RAISE NOTICE '  ✅ vendor-additional-documents';
    RAISE NOTICE '';
    RAISE NOTICE 'The 404 error should now be fixed!';
    RAISE NOTICE 'You can now upload tax forms and additional documents.';
    RAISE NOTICE '====================================================================';
END $$;


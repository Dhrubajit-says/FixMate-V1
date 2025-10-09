-- ====================================================================
-- QUICK CREATE NEW BUCKETS - FIXED VERSION
-- ====================================================================
-- This script creates the new buckets needed for the restructure
-- Run this in Supabase SQL Editor to fix the 404 errors immediately
-- ====================================================================

-- Step 1: Create new buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-tax-forms', 'vendor-tax-forms', false),
    ('vendor-additional-documents', 'vendor-additional-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Step 2: Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Admins can access tax forms" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload tax forms" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update tax forms" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete tax forms" ON storage.objects;
DROP POLICY IF EXISTS "Admins can access additional documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload additional documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update additional documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete additional documents" ON storage.objects;

-- Step 3: Create policies for vendor-tax-forms bucket
CREATE POLICY "Admins can access tax forms" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'vendor-tax-forms' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Anyone can upload tax forms" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'vendor-tax-forms');

CREATE POLICY "Admins can update tax forms" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'vendor-tax-forms' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can delete tax forms" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'vendor-tax-forms' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Step 4: Create policies for vendor-additional-documents bucket
CREATE POLICY "Admins can access additional documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'vendor-additional-documents' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Anyone can upload additional documents" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'vendor-additional-documents');

CREATE POLICY "Admins can update additional documents" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'vendor-additional-documents' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can delete additional documents" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'vendor-additional-documents' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Step 5: Verify buckets were created
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE id IN ('vendor-tax-forms', 'vendor-additional-documents')
ORDER BY id;

-- Step 6: Show success message
DO $$
BEGIN
    RAISE NOTICE '====================================================================';
    RAISE NOTICE '✅ SUCCESS! New buckets created:';
    RAISE NOTICE '   - vendor-tax-forms';
    RAISE NOTICE '   - vendor-additional-documents';
    RAISE NOTICE '';
    RAISE NOTICE 'Storage policies have been configured.';
    RAISE NOTICE 'Your app should now work without 404 errors!';
    RAISE NOTICE '====================================================================';
END $$;


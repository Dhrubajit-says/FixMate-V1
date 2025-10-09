-- ====================================================================
-- CREATE ALL REQUIRED STORAGE BUCKETS
-- ====================================================================
-- This script creates all buckets needed for FixMate to work properly
-- Run this FIRST to ensure no 404 bucket errors occur
-- ====================================================================

-- Step 1: Create all required buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-licenses', 'vendor-licenses', false),
    ('vendor-insurance', 'vendor-insurance', false),
    ('vendor-portfolio', 'vendor-portfolio', true),
    ('vendor-documents', 'vendor-documents', false)  -- For backward compatibility
ON CONFLICT (id) DO NOTHING;

-- Step 2: Drop all existing policies to avoid conflicts
DROP POLICY IF EXISTS "Vendor licenses accessible by admins" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload vendor licenses" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update vendor licenses" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete vendor licenses" ON storage.objects;

DROP POLICY IF EXISTS "Vendor insurance accessible by admins" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload vendor insurance" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update vendor insurance" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete vendor insurance" ON storage.objects;

DROP POLICY IF EXISTS "Vendor portfolio images publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload vendor portfolio" ON storage.objects;

DROP POLICY IF EXISTS "Admins can access vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete vendor documents" ON storage.objects;

-- Step 3: Create policies for vendor-licenses
CREATE POLICY "Vendor licenses accessible by admins" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'vendor-licenses' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Anyone can upload vendor licenses" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'vendor-licenses');

CREATE POLICY "Admins can update vendor licenses" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'vendor-licenses' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can delete vendor licenses" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'vendor-licenses' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Step 4: Create policies for vendor-insurance
CREATE POLICY "Vendor insurance accessible by admins" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'vendor-insurance' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Anyone can upload vendor insurance" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'vendor-insurance');

CREATE POLICY "Admins can update vendor insurance" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'vendor-insurance' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can delete vendor insurance" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'vendor-insurance' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Step 5: Create policies for vendor-portfolio (PUBLIC)
CREATE POLICY "Vendor portfolio images publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'vendor-portfolio');

CREATE POLICY "Anyone can upload vendor portfolio" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'vendor-portfolio');

-- Step 6: Create policies for vendor-documents (backward compatibility)
CREATE POLICY "Admins can access vendor documents" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'vendor-documents' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Anyone can upload vendor documents" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'vendor-documents');

CREATE POLICY "Admins can update vendor documents" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'vendor-documents' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can delete vendor documents" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'vendor-documents' AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Step 7: Verify all buckets were created
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE id IN ('vendor-licenses', 'vendor-insurance', 'vendor-portfolio', 'vendor-documents')
ORDER BY id;

-- Step 8: Success message
DO $$
DECLARE
    bucket_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO bucket_count
    FROM storage.buckets
    WHERE id IN ('vendor-licenses', 'vendor-insurance', 'vendor-portfolio', 'vendor-documents');
    
    RAISE NOTICE '====================================================================';
    RAISE NOTICE '✅ SUCCESS! All % required buckets created:', bucket_count;
    RAISE NOTICE '   - vendor-licenses (for business licenses)';
    RAISE NOTICE '   - vendor-insurance (for insurance certificates)';
    RAISE NOTICE '   - vendor-portfolio (for portfolio images - PUBLIC)';
    RAISE NOTICE '   - vendor-documents (for tax forms & additional documents)';
    RAISE NOTICE '';
    RAISE NOTICE 'All storage policies configured successfully!';
    RAISE NOTICE 'Your app should now work without any 404 bucket errors!';
    RAISE NOTICE '====================================================================';
END $$;


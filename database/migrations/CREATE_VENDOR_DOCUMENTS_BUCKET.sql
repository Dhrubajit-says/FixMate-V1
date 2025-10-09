-- ====================================================================
-- CREATE VENDOR-DOCUMENTS BUCKET (COMPATIBILITY)
-- ====================================================================
-- This creates the old vendor-documents bucket for backward compatibility
-- Run this if you're getting 404 errors for tax_forms or additional_documents
-- ====================================================================

-- Create vendor-documents bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-documents', 'vendor-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can access vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete vendor documents" ON storage.objects;

-- Create policies for vendor-documents bucket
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

-- Verify bucket was created
SELECT id, name, public, created_at 
FROM storage.buckets 
WHERE id = 'vendor-documents';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '====================================================================';
    RAISE NOTICE '✅ vendor-documents bucket created successfully!';
    RAISE NOTICE 'This bucket will be used for tax_forms and additional_documents';
    RAISE NOTICE 'until you migrate to the new bucket structure.';
    RAISE NOTICE '====================================================================';
END $$;


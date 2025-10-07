-- FixMate Storage Buckets Setup
-- Run this script in your Supabase SQL Editor to create the required storage buckets

-- Create storage buckets for vendor documents with proper organization
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-documents', 'vendor-documents', false),
    ('vendor-portfolio', 'vendor-portfolio', true),
    ('vendor-licenses', 'vendor-licenses', false),
    ('vendor-insurance', 'vendor-insurance', false)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- Create storage policies for vendor documents with security
CREATE POLICY "Vendor documents are accessible by admins" ON storage.objects
    FOR SELECT USING (
        bucket_id IN ('vendor-documents', 'vendor-licenses', 'vendor-insurance') AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Vendor portfolio images are publicly accessible" ON storage.objects
    FOR SELECT USING (bucket_id = 'vendor-portfolio');

CREATE POLICY "Anyone can upload vendor documents during application" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id IN ('vendor-documents', 'vendor-portfolio', 'vendor-licenses', 'vendor-insurance'));

CREATE POLICY "Admins can update vendor documents" ON storage.objects
    FOR UPDATE USING (
        bucket_id IN ('vendor-documents', 'vendor-licenses', 'vendor-insurance') AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can delete vendor documents" ON storage.objects
    FOR DELETE USING (
        bucket_id IN ('vendor-documents', 'vendor-licenses', 'vendor-insurance') AND
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Verify buckets were created
SELECT id, name, public, created_at FROM storage.buckets 
WHERE id IN ('vendor-documents', 'vendor-portfolio', 'vendor-licenses', 'vendor-insurance')
ORDER BY id;

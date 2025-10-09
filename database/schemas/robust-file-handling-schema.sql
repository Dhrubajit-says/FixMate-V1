-- Robust File Handling Schema
-- Implements the standard solution for file uploads with proper database references

-- Create vendor_document_files table to store file references
CREATE TABLE IF NOT EXISTS vendor_document_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Application reference
    application_id UUID REFERENCES vendor_applications(id) ON DELETE CASCADE,
    
    -- File identification
    document_type VARCHAR(50) NOT NULL CHECK (document_type IN (
        'business_license', 
        'insurance_certificate', 
        'tax_forms', 
        'portfolio_image', 
        'additional_document'
    )),
    file_key VARCHAR(500) NOT NULL, -- Unique file key: vendorId/documentType/timestamp_originalName.ext
    file_name VARCHAR(255) NOT NULL, -- Generated unique filename
    original_name VARCHAR(255) NOT NULL, -- Original filename from user
    
    -- File metadata
    file_url TEXT NOT NULL, -- Public URL or signed URL
    bucket_name VARCHAR(100) NOT NULL, -- Supabase bucket name
    file_size BIGINT NOT NULL, -- File size in bytes
    content_type VARCHAR(100) NOT NULL, -- MIME type
    
    -- Upload metadata
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb, -- Additional metadata
    
    -- Versioning support
    version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true, -- For soft deletion
    
    -- Constraints
    UNIQUE(application_id, document_type, file_key)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_application_id ON vendor_document_files(application_id);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_document_type ON vendor_document_files(document_type);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_file_key ON vendor_document_files(file_key);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_uploaded_at ON vendor_document_files(uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_active ON vendor_document_files(is_active) WHERE is_active = true;

-- Create composite index for efficient queries
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_app_type_active ON vendor_document_files(application_id, document_type, is_active);

-- Enable Row Level Security
ALTER TABLE vendor_document_files ENABLE ROW LEVEL SECURITY;

-- Create policies for vendor_document_files
-- Allow admins to view all file references
CREATE POLICY "Admins can view all vendor document files" ON vendor_document_files
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Allow admins to insert file references
CREATE POLICY "Admins can insert vendor document files" ON vendor_document_files
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Allow admins to update file references
CREATE POLICY "Admins can update vendor document files" ON vendor_document_files
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Allow admins to delete file references
CREATE POLICY "Admins can delete vendor document files" ON vendor_document_files
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Allow public to insert file references during application submission
CREATE POLICY "Anyone can create vendor document files during application" ON vendor_document_files
    FOR INSERT WITH CHECK (true);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_vendor_document_files_updated_at 
    BEFORE UPDATE ON vendor_document_files 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create view for active file references
CREATE OR REPLACE VIEW active_vendor_document_files AS
SELECT 
    vdf.*,
    va.company_name,
    va.contact_person_name,
    va.primary_email
FROM vendor_document_files vdf
JOIN vendor_applications va ON vdf.application_id = va.id
WHERE vdf.is_active = true
ORDER BY vdf.uploaded_at DESC;

-- Create view for file statistics
CREATE OR REPLACE VIEW vendor_document_file_stats AS
SELECT 
    document_type,
    COUNT(*) as total_files,
    COUNT(*) FILTER (WHERE is_active = true) as active_files,
    COUNT(*) FILTER (WHERE is_active = false) as inactive_files,
    SUM(file_size) as total_size_bytes,
    AVG(file_size) as avg_file_size_bytes,
    MIN(uploaded_at) as oldest_file,
    MAX(uploaded_at) as newest_file
FROM vendor_document_files
GROUP BY document_type
ORDER BY document_type;

-- Create function to get latest file for each document type per application
CREATE OR REPLACE FUNCTION get_latest_application_files(application_uuid UUID)
RETURNS TABLE (
    document_type VARCHAR(50),
    file_key VARCHAR(500),
    file_name VARCHAR(255),
    original_name VARCHAR(255),
    file_url TEXT,
    bucket_name VARCHAR(100),
    file_size BIGINT,
    content_type VARCHAR(100),
    uploaded_at TIMESTAMP WITH TIME ZONE,
    version INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT ON (vdf.document_type)
        vdf.document_type,
        vdf.file_key,
        vdf.file_name,
        vdf.original_name,
        vdf.file_url,
        vdf.bucket_name,
        vdf.file_size,
        vdf.content_type,
        vdf.uploaded_at,
        vdf.version
    FROM vendor_document_files vdf
    WHERE vdf.application_id = application_uuid
    AND vdf.is_active = true
    ORDER BY vdf.document_type, vdf.uploaded_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_latest_application_files(UUID) TO anon, authenticated;

-- Create storage buckets if they don't exist (with proper organization)
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-licenses', 'vendor-licenses', false),
    ('vendor-insurance', 'vendor-insurance', false),
    ('vendor-portfolio', 'vendor-portfolio', true),
    ('vendor-tax-forms', 'vendor-tax-forms', false),
    ('vendor-additional-documents', 'vendor-additional-documents', false)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- Update storage policies for better security
DROP POLICY IF EXISTS "Vendor documents are accessible by admins" ON storage.objects;
DROP POLICY IF EXISTS "Vendor portfolio images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload vendor documents during application" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update vendor documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete vendor documents" ON storage.objects;

-- Create new storage policies with better security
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
    FOR INSERT WITH CHECK (bucket_id IN ('vendor-licenses', 'vendor-insurance', 'vendor-portfolio', 'vendor-tax-forms', 'vendor-additional-documents'));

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

-- Add comments for documentation
COMMENT ON TABLE vendor_document_files IS 'Stores references to vendor application documents with unique file keys and proper versioning';
COMMENT ON COLUMN vendor_document_files.file_key IS 'Unique file key following pattern: vendorId/documentType/timestamp_originalName.ext';
COMMENT ON COLUMN vendor_document_files.document_type IS 'Type of document: business_license, insurance_certificate, tax_forms, portfolio_image, additional_document';
COMMENT ON COLUMN vendor_document_files.is_active IS 'Soft deletion flag - false means file is deleted but reference remains for audit';
COMMENT ON VIEW active_vendor_document_files IS 'View of active file references with application details';
COMMENT ON VIEW vendor_document_file_stats IS 'Statistics about file uploads by document type';
COMMENT ON FUNCTION get_latest_application_files IS 'Returns the latest file for each document type for a given application';

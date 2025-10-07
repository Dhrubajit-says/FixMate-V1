-- Fix Schema Issues for FixMate Application
-- This script addresses the warnings and errors in the application

-- 1. First, let's ensure the vendor_document_files table exists
-- (This should already exist from robust-file-handling-schema.sql, but let's make sure)

-- Create vendor_document_files table if it doesn't exist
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
    file_key VARCHAR(500) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    
    -- File metadata
    file_url TEXT NOT NULL,
    bucket_name VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    
    -- Upload metadata
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Versioning support
    version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    
    -- Constraints
    UNIQUE(application_id, document_type, file_key)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_application_id ON vendor_document_files(application_id);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_document_type ON vendor_document_files(document_type);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_file_key ON vendor_document_files(file_key);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_uploaded_at ON vendor_document_files(uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_active ON vendor_document_files(is_active) WHERE is_active = true;

-- Enable Row Level Security
ALTER TABLE vendor_document_files ENABLE ROW LEVEL SECURITY;

-- Create policies for vendor_document_files
CREATE POLICY "Admins can view all vendor document files" ON vendor_document_files
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can insert vendor document files" ON vendor_document_files
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Anyone can create vendor document files during application" ON vendor_document_files
    FOR INSERT WITH CHECK (true);

-- 2. Fix the additional_documents column issue
-- The column exists as JSONB, but we need to ensure it's properly handled

-- Update the vendor_applications table to ensure additional_documents is properly configured
ALTER TABLE vendor_applications 
ALTER COLUMN additional_documents SET DEFAULT '[]'::jsonb;

-- 3. Create a function to handle JSONB array operations safely
CREATE OR REPLACE FUNCTION safe_jsonb_array_append(
    target_column JSONB,
    new_value TEXT
) RETURNS JSONB AS $$
BEGIN
    -- If the column is null, initialize it as an empty array
    IF target_column IS NULL THEN
        RETURN '[]'::jsonb;
    END IF;
    
    -- If it's already an array, append the new value
    IF jsonb_typeof(target_column) = 'array' THEN
        RETURN target_column || to_jsonb(new_value);
    END IF;
    
    -- If it's not an array, create a new array with the value
    RETURN '[]'::jsonb || to_jsonb(new_value);
END;
$$ LANGUAGE plpgsql;

-- 4. Create a view to help with application data retrieval
CREATE OR REPLACE VIEW vendor_applications_with_files AS
SELECT 
    va.*,
    -- Get file references from vendor_document_files table
    COALESCE(
        (SELECT jsonb_agg(
            jsonb_build_object(
                'file_key', vdf.file_key,
                'file_name', vdf.file_name,
                'file_url', vdf.file_url,
                'document_type', vdf.document_type,
                'uploaded_at', vdf.uploaded_at
            )
        )
        FROM vendor_document_files vdf 
        WHERE vdf.application_id = va.id 
        AND vdf.is_active = true
        AND vdf.document_type = 'business_license'
        ), '[]'::jsonb
    ) as business_license_files,
    
    COALESCE(
        (SELECT jsonb_agg(
            jsonb_build_object(
                'file_key', vdf.file_key,
                'file_name', vdf.file_name,
                'file_url', vdf.file_url,
                'document_type', vdf.document_type,
                'uploaded_at', vdf.uploaded_at
            )
        )
        FROM vendor_document_files vdf 
        WHERE vdf.application_id = va.id 
        AND vdf.is_active = true
        AND vdf.document_type = 'insurance_certificate'
        ), '[]'::jsonb
    ) as insurance_certificate_files,
    
    COALESCE(
        (SELECT jsonb_agg(
            jsonb_build_object(
                'file_key', vdf.file_key,
                'file_name', vdf.file_name,
                'file_url', vdf.file_url,
                'document_type', vdf.document_type,
                'uploaded_at', vdf.uploaded_at
            )
        )
        FROM vendor_document_files vdf 
        WHERE vdf.application_id = va.id 
        AND vdf.is_active = true
        AND vdf.document_type = 'tax_forms'
        ), '[]'::jsonb
    ) as tax_forms_files,
    
    COALESCE(
        (SELECT jsonb_agg(
            jsonb_build_object(
                'file_key', vdf.file_key,
                'file_name', vdf.file_name,
                'file_url', vdf.file_url,
                'document_type', vdf.document_type,
                'uploaded_at', vdf.uploaded_at
            )
        )
        FROM vendor_document_files vdf 
        WHERE vdf.application_id = va.id 
        AND vdf.is_active = true
        AND vdf.document_type = 'portfolio_image'
        ), '[]'::jsonb
    ) as portfolio_images_files,
    
    COALESCE(
        (SELECT jsonb_agg(
            jsonb_build_object(
                'file_key', vdf.file_key,
                'file_name', vdf.file_name,
                'file_url', vdf.file_url,
                'document_type', vdf.document_type,
                'uploaded_at', vdf.uploaded_at
            )
        )
        FROM vendor_document_files vdf 
        WHERE vdf.application_id = va.id 
        AND vdf.is_active = true
        AND vdf.document_type = 'additional_document'
        ), '[]'::jsonb
    ) as additional_documents_files

FROM vendor_applications va;

-- 5. Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION safe_jsonb_array_append(JSONB, TEXT) TO anon, authenticated;

-- 6. Create a function to refresh the schema cache (if needed)
CREATE OR REPLACE FUNCTION refresh_schema_cache()
RETURNS void AS $$
BEGIN
    -- This function can be called to refresh the schema cache
    -- if there are issues with column detection
    PERFORM pg_notify('schema_refresh', 'Schema cache refresh requested');
END;
$$ LANGUAGE plpgsql;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION refresh_schema_cache() TO anon, authenticated;

-- 7. Add comments for documentation
COMMENT ON TABLE vendor_document_files IS 'Stores references to vendor application documents with unique file keys and proper versioning';
COMMENT ON FUNCTION safe_jsonb_array_append IS 'Safely appends values to JSONB arrays, handling null cases';
COMMENT ON VIEW vendor_applications_with_files IS 'Enhanced view of vendor applications with file references from vendor_document_files table';
COMMENT ON FUNCTION refresh_schema_cache IS 'Refreshes the schema cache to resolve column detection issues';

-- PRODUCTION-GRADE DATABASE MIGRATION
-- This script ensures your Supabase database has all required columns
-- Run this in your Supabase SQL Editor to fix all schema issues

-- Step 1: Add all missing columns to vendor_applications table
DO $$ 
BEGIN
    -- Add missing business information columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'business_size'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN business_size VARCHAR(50);
    END IF;
    
    -- Add missing contact columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'secondary_phone'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN secondary_phone VARCHAR(20);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'secondary_email'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN secondary_email VARCHAR(255);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'country'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN country VARCHAR(100) DEFAULT 'United States';
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'social_media'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN social_media JSONB DEFAULT '{}'::jsonb;
    END IF;
    
    -- Add missing service detail columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'service_radius'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN service_radius INTEGER;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'minimum_job_value'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN minimum_job_value DECIMAL(10,2);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'maximum_job_value'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN maximum_job_value DECIMAL(10,2);
    END IF;
    
    -- Add missing financial columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'bonding_amount'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN bonding_amount VARCHAR(50);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'bonding_provider'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN bonding_provider VARCHAR(255);
    END IF;
    
    -- Add missing document columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'business_license_expiry'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN business_license_expiry DATE;
    END IF;
    
    -- Add missing admin review columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'reviewed_by'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN reviewed_by UUID;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'reviewed_at'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN reviewed_at TIMESTAMP WITH TIME ZONE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'review_score'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN review_score INTEGER CHECK (review_score >= 1 AND review_score <= 10);
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'review_criteria'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN review_criteria JSONB DEFAULT '{}'::jsonb;
    END IF;
    
    -- Add missing compliance columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'background_check_status'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN background_check_status VARCHAR(20) DEFAULT 'pending';
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'background_check_date'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN background_check_date TIMESTAMP WITH TIME ZONE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'license_verification_status'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN license_verification_status VARCHAR(20) DEFAULT 'pending';
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'license_verification_date'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN license_verification_date TIMESTAMP WITH TIME ZONE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'insurance_verification_status'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN insurance_verification_status VARCHAR(20) DEFAULT 'pending';
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'insurance_verification_date'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN insurance_verification_date TIMESTAMP WITH TIME ZONE;
    END IF;
    
    -- Add missing communication columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'last_contact_date'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN last_contact_date TIMESTAMP WITH TIME ZONE;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'contact_attempts'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN contact_attempts INTEGER DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'communication_log'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN communication_log JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    -- Add missing application metadata columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'application_data'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN application_data JSONB DEFAULT '{}'::jsonb;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'ip_address'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN ip_address INET;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'user_agent'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN user_agent TEXT;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'source'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN source VARCHAR(100) DEFAULT 'website';
    END IF;
    
    -- Add missing priority column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'priority'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent'));
    END IF;
    
    -- Add missing status options
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'status'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'needs_info', 'on_hold'));
    ELSE
        -- Update existing status column to include new statuses
        ALTER TABLE vendor_applications 
        DROP CONSTRAINT IF EXISTS vendor_applications_status_check;
        
        ALTER TABLE vendor_applications 
        ADD CONSTRAINT vendor_applications_status_check 
        CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'needs_info', 'on_hold'));
    END IF;
    
    -- Add missing JSONB columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'services_offered'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN services_offered JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'service_areas'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN service_areas JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'specializations'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN specializations JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'certifications'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN certifications JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'working_hours'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN working_hours JSONB DEFAULT '{}'::jsonb;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'portfolio_images'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN portfolio_images JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'additional_documents'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN additional_documents JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'references'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN "references" JSONB DEFAULT '[]'::jsonb;
    END IF;
    
    -- Add missing admin columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'admin_notes'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN admin_notes TEXT;
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'admin_feedback'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN admin_feedback TEXT;
    END IF;
    
    RAISE NOTICE 'All missing columns have been added to vendor_applications table';
END $$;

-- Step 2: Create vendor_document_files table if it doesn't exist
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

-- Step 3: Create all necessary indexes
CREATE INDEX IF NOT EXISTS idx_vendor_applications_status ON vendor_applications(status);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_created_at ON vendor_applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_primary_email ON vendor_applications(primary_email);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_company_name ON vendor_applications(company_name);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_priority ON vendor_applications(priority);

CREATE INDEX IF NOT EXISTS idx_vendor_document_files_application_id ON vendor_document_files(application_id);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_document_type ON vendor_document_files(document_type);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_file_key ON vendor_document_files(file_key);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_uploaded_at ON vendor_document_files(uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendor_document_files_active ON vendor_document_files(is_active) WHERE is_active = true;

-- Step 4: Enable Row Level Security
ALTER TABLE vendor_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_document_files ENABLE ROW LEVEL SECURITY;

-- Step 5: Create RLS policies (handle existing policies gracefully)
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can view all vendor applications" ON vendor_applications;
DROP POLICY IF EXISTS "Admins can update vendor applications" ON vendor_applications;
DROP POLICY IF EXISTS "Anyone can create vendor applications" ON vendor_applications;
DROP POLICY IF EXISTS "Admins can view all vendor document files" ON vendor_document_files;
DROP POLICY IF EXISTS "Admins can insert vendor document files" ON vendor_document_files;
DROP POLICY IF EXISTS "Anyone can create vendor document files during application" ON vendor_document_files;
DROP POLICY IF EXISTS "Admins can update vendor document files" ON vendor_document_files;
DROP POLICY IF EXISTS "Admins can delete vendor document files" ON vendor_document_files;

-- Create new policies
CREATE POLICY "Admins can view all vendor applications" ON vendor_applications
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can update vendor applications" ON vendor_applications
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Anyone can create vendor applications" ON vendor_applications
    FOR INSERT WITH CHECK (true);

-- File references policies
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

CREATE POLICY "Admins can update vendor document files" ON vendor_document_files
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Admins can delete vendor document files" ON vendor_document_files
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

CREATE POLICY "Anyone can create vendor document files during application" ON vendor_document_files
    FOR INSERT WITH CHECK (true);

-- Step 6: Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
DROP TRIGGER IF EXISTS update_vendor_applications_updated_at ON vendor_applications;
CREATE TRIGGER update_vendor_applications_updated_at 
    BEFORE UPDATE ON vendor_applications 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_vendor_document_files_updated_at ON vendor_document_files;
CREATE TRIGGER update_vendor_document_files_updated_at 
    BEFORE UPDATE ON vendor_document_files 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Step 7: Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Step 8: Update existing data to have proper defaults
UPDATE vendor_applications 
SET 
    additional_documents = COALESCE(additional_documents, '[]'::jsonb),
    portfolio_images = COALESCE(portfolio_images, '[]'::jsonb),
    "references" = COALESCE("references", '[]'::jsonb),
    services_offered = COALESCE(services_offered, '[]'::jsonb),
    service_areas = COALESCE(service_areas, '[]'::jsonb),
    specializations = COALESCE(specializations, '[]'::jsonb),
    certifications = COALESCE(certifications, '[]'::jsonb),
    working_hours = COALESCE(working_hours, '{}'::jsonb),
    social_media = COALESCE(social_media, '{}'::jsonb),
    application_data = COALESCE(application_data, '{}'::jsonb),
    review_criteria = COALESCE(review_criteria, '{}'::jsonb),
    communication_log = COALESCE(communication_log, '[]'::jsonb)
WHERE 
    additional_documents IS NULL OR 
    portfolio_images IS NULL OR 
    "references" IS NULL OR
    services_offered IS NULL OR
    service_areas IS NULL OR
    specializations IS NULL OR
    certifications IS NULL OR
    working_hours IS NULL OR
    social_media IS NULL OR
    application_data IS NULL OR
    review_criteria IS NULL OR
    communication_log IS NULL;

-- Step 9: Create production-grade views
CREATE OR REPLACE VIEW admin_dashboard_stats AS
SELECT 
    COUNT(*) as total_applications,
    COUNT(*) FILTER (WHERE status = 'pending') as pending_applications,
    COUNT(*) FILTER (WHERE status = 'under_review') as under_review_applications,
    COUNT(*) FILTER (WHERE status = 'approved') as approved_applications,
    COUNT(*) FILTER (WHERE status = 'rejected') as rejected_applications,
    COUNT(*) FILTER (WHERE status = 'needs_info') as needs_info_applications,
    COUNT(*) FILTER (WHERE status = 'on_hold') as on_hold_applications,
    COUNT(*) FILTER (WHERE priority = 'urgent') as urgent_applications,
    COUNT(*) FILTER (WHERE priority = 'high') as high_priority_applications,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days') as applications_this_week,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') as applications_this_month,
    COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours') as applications_today,
    AVG(review_score) FILTER (WHERE review_score IS NOT NULL) as average_review_score,
    COUNT(*) FILTER (WHERE background_check_status = 'completed') as background_checks_completed,
    COUNT(*) FILTER (WHERE license_verification_status = 'verified') as licenses_verified,
    COUNT(*) FILTER (WHERE insurance_verification_status = 'verified') as insurance_verified
FROM vendor_applications;

-- Step 10: Final verification
DO $$
DECLARE
    missing_columns TEXT[] := ARRAY[]::TEXT[];
    col TEXT;
    required_columns TEXT[] := ARRAY[
        'bonding_amount', 'bonding_provider', 'business_size', 'secondary_phone',
        'secondary_email', 'country', 'social_media', 'service_radius',
        'minimum_job_value', 'maximum_job_value', 'business_license_expiry',
        'reviewed_by', 'reviewed_at', 'review_score', 'review_criteria',
        'background_check_status', 'background_check_date', 'license_verification_status',
        'license_verification_date', 'insurance_verification_status', 'insurance_verification_date',
        'last_contact_date', 'contact_attempts', 'communication_log',
        'application_data', 'ip_address', 'user_agent', 'source', 'priority',
        'services_offered', 'service_areas', 'specializations', 'certifications',
        'working_hours', 'portfolio_images', 'additional_documents', 'references',
        'admin_notes', 'admin_feedback'
    ];
BEGIN
    FOREACH col IN ARRAY required_columns
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'vendor_applications' 
            AND column_name = col
        ) THEN
            missing_columns := array_append(missing_columns, col);
        END IF;
    END LOOP;
    
    IF array_length(missing_columns, 1) > 0 THEN
        RAISE EXCEPTION 'Missing columns: %', array_to_string(missing_columns, ', ');
    ELSE
        RAISE NOTICE 'SUCCESS: All required columns exist in vendor_applications table';
    END IF;
END $$;

-- Final success message
SELECT 'PRODUCTION DATABASE MIGRATION COMPLETED SUCCESSFULLY!' as status;

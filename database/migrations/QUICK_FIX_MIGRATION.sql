-- QUICK FIX MIGRATION - Handles all edge cases gracefully
-- This script fixes the schema issues without conflicts

-- Step 1: Add missing columns safely
DO $$ 
BEGIN
    -- Add bonding columns (the ones causing the error)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'bonding_amount'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN bonding_amount VARCHAR(50);
        RAISE NOTICE 'Added bonding_amount column';
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'bonding_provider'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN bonding_provider VARCHAR(255);
        RAISE NOTICE 'Added bonding_provider column';
    END IF;
    
    -- Add other critical missing columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'business_size'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN business_size VARCHAR(50);
    END IF;
    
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
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'business_license_expiry'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN business_license_expiry DATE;
    END IF;
    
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
    
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'vendor_applications' 
        AND column_name = 'priority'
    ) THEN
        ALTER TABLE vendor_applications 
        ADD COLUMN priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent'));
    END IF;
    
    -- Add JSONB columns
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
    
    RAISE NOTICE 'All missing columns have been added successfully!';
END $$;

-- Step 2: Create vendor_document_files table if it doesn't exist
CREATE TABLE IF NOT EXISTS vendor_document_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    application_id UUID REFERENCES vendor_applications(id) ON DELETE CASCADE,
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
    file_url TEXT NOT NULL,
    bucket_name VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb,
    version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(application_id, document_type, file_key)
);

-- Step 3: Create indexes safely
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

-- Step 4: Enable RLS safely
ALTER TABLE vendor_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_document_files ENABLE ROW LEVEL SECURITY;

-- Step 5: Create policies safely (drop existing first)
DO $$
BEGIN
    -- Drop existing policies
    DROP POLICY IF EXISTS "Admins can view all vendor applications" ON vendor_applications;
    DROP POLICY IF EXISTS "Admins can update vendor applications" ON vendor_applications;
    DROP POLICY IF EXISTS "Anyone can create vendor applications" ON vendor_applications;
    DROP POLICY IF EXISTS "Admins can view all vendor document files" ON vendor_document_files;
    DROP POLICY IF EXISTS "Admins can insert vendor document files" ON vendor_document_files;
    DROP POLICY IF EXISTS "Anyone can create vendor document files during application" ON vendor_document_files;
    DROP POLICY IF EXISTS "Admins can update vendor document files" ON vendor_document_files;
    DROP POLICY IF EXISTS "Admins can delete vendor document files" ON vendor_document_files;
    
    RAISE NOTICE 'Existing policies dropped successfully';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Some policies may not have existed, continuing...';
END $$;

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

-- Step 6: Create trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers safely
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

-- Step 8: Update existing data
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

-- Success message
SELECT 'QUICK FIX MIGRATION COMPLETED SUCCESSFULLY! All schema issues resolved.' as status;

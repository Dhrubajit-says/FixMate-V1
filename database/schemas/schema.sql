-- FixMate Database Schema for Vendor Applications
-- Professional-grade vendor registration system with document storage

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create vendor_applications table with enhanced structure
CREATE TABLE IF NOT EXISTS vendor_applications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Application Status with more granular states
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'needs_info', 'on_hold')),
    priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    
    -- Business Information
    company_name VARCHAR(255) NOT NULL,
    business_type VARCHAR(100) NOT NULL,
    tax_id VARCHAR(50) NOT NULL,
    business_license VARCHAR(100) NOT NULL,
    years_in_business VARCHAR(50),
    company_description TEXT,
    business_size VARCHAR(50), -- small, medium, large, enterprise
    
    -- Contact & Location Details
    contact_person_name VARCHAR(255) NOT NULL,
    job_title VARCHAR(100),
    primary_phone VARCHAR(20) NOT NULL,
    secondary_phone VARCHAR(20),
    primary_email VARCHAR(255) NOT NULL,
    secondary_email VARCHAR(255),
    business_address TEXT NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'United States',
    website VARCHAR(255),
    social_media JSONB DEFAULT '{}'::jsonb, -- LinkedIn, Facebook, etc.
    
    -- Service Details
    services_offered JSONB DEFAULT '[]'::jsonb,
    service_areas JSONB DEFAULT '[]'::jsonb,
    specializations JSONB DEFAULT '[]'::jsonb,
    certifications JSONB DEFAULT '[]'::jsonb,
    working_hours JSONB DEFAULT '{}'::jsonb,
    emergency_services BOOLEAN DEFAULT false,
    service_radius INTEGER, -- in miles
    minimum_job_value DECIMAL(10,2),
    maximum_job_value DECIMAL(10,2),
    
    -- Financial Information
    bank_name VARCHAR(255),
    account_number VARCHAR(50),
    routing_number VARCHAR(20),
    payment_terms VARCHAR(100),
    insurance_provider VARCHAR(255),
    insurance_amount VARCHAR(50),
    insurance_expiry_date DATE,
    bonding_amount VARCHAR(50),
    bonding_provider VARCHAR(255),
    
    -- Documents (file paths/URLs with metadata)
    business_license_file VARCHAR(500),
    business_license_expiry DATE,
    insurance_certificate VARCHAR(500),
    tax_forms VARCHAR(500),
    portfolio_images JSONB DEFAULT '[]'::jsonb,
    additional_documents JSONB DEFAULT '[]'::jsonb, -- W-9, certifications, etc.
    
    -- References
    references JSONB DEFAULT '[]'::jsonb,
    
    -- Admin Review
    admin_notes TEXT,
    admin_feedback TEXT,
    reviewed_by UUID,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    review_score INTEGER CHECK (review_score >= 1 AND review_score <= 10),
    review_criteria JSONB DEFAULT '{}'::jsonb, -- structured review data
    
    -- Application Metadata
    application_data JSONB DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent TEXT,
    source VARCHAR(100) DEFAULT 'website', -- website, referral, etc.
    
    -- Compliance & Verification
    background_check_status VARCHAR(20) DEFAULT 'pending',
    background_check_date TIMESTAMP WITH TIME ZONE,
    license_verification_status VARCHAR(20) DEFAULT 'pending',
    license_verification_date TIMESTAMP WITH TIME ZONE,
    insurance_verification_status VARCHAR(20) DEFAULT 'pending',
    insurance_verification_date TIMESTAMP WITH TIME ZONE,
    
    -- Communication
    last_contact_date TIMESTAMP WITH TIME ZONE,
    contact_attempts INTEGER DEFAULT 0,
    communication_log JSONB DEFAULT '[]'::jsonb
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_vendor_applications_status ON vendor_applications(status);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_created_at ON vendor_applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_primary_email ON vendor_applications(primary_email);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_company_name ON vendor_applications(company_name);

-- Create admin_users table (if not exists)
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'admin',
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE
);

-- Create application_actions table for tracking admin actions
CREATE TABLE IF NOT EXISTS application_actions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    application_id UUID REFERENCES vendor_applications(id) ON DELETE CASCADE,
    admin_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
    action_type VARCHAR(50) NOT NULL CHECK (action_type IN ('approve', 'reject', 'request_info', 'note')),
    action_data JSONB DEFAULT '{}'::jsonb,
    notes TEXT
);

-- Create indexes for application_actions
CREATE INDEX IF NOT EXISTS idx_application_actions_application_id ON application_actions(application_id);
CREATE INDEX IF NOT EXISTS idx_application_actions_created_at ON application_actions(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE vendor_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_actions ENABLE ROW LEVEL SECURITY;

-- Create policies for vendor_applications
-- Allow admins to read all applications
CREATE POLICY "Admins can view all vendor applications" ON vendor_applications
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Allow admins to update applications
CREATE POLICY "Admins can update vendor applications" ON vendor_applications
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Allow public to insert new applications
CREATE POLICY "Anyone can create vendor applications" ON vendor_applications
    FOR INSERT WITH CHECK (true);

-- Create policies for admin_users
CREATE POLICY "Admins can view admin users" ON admin_users
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Create policies for application_actions
CREATE POLICY "Admins can manage application actions" ON application_actions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM admin_users 
            WHERE admin_users.id = auth.uid() 
            AND admin_users.is_active = true
        )
    );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_vendor_applications_updated_at 
    BEFORE UPDATE ON vendor_applications 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at 
    BEFORE UPDATE ON admin_users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create storage buckets for vendor documents with proper organization
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('vendor-licenses', 'vendor-licenses', false),
    ('vendor-insurance', 'vendor-insurance', false),
    ('vendor-portfolio', 'vendor-portfolio', true),
    ('vendor-tax-forms', 'vendor-tax-forms', false),
    ('vendor-additional-documents', 'vendor-additional-documents', false)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- Create storage policies for vendor documents with security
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

-- Create enhanced views for admin dashboard with comprehensive stats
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

-- Create view for application processing pipeline
CREATE OR REPLACE VIEW application_processing_pipeline AS
SELECT 
    status,
    priority,
    COUNT(*) as count,
    AVG(EXTRACT(EPOCH FROM (NOW() - created_at))/3600) as avg_hours_since_created,
    MIN(created_at) as oldest_application,
    MAX(created_at) as newest_application
FROM vendor_applications
GROUP BY status, priority
ORDER BY 
    CASE priority 
        WHEN 'urgent' THEN 1 
        WHEN 'high' THEN 2 
        WHEN 'normal' THEN 3 
        WHEN 'low' THEN 4 
    END,
    CASE status 
        WHEN 'pending' THEN 1 
        WHEN 'under_review' THEN 2 
        WHEN 'needs_info' THEN 3 
        WHEN 'on_hold' THEN 4 
        WHEN 'approved' THEN 5 
        WHEN 'rejected' THEN 6 
    END;

-- Create view for document verification status
CREATE OR REPLACE VIEW document_verification_status AS
SELECT 
    id,
    company_name,
    status,
    business_license_file IS NOT NULL as has_business_license,
    insurance_certificate IS NOT NULL as has_insurance_cert,
    tax_forms IS NOT NULL as has_tax_forms,
    jsonb_array_length(portfolio_images) as portfolio_image_count,
    background_check_status,
    license_verification_status,
    insurance_verification_status,
    created_at
FROM vendor_applications
ORDER BY created_at DESC;

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

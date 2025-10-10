-- Create Vendors Table for Approved Vendors
CREATE TABLE IF NOT EXISTS vendors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    application_id UUID REFERENCES vendor_applications(id) ON DELETE CASCADE,
    
    -- Basic Information
    company_name VARCHAR(255) NOT NULL,
    business_type VARCHAR(100) NOT NULL,
    tax_id VARCHAR(50) UNIQUE,
    business_license VARCHAR(100) UNIQUE,
    years_in_business INTEGER,
    business_size VARCHAR(50),
    company_description TEXT,
    
    -- Contact Information
    contact_person_name VARCHAR(255) NOT NULL,
    job_title VARCHAR(100),
    primary_email VARCHAR(255) NOT NULL UNIQUE,
    primary_phone VARCHAR(20) NOT NULL,
    business_address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    zip_code VARCHAR(20) NOT NULL,
    
    -- Services Information
    services_offered TEXT[], -- Array of services
    service_areas TEXT[], -- Array of service areas
    specializations TEXT[], -- Array of specializations
    certifications TEXT[], -- Array of certifications
    
    -- Financial Information
    pricing_model VARCHAR(50), -- hourly, project, retainer, etc.
    average_project_value DECIMAL(10,2),
    minimum_project_value DECIMAL(10,2),
    
    -- Status and Verification
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending_verification')),
    verification_status VARCHAR(20) DEFAULT 'verified' CHECK (verification_status IN ('verified', 'pending', 'rejected')),
    is_featured BOOLEAN DEFAULT FALSE,
    rating DECIMAL(3,2) DEFAULT 0.0 CHECK (rating >= 0 AND rating <= 5),
    total_reviews INTEGER DEFAULT 0,
    
    -- Business Metrics
    total_projects_completed INTEGER DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0.0,
    response_time_hours INTEGER DEFAULT 24,
    completion_rate DECIMAL(5,2) DEFAULT 0.0,
    
    -- Timestamps
    approved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Users Table for Customers
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Basic Information
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
    
    -- Address Information
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'US',
    
    -- Account Information
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending_verification')),
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    profile_completed BOOLEAN DEFAULT FALSE,
    
    -- Preferences
    preferred_contact_method VARCHAR(20) DEFAULT 'email' CHECK (preferred_contact_method IN ('email', 'phone', 'sms')),
    notification_preferences JSONB DEFAULT '{"email": true, "sms": false, "push": true}',
    marketing_consent BOOLEAN DEFAULT FALSE,
    
    -- Business Information (for business customers)
    is_business_customer BOOLEAN DEFAULT FALSE,
    business_name VARCHAR(255),
    business_type VARCHAR(100),
    business_size VARCHAR(50),
    
    -- Timestamps
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for Better Performance
CREATE INDEX IF NOT EXISTS idx_vendors_status ON vendors(status);
CREATE INDEX IF NOT EXISTS idx_vendors_verification_status ON vendors(verification_status);
CREATE INDEX IF NOT EXISTS idx_vendors_company_name ON vendors(company_name);
CREATE INDEX IF NOT EXISTS idx_vendors_services ON vendors USING GIN(services_offered);
CREATE INDEX IF NOT EXISTS idx_vendors_service_areas ON vendors USING GIN(service_areas);
CREATE INDEX IF NOT EXISTS idx_vendors_rating ON vendors(rating DESC);
CREATE INDEX IF NOT EXISTS idx_vendors_created_at ON vendors(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_business_customer ON users(is_business_customer);

-- Create Updated At Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_vendors_updated_at BEFORE UPDATE ON vendors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add Comments for Documentation
COMMENT ON TABLE vendors IS 'Stores information about approved vendors who can provide services';
COMMENT ON TABLE users IS 'Stores information about customers who can request services';

COMMENT ON COLUMN vendors.application_id IS 'Reference to the original vendor application';
COMMENT ON COLUMN vendors.rating IS 'Average rating from customer reviews (0.0 to 5.0)';
COMMENT ON COLUMN vendors.total_reviews IS 'Total number of customer reviews received';
COMMENT ON COLUMN vendors.is_featured IS 'Whether this vendor is featured in search results';
COMMENT ON COLUMN vendors.response_time_hours IS 'Average response time in hours';

COMMENT ON COLUMN users.is_business_customer IS 'Whether this is a business customer or individual';
COMMENT ON COLUMN users.notification_preferences IS 'JSON object storing user notification preferences';
COMMENT ON COLUMN users.profile_completed IS 'Whether the user has completed their profile setup';

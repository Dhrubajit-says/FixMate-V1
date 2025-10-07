-- COMPLETE SUPABASE DATABASE SETUP
-- This migration ensures all required columns exist for vendor applications

-- Step 1: Add any missing core columns (safe - won't fail if they exist)
ALTER TABLE vendor_applications 
ADD COLUMN IF NOT EXISTS insurance_expiry_date DATE,
ADD COLUMN IF NOT EXISTS business_license_expiry DATE,
ADD COLUMN IF NOT EXISTS bonding_amount VARCHAR(50),
ADD COLUMN IF NOT EXISTS bonding_provider VARCHAR(255),
ADD COLUMN IF NOT EXISTS service_radius INTEGER,
ADD COLUMN IF NOT EXISTS minimum_job_value DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS maximum_job_value DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS secondary_phone VARCHAR(20),
ADD COLUMN IF NOT EXISTS secondary_email VARCHAR(255),
ADD COLUMN IF NOT EXISTS job_title VARCHAR(100),
ADD COLUMN IF NOT EXISTS business_size VARCHAR(50),
ADD COLUMN IF NOT EXISTS review_score INTEGER CHECK (review_score >= 1 AND review_score <= 10),
ADD COLUMN IF NOT EXISTS review_criteria JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS background_check_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS background_check_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS license_verification_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS license_verification_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS insurance_verification_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS insurance_verification_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS last_contact_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS contact_attempts INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS communication_log JSONB DEFAULT '[]'::jsonb;

-- Step 2: Add review checklist columns for the new feature
ALTER TABLE vendor_applications 
ADD COLUMN IF NOT EXISTS review_checklist JSONB DEFAULT '{
  "business_information": {"checked": false, "checked_at": null},
  "contact_information": {"checked": false, "checked_at": null},
  "service_details": {"checked": false, "checked_at": null},
  "financial_information": {"checked": false, "checked_at": null},
  "documents_verification": {"checked": false, "checked_at": null}
}'::jsonb;

ALTER TABLE vendor_applications 
ADD COLUMN IF NOT EXISTS review_progress INTEGER DEFAULT 0 CHECK (review_progress >= 0 AND review_progress <= 100);

-- Step 3: Update existing records to have default checklist (if needed)
UPDATE vendor_applications 
SET review_checklist = '{
  "business_information": {"checked": false, "checked_at": null},
  "contact_information": {"checked": false, "checked_at": null},
  "service_details": {"checked": false, "checked_at": null},
  "financial_information": {"checked": false, "checked_at": null},
  "documents_verification": {"checked": false, "checked_at": null}
}'::jsonb,
review_progress = 0
WHERE review_checklist IS NULL;

-- Step 4: Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_vendor_applications_status ON vendor_applications(status);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_created_at ON vendor_applications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vendor_applications_review_progress ON vendor_applications(review_progress);

-- Step 5: Create updated_at trigger (if not exists)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_vendor_applications_updated_at ON vendor_applications;
CREATE TRIGGER update_vendor_applications_updated_at
    BEFORE UPDATE ON vendor_applications
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Database migration completed successfully!';
    RAISE NOTICE '✅ All columns are now in sync';
    RAISE NOTICE '✅ Review checklist feature is ready';
    RAISE NOTICE '✅ New applications will now go directly to Supabase';
END $$;

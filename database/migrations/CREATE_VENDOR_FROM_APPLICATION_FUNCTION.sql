-- Function to create a vendor record from an approved application
CREATE OR REPLACE FUNCTION create_vendor_from_application()
RETURNS TRIGGER AS $$
BEGIN
    -- Only create vendor if status changed to 'approved'
    IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
        INSERT INTO vendors (
            application_id,
            company_name,
            business_type,
            tax_id,
            business_license,
            years_in_business,
            business_size,
            company_description,
            contact_person_name,
            job_title,
            primary_email,
            primary_phone,
            business_address,
            city,
            state,
            zip_code,
            services_offered,
            service_areas,
            specializations,
            certifications,
            approved_at,
            created_at,
            updated_at
        ) VALUES (
            NEW.id,
            NEW.company_name,
            NEW.business_type,
            NEW.tax_id,
            NEW.business_license,
            NEW.years_in_business,
            NEW.business_size,
            NEW.company_description,
            NEW.contact_person_name,
            NEW.job_title,
            NEW.primary_email,
            NEW.primary_phone,
            NEW.business_address,
            NEW.city,
            NEW.state,
            NEW.zip_code,
            CASE 
                WHEN NEW.services_offered IS NOT NULL THEN 
                    CASE 
                        WHEN pg_typeof(NEW.services_offered) = 'text[]'::regtype THEN NEW.services_offered
                        ELSE string_to_array(NEW.services_offered, ',')
                    END
                ELSE ARRAY[]::text[]
            END,
            CASE 
                WHEN NEW.service_areas IS NOT NULL THEN 
                    CASE 
                        WHEN pg_typeof(NEW.service_areas) = 'text[]'::regtype THEN NEW.service_areas
                        ELSE string_to_array(NEW.service_areas, ',')
                    END
                ELSE ARRAY[]::text[]
            END,
            CASE 
                WHEN NEW.specializations IS NOT NULL THEN 
                    CASE 
                        WHEN pg_typeof(NEW.specializations) = 'text[]'::regtype THEN NEW.specializations
                        ELSE string_to_array(NEW.specializations, ',')
                    END
                ELSE ARRAY[]::text[]
            END,
            CASE 
                WHEN NEW.certifications IS NOT NULL THEN 
                    CASE 
                        WHEN pg_typeof(NEW.certifications) = 'text[]'::regtype THEN NEW.certifications
                        ELSE string_to_array(NEW.certifications, ',')
                    END
                ELSE ARRAY[]::text[]
            END,
            NOW(),
            NOW(),
            NOW()
        );
        
        -- Log the vendor creation
        RAISE NOTICE 'Vendor created for application %', NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically create vendor when application is approved
DROP TRIGGER IF EXISTS trigger_create_vendor_from_application ON vendor_applications;
CREATE TRIGGER trigger_create_vendor_from_application
    AFTER UPDATE ON vendor_applications
    FOR EACH ROW
    EXECUTE FUNCTION create_vendor_from_application();

-- Function to update vendor status when application status changes
CREATE OR REPLACE FUNCTION update_vendor_status_from_application()
RETURNS TRIGGER AS $$
BEGIN
    -- Update vendor status based on application status changes
    IF OLD.status != NEW.status THEN
        UPDATE vendors 
        SET 
            status = CASE 
                WHEN NEW.status = 'approved' THEN 'active'
                WHEN NEW.status = 'rejected' THEN 'inactive'
                WHEN NEW.status = 'on_hold' THEN 'pending_verification'
                ELSE 'inactive'
            END,
            updated_at = NOW()
        WHERE application_id = NEW.id;
        
        RAISE NOTICE 'Vendor status updated for application % to %', NEW.id, NEW.status;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update vendor status when application status changes
DROP TRIGGER IF EXISTS trigger_update_vendor_status ON vendor_applications;
CREATE TRIGGER trigger_update_vendor_status
    AFTER UPDATE ON vendor_applications
    FOR EACH ROW
    EXECUTE FUNCTION update_vendor_status_from_application();

-- Function to clean up vendor when application is deleted
CREATE OR REPLACE FUNCTION cleanup_vendor_on_application_delete()
RETURNS TRIGGER AS $$
BEGIN
    -- Delete associated vendor record when application is deleted
    DELETE FROM vendors WHERE application_id = OLD.id;
    
    RAISE NOTICE 'Vendor cleaned up for deleted application %', OLD.id;
    
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to clean up vendor when application is deleted
DROP TRIGGER IF EXISTS trigger_cleanup_vendor ON vendor_applications;
CREATE TRIGGER trigger_cleanup_vendor
    AFTER DELETE ON vendor_applications
    FOR EACH ROW
    EXECUTE FUNCTION cleanup_vendor_on_application_delete();

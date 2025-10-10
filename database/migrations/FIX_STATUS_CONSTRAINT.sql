-- Fix vendor_applications status constraint to allow 'on_hold' status
-- This script fixes the database constraint that was preventing 'on_hold' status updates

-- Drop the existing constraint if it exists
ALTER TABLE vendor_applications 
DROP CONSTRAINT IF EXISTS vendor_applications_status_check;

-- Add the updated constraint with all allowed statuses including 'on_hold'
ALTER TABLE vendor_applications 
ADD CONSTRAINT vendor_applications_status_check 
CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'needs_info', 'on_hold'));

-- Verify the constraint was created successfully
SELECT conname, consrc 
FROM pg_constraint 
WHERE conname = 'vendor_applications_status_check';

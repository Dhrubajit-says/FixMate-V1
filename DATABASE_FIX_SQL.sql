-- Fix vendor_applications status constraint to allow 'on_hold' status
-- Run this SQL in your Supabase Dashboard → SQL Editor

-- Step 1: Drop the existing constraint
ALTER TABLE vendor_applications 
DROP CONSTRAINT IF EXISTS vendor_applications_status_check;

-- Step 2: Add the updated constraint with 'on_hold' included
ALTER TABLE vendor_applications 
ADD CONSTRAINT vendor_applications_status_check 
CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'needs_info', 'on_hold'));

-- Step 3: Verify the constraint was created successfully
SELECT conname, consrc 
FROM pg_constraint 
WHERE conname = 'vendor_applications_status_check';

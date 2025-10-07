-- Test Supabase Connection and Data
-- Run this in Supabase SQL Editor to verify everything is working

-- 1. Check if applications exist
SELECT 
    id, 
    company_name, 
    status, 
    created_at,
    primary_email
FROM vendor_applications 
ORDER BY created_at DESC 
LIMIT 10;

-- 2. Check table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns 
WHERE table_name = 'vendor_applications' 
ORDER BY ordinal_position;

-- 3. Check RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename = 'vendor_applications';

-- 4. Test admin user access
SELECT 
    id,
    username,
    email,
    is_active
FROM admin_users 
LIMIT 5;

-- 5. Check if RLS is enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'vendor_applications';

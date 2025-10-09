/**
 * Create Supabase Storage Buckets Script
 * This script creates all required storage buckets for FixMate
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not found in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createBucket(bucketName, isPublic = false) {
  try {
    console.log(`\n🔍 Checking bucket: ${bucketName}`);
    
    // Check if bucket exists
    const { data: buckets, error: listError } = await supabase
      .storage
      .listBuckets();
    
    if (listError) {
      console.error(`❌ Error listing buckets:`, listError);
      return false;
    }
    
    const bucketExists = buckets.some(b => b.name === bucketName);
    
    if (bucketExists) {
      console.log(`✅ Bucket "${bucketName}" already exists`);
      return true;
    }
    
    // Create bucket
    console.log(`📦 Creating bucket: ${bucketName} (${isPublic ? 'PUBLIC' : 'PRIVATE'})`);
    const { data, error } = await supabase
      .storage
      .createBucket(bucketName, {
        public: isPublic,
        fileSizeLimit: 26214400, // 25MB
        allowedMimeTypes: [
          'application/pdf',
          'image/jpeg',
          'image/jpg',
          'image/png',
          'image/webp',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]
      });
    
    if (error) {
      console.error(`❌ Error creating bucket "${bucketName}":`, error);
      return false;
    }
    
    console.log(`✅ Successfully created bucket: ${bucketName}`);
    return true;
  } catch (error) {
    console.error(`❌ Unexpected error with bucket "${bucketName}":`, error.message);
    return false;
  }
}

async function verifyBuckets() {
  try {
    console.log('\n🔍 Verifying all buckets...\n');
    
    const { data: buckets, error } = await supabase
      .storage
      .listBuckets();
    
    if (error) {
      console.error('❌ Error listing buckets:', error);
      return;
    }
    
    console.log('📦 Current buckets in Supabase:');
    console.log('================================');
    buckets.forEach(bucket => {
      const publicStatus = bucket.public ? '🌍 PUBLIC' : '🔒 PRIVATE';
      console.log(`  ${publicStatus} - ${bucket.name}`);
    });
    console.log('================================\n');
  } catch (error) {
    console.error('❌ Error verifying buckets:', error.message);
  }
}

async function main() {
  console.log('🚀 Starting bucket creation process...');
  console.log(`📍 Supabase URL: ${supabaseUrl}\n`);
  
  // Define required buckets
  const bucketsToCreate = [
    { name: 'vendor-licenses', public: false },
    { name: 'vendor-insurance', public: false },
    { name: 'vendor-portfolio', public: true },
    { name: 'vendor-documents', public: false }
  ];
  
  let successCount = 0;
  let failCount = 0;
  
  // Create each bucket
  for (const bucket of bucketsToCreate) {
    const success = await createBucket(bucket.name, bucket.public);
    if (success) {
      successCount++;
    } else {
      failCount++;
    }
  }
  
  // Verify all buckets
  await verifyBuckets();
  
  // Summary
  console.log('\n📊 Summary:');
  console.log('================================');
  console.log(`✅ Successfully created/verified: ${successCount}`);
  console.log(`❌ Failed: ${failCount}`);
  console.log('================================\n');
  
  if (failCount === 0) {
    console.log('🎉 All buckets are ready! Your app should work now!\n');
    process.exit(0);
  } else {
    console.log('⚠️  Some buckets failed to create. Check errors above.\n');
    process.exit(1);
  }
}

main();


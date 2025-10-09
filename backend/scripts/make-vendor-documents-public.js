/**
 * Make vendor-documents bucket PUBLIC
 * This allows access via public URLs
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function makePublic() {
  console.log('🔧 Making vendor-documents bucket PUBLIC...\n');
  
  try {
    const { data, error } = await supabase
      .storage
      .updateBucket('vendor-documents', {
        public: true
      });
    
    if (error) {
      console.error('❌ Error:', error);
      process.exit(1);
    }
    
    console.log('✅ Success! vendor-documents is now PUBLIC');
    console.log('📝 Files can now be accessed via public URLs\n');
    
    // Verify
    const { data: buckets } = await supabase.storage.listBuckets();
    const vendorDocs = buckets.find(b => b.name === 'vendor-documents');
    
    if (vendorDocs) {
      console.log('📊 Bucket status:');
      console.log(`   Name: ${vendorDocs.name}`);
      console.log(`   Public: ${vendorDocs.public ? '✅ YES' : '❌ NO'}`);
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    process.exit(1);
  }
}

makePublic();


/**
 * Test file upload to vendor-documents bucket
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testUpload() {
  console.log('🧪 Testing file upload to vendor-documents bucket...\n');
  
  try {
    // Create a test file
    const testContent = 'This is a test file for vendor-documents bucket';
    const testFileName = `test_${Date.now()}.txt`;
    const testPath = `tax_forms/${testFileName}`;
    
    console.log(`📤 Uploading test file: ${testPath}`);
    
    // Upload test file
    const { data, error } = await supabase
      .storage
      .from('vendor-documents')
      .upload(testPath, Buffer.from(testContent), {
        contentType: 'text/plain',
        upsert: true
      });
    
    if (error) {
      console.error('❌ Upload failed:', error);
      return;
    }
    
    console.log('✅ Upload successful!');
    console.log('📊 Upload details:', data);
    
    // Generate public URL
    const { data: urlData } = supabase
      .storage
      .from('vendor-documents')
      .getPublicUrl(testPath);
    
    console.log(`\n🌐 Public URL: ${urlData.publicUrl}`);
    console.log('\n✅ Test completed! Files can be uploaded to vendor-documents bucket.');
    
    // Clean up test file
    console.log(`\n🗑️  Cleaning up test file...`);
    await supabase
      .storage
      .from('vendor-documents')
      .remove([testPath]);
    console.log('✅ Test file removed');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
  }
}

testUpload();


const { createClient } = require('@supabase/supabase-js');

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase = null;

if (supabaseUrl && supabaseServiceKey && supabaseUrl !== 'your_supabase_url_here') {
  try {
    // Create Supabase client with service role key for backend operations
    supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
    console.log('✅ Supabase client initialized successfully');
  } catch (error) {
    console.warn('⚠️ Failed to initialize Supabase client:', error.message);
    console.warn('⚠️ Supabase features will be disabled');
  }
} else {
  console.warn('⚠️ Supabase environment variables not configured');
  console.warn('⚠️ Supabase features will be disabled');
}

module.exports = supabase;

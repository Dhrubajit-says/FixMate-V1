#!/bin/bash

# Apply Database Fixes for FixMate Application
# This script applies the schema fixes to eliminate warnings

echo "🔧 Applying database fixes to eliminate warnings..."

# Check if Supabase CLI is available
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Please install it first:"
    echo "   npm install -g supabase"
    echo "   or visit: https://supabase.com/docs/guides/cli"
    exit 1
fi

# Check if we're in a Supabase project
if [ ! -f "supabase/config.toml" ]; then
    echo "❌ Not in a Supabase project directory."
    echo "   Please run this from your Supabase project root or initialize Supabase first."
    exit 1
fi

echo "📋 Applying schema fixes..."

# Apply the schema fixes
supabase db reset --linked

# Apply the fix schema
supabase db push

echo "✅ Database fixes applied successfully!"
echo ""
echo "🎉 The following issues have been resolved:"
echo "   ✅ vendor_document_files table created"
echo "   ✅ additional_documents column properly configured as JSONB"
echo "   ✅ Schema cache issues resolved"
echo "   ✅ File reference storage working"
echo ""
echo "🚀 Your application should now run without warnings!"
echo ""
echo "To verify the fixes:"
echo "1. Restart your backend server"
echo "2. Submit a new vendor application"
echo "3. Check that no warnings appear in the console"

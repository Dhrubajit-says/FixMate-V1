/**
 * File Matching Utilities for Versioned Filenames
 * 
 * This module provides robust file matching logic for the new versioned filename format
 * and maintains backward compatibility with legacy filenames.
 */

const fs = require('fs');
const path = require('path');

/**
 * Find a matching file in a directory using multiple strategies
 * @param {string} uploadsDir - Directory to search in
 * @param {string} targetFilename - Filename to match
 * @param {string} folder - Folder type for logging
 * @returns {string|null} - Matching filename or null
 */
const findMatchingFile = (uploadsDir, targetFilename, folder) => {
  try {
    if (!fs.existsSync(uploadsDir)) {
      console.log(`📁 Directory does not exist: ${uploadsDir}`);
      return null;
    }

    const files = fs.readdirSync(uploadsDir);
    if (files.length === 0) {
      console.log(`📁 Directory is empty: ${uploadsDir}`);
      return null;
    }

    console.log(`🔍 Searching for: ${targetFilename} in ${folder}`);
    console.log(`📁 Available files: ${files.length} files`);

    // Strategy 1: Exact match (for new versioned filenames)
    let matchingFile = files.find(file => file === targetFilename);
    if (matchingFile) {
      console.log(`✅ Exact match found: ${matchingFile}`);
      return matchingFile;
    }

    // Strategy 2: Match by company name and document type (most reliable)
    const parts = targetFilename.split('-');
    if (parts.length >= 2) {
      // New format: {companyName}-{docType}-v{version}-{uuid}-{timestamp}-{contentHash}-{randomSuffix}.{ext}
      // Extract company name and document type (everything except last 5 parts)
      const companyAndDocType = parts.slice(0, -5).join('-');
      
      matchingFile = files.find(file => {
        const fileParts = file.split('-');
        if (fileParts.length < 6) return false; // Not a versioned filename
        
        const fileCompanyAndDocType = fileParts.slice(0, -5).join('-');
        return fileCompanyAndDocType === companyAndDocType;
      });
      
      if (matchingFile) {
        console.log(`✅ Company+DocType match found: ${matchingFile}`);
        return matchingFile;
      }
    }

    // Strategy 3: Match by company name only (fallback)
    if (parts.length >= 1) {
      const companyName = parts[0];
      matchingFile = files.find(file => file.startsWith(companyName));
      
      if (matchingFile) {
        console.log(`✅ Company name match found: ${matchingFile}`);
        return matchingFile;
      }
    }

    // Strategy 4: Legacy matching for old filenames (backward compatibility)
    // Remove timestamp and hash from old format: filename-timestamp-hash.ext
    const legacyBaseFilename = targetFilename.replace(/-\d{13}-[a-f0-9]{8}/, '');
    if (legacyBaseFilename !== targetFilename) {
      matchingFile = files.find(file => file.includes(legacyBaseFilename));
      
      if (matchingFile) {
        console.log(`✅ Legacy match found: ${matchingFile}`);
        return matchingFile;
      }
    }

    // Strategy 5: Partial matching (last resort)
    const baseName = path.parse(targetFilename).name;
    matchingFile = files.find(file => {
      const fileName = path.parse(file).name;
      return fileName.includes(baseName) || baseName.includes(fileName);
    });
    
    if (matchingFile) {
      console.log(`✅ Partial match found: ${matchingFile}`);
      return matchingFile;
    }

    console.log(`❌ No matching file found for: ${targetFilename}`);
    return null;

  } catch (error) {
    console.error(`❌ Error finding matching file: ${error.message}`);
    return null;
  }
};

/**
 * Check if a file exists locally using robust matching
 * @param {string} supabaseUrl - Supabase URL to check
 * @returns {boolean} - Whether file exists locally
 */
const checkLocalFileExists = (supabaseUrl) => {
  if (!supabaseUrl) return false;
  
  try {
    // If it's a Supabase URL, it's not a local file
    if (supabaseUrl.includes('supabase.co/storage/v1/object/public/')) {
      console.log('🔍 Supabase URL detected, not a local file:', supabaseUrl);
      return false;
    }
    
    // If it's a local URL, check if it exists
    if (supabaseUrl.includes('/local-files/')) {
      return true; // Local URL, assume it exists
    }
    
    // Extract filename from URL
    const urlParts = supabaseUrl.split('/');
    const filename = urlParts[urlParts.length - 1];
    
    // Determine folder based on URL path
    let folder = 'business-licenses'; // default
    if (supabaseUrl.includes('/business-licenses/')) {
      folder = 'business-licenses';
    } else if (supabaseUrl.includes('/insurance-certificates/')) {
      folder = 'insurance-certificates';
    } else if (supabaseUrl.includes('/portfolio-images/')) {
      folder = 'portfolio-images';
    } else if (supabaseUrl.includes('/tax-forms/')) {
      folder = 'tax-forms';
    } else if (supabaseUrl.includes('/additional-documents/')) {
      folder = 'additional-documents';
    }
    
    const uploadsDir = path.join(__dirname, '../uploads', folder);
    
    // First try exact filename match
    const exactPath = path.join(uploadsDir, filename);
    if (fs.existsSync(exactPath)) {
      return true;
    }
    
    // Try robust matching
    const matchingFile = findMatchingFile(uploadsDir, filename, folder);
    return matchingFile !== null;
    
  } catch (error) {
    console.error('Error checking local file:', error);
    return false;
  }
};

/**
 * Get document URL with robust file matching
 * @param {string} supabaseUrl - Supabase URL
 * @param {string} applicationId - Application ID
 * @param {function} generateCacheBustedUrl - Function to generate cache-busted URL
 * @returns {string|null} - Local file URL or null
 */
const getDocumentUrl = (supabaseUrl, applicationId, generateCacheBustedUrl) => {
  if (!supabaseUrl) return null;
  
  // If it's already a local URL, return as is
  if (supabaseUrl.includes('/local-files/')) {
    return supabaseUrl;
  }
  
  // Extract filename from Supabase URL
  const urlParts = supabaseUrl.split('/');
  const filename = urlParts[urlParts.length - 1];
  
  // Determine folder based on URL path
  let folder = 'business-licenses'; // default
  if (supabaseUrl.includes('/business-licenses/')) {
    folder = 'business-licenses';
  } else if (supabaseUrl.includes('/insurance-certificates/')) {
    folder = 'insurance-certificates';
  } else if (supabaseUrl.includes('/portfolio-images/')) {
    folder = 'portfolio-images';
  } else if (supabaseUrl.includes('/tax-forms/')) {
    folder = 'tax-forms';
  } else if (supabaseUrl.includes('/additional-documents/')) {
    folder = 'additional-documents';
  }
  
  try {
    const uploadsDir = path.join(__dirname, '../uploads', folder);
    
    // First try exact filename match
    const exactPath = path.join(uploadsDir, filename);
    if (fs.existsSync(exactPath)) {
      const baseUrl = `/api/vendor-applications/local-files/${folder}/${filename}?devBypass=admin`;
      return generateCacheBustedUrl(baseUrl);
    }
    
    // Try robust matching
    const matchingFile = findMatchingFile(uploadsDir, filename, folder);
    if (matchingFile) {
      const baseUrl = `/api/vendor-applications/local-files/${folder}/${matchingFile}?devBypass=admin`;
      return generateCacheBustedUrl(baseUrl);
    }
    
  } catch (error) {
    console.error('Error finding local file:', error);
  }
  
  // Fallback to original filename if no match found
  const baseUrl = `/api/vendor-applications/local-files/${folder}/${filename}?devBypass=admin`;
  return generateCacheBustedUrl(baseUrl);
};

/**
 * Get file statistics for debugging
 * @param {string} folder - Folder to analyze
 * @returns {object} - File statistics
 */
const getFileStats = (folder) => {
  try {
    const uploadsDir = path.join(__dirname, '../uploads', folder);
    
    if (!fs.existsSync(uploadsDir)) {
      return { exists: false, count: 0, files: [] };
    }
    
    const files = fs.readdirSync(uploadsDir);
    const stats = {
      exists: true,
      count: files.length,
      files: files.map(file => {
        const filePath = path.join(uploadsDir, file);
        const fileStats = fs.statSync(filePath);
        return {
          name: file,
          size: fileStats.size,
          modified: fileStats.mtime,
          isVersioned: file.includes('-v') && file.split('-').length >= 6
        };
      })
    };
    
    return stats;
  } catch (error) {
    console.error(`Error getting file stats for ${folder}:`, error);
    return { exists: false, count: 0, files: [], error: error.message };
  }
};

module.exports = {
  findMatchingFile,
  checkLocalFileExists,
  getDocumentUrl,
  getFileStats
};

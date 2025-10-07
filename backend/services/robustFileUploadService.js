/**
 * Robust File Upload Service
 * 
 * Implements the standard solution for file uploads:
 * 1. Unique keys per upload (vendorId/timestamp_originalName.pdf)
 * 2. Store file keys in database
 * 3. Explicit overwrite with upsert
 * 4. Cache busting with timestamp parameters
 * 5. Immutable file naming + DB reference
 */

const crypto = require('crypto');
const path = require('path');

class RobustFileUploadService {
  constructor(supabase) {
    this.supabase = supabase;
  }

  /**
   * Generate unique file key following the pattern: documentType/timestamp_originalName.pdf
   * @param {string} vendorId - Unique vendor identifier (for reference only)
   * @param {string} originalName - Original filename
   * @param {string} documentType - Type of document (business_license, insurance_certificate, etc.)
   * @returns {object} - File key and metadata
   */
  generateUniqueFileKey(vendorId, originalName, documentType) {
    const timestamp = Date.now();
    const fileExtension = path.extname(originalName);
    const baseName = path.basename(originalName, fileExtension);
    
    // Sanitize the base name for safe file system usage
    const sanitizedBaseName = baseName
      .replace(/[^a-zA-Z0-9\s-_]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .toLowerCase();
    
    // Create unique filename: timestamp_originalName.ext
    const uniqueFileName = `${timestamp}_${sanitizedBaseName}${fileExtension}`;
    
    // Create clean file key: documentType/uniqueFileName (no vendorId in path)
    const fileKey = `${documentType}/${uniqueFileName}`;
    
    return {
      fileKey,
      fileName: uniqueFileName,
      timestamp,
      originalName,
      documentType,
      vendorId
    };
  }

  /**
   * Upload file to Supabase with upsert and proper error handling
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileKey - Unique file key
   * @param {string} contentType - MIME type
   * @param {string} bucketName - Supabase bucket name
   * @param {object} metadata - Additional metadata
   * @returns {object} - Upload result
   */
  async uploadToSupabase(fileBuffer, fileKey, contentType, bucketName, metadata = {}) {
    try {
      console.log(`📤 Uploading file with key: ${fileKey}`);
      console.log(`   Bucket: ${bucketName}`);
      console.log(`   Size: ${fileBuffer.length} bytes`);
      console.log(`   Content-Type: ${contentType}`);

      const { data, error } = await this.supabase.storage
        .from(bucketName)
        .upload(fileKey, fileBuffer, {
          contentType,
          upsert: true, // Enable explicit overwrite
          metadata: {
            originalName: metadata.originalName,
            uploadedAt: new Date().toISOString(),
            vendorId: metadata.vendorId,
            documentType: metadata.documentType,
            timestamp: metadata.timestamp,
            ...metadata
          }
        });

      if (error) {
        console.error('❌ Supabase upload error:', error);
        throw new Error(`Upload failed: ${error.message}`);
      }

      // Get public URL with cache busting
      const { data: urlData } = this.supabase.storage
        .from(bucketName)
        .getPublicUrl(fileKey);

      const publicUrl = this.addCacheBusting(urlData.publicUrl);

      console.log(`✅ File uploaded successfully: ${fileKey}`);
      console.log(`   Public URL: ${publicUrl}`);

      return {
        success: true,
        fileKey,
        publicUrl,
        bucketName,
        size: fileBuffer.length,
        contentType,
        uploadedAt: new Date().toISOString(),
        metadata
      };

    } catch (error) {
      console.error('❌ Upload error:', error);
      throw error;
    }
  }

  /**
   * Add cache busting parameter to URL
   * @param {string} url - Original URL
   * @returns {string} - URL with cache busting parameter
   */
  addCacheBusting(url) {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}t=${Date.now()}`;
  }

  /**
   * Generate signed URL for private files with cache busting
   * @param {string} bucketName - Supabase bucket name
   * @param {string} fileKey - File key
   * @param {number} expiresIn - Expiration time in seconds (default: 1 hour)
   * @returns {string} - Signed URL with cache busting
   */
  async generateSignedUrl(bucketName, fileKey, expiresIn = 3600) {
    try {
      const { data, error } = await this.supabase.storage
        .from(bucketName)
        .createSignedUrl(fileKey, expiresIn);

      if (error) {
        console.error('❌ Error generating signed URL:', error);
        return null;
      }

      return this.addCacheBusting(data.signedUrl);
    } catch (error) {
      console.error('❌ Unexpected error generating signed URL:', error);
      return null;
    }
  }

  /**
   * Store file reference in database
   * @param {string} applicationId - Application ID
   * @param {string} documentType - Type of document
   * @param {object} fileInfo - File information
   * @returns {object} - Database result
   */
  async storeFileReference(applicationId, documentType, fileInfo) {
    try {
      // If Supabase is not available, return a mock reference
      if (!this.supabase) {
        console.log('⚠️ Supabase not available, skipping file reference storage');
        return {
          id: `mock-${Date.now()}`,
          application_id: applicationId,
          document_type: documentType,
          file_key: fileInfo.fileKey,
          file_name: fileInfo.fileName,
          original_name: fileInfo.originalName,
          file_url: fileInfo.publicUrl,
          bucket_name: fileInfo.bucketName,
          file_size: fileInfo.size,
          content_type: fileInfo.contentType,
          uploaded_at: fileInfo.uploadedAt,
          metadata: fileInfo.metadata,
          mock: true
        };
      }

      const fileReference = {
        application_id: applicationId,
        document_type: documentType,
        file_key: fileInfo.fileKey,
        file_name: fileInfo.fileName,
        original_name: fileInfo.originalName,
        file_url: fileInfo.publicUrl,
        bucket_name: fileInfo.bucketName,
        file_size: fileInfo.size,
        content_type: fileInfo.contentType,
        uploaded_at: fileInfo.uploadedAt,
        metadata: fileInfo.metadata
      };

      try {
        const { data, error } = await this.supabase
          .from('vendor_document_files')
          .insert([fileReference])
          .select()
          .single();

        if (error) {
          // If table doesn't exist, return a mock reference instead of failing
          if (error.message.includes('Could not find the table')) {
            console.warn('⚠️ vendor_document_files table not found, using mock reference');
            return {
              id: `mock-${Date.now()}`,
              ...fileReference,
              mock: true
            };
          }
          console.error('❌ Error storing file reference:', error);
          throw new Error(`Failed to store file reference: ${error.message}`);
        }

        console.log(`✅ File reference stored: ${fileInfo.fileKey}`);
        return data;
      } catch (tableError) {
        // If table doesn't exist, return a mock reference instead of failing
        if (tableError.message.includes('Could not find the table')) {
          console.warn('⚠️ vendor_document_files table not found, using mock reference');
          return {
            id: `mock-${Date.now()}`,
            ...fileReference,
            mock: true
          };
        }
        throw tableError;
      }
    } catch (error) {
      console.error('❌ Error storing file reference:', error);
      throw error;
    }
  }

  /**
   * Get file reference from database
   * @param {string} applicationId - Application ID
   * @param {string} documentType - Type of document
   * @returns {object} - File reference
   */
  async getFileReference(applicationId, documentType) {
    try {
      const { data, error } = await this.supabase
        .from('vendor_document_files')
        .select('*')
        .eq('application_id', applicationId)
        .eq('document_type', documentType)
        .order('uploaded_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('❌ Error getting file reference:', error);
        throw new Error(`Failed to get file reference: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error('❌ Error getting file reference:', error);
      throw error;
    }
  }

  /**
   * Get secure file URL (signed URL for private buckets)
   * @param {object} fileReference - File reference from database
   * @returns {string} - Secure file URL
   */
  async getSecureFileUrl(fileReference) {
    if (!fileReference) return null;

    // For public buckets, return public URL with cache busting
    if (fileReference.bucket_name === 'vendor-portfolio') {
      return this.addCacheBusting(fileReference.file_url);
    }

    // For private buckets, generate signed URL
    return await this.generateSignedUrl(fileReference.bucket_name, fileReference.file_key);
  }

  /**
   * Delete file from storage and database
   * @param {string} fileKey - File key
   * @param {string} bucketName - Bucket name
   * @param {string} applicationId - Application ID
   * @param {string} documentType - Document type
   * @returns {object} - Deletion result
   */
  async deleteFile(fileKey, bucketName, applicationId, documentType) {
    try {
      // Delete from storage
      const { error: storageError } = await this.supabase.storage
        .from(bucketName)
        .remove([fileKey]);

      if (storageError) {
        console.error('❌ Error deleting file from storage:', storageError);
        // Don't throw error, continue with database cleanup
      }

      // Delete from database
      const { error: dbError } = await this.supabase
        .from('vendor_document_files')
        .delete()
        .eq('application_id', applicationId)
        .eq('document_type', documentType)
        .eq('file_key', fileKey);

      if (dbError) {
        console.error('❌ Error deleting file reference from database:', dbError);
        throw new Error(`Failed to delete file reference: ${dbError.message}`);
      }

      console.log(`✅ File deleted: ${fileKey}`);
      return { success: true };
    } catch (error) {
      console.error('❌ Error deleting file:', error);
      throw error;
    }
  }

  /**
   * Get all file references for an application
   * @param {string} applicationId - Application ID
   * @returns {array} - Array of file references
   */
  async getApplicationFiles(applicationId) {
    try {
      const { data, error } = await this.supabase
        .from('vendor_document_files')
        .select('*')
        .eq('application_id', applicationId)
        .order('uploaded_at', { ascending: false });

      if (error) {
        console.error('❌ Error getting application files:', error);
        throw new Error(`Failed to get application files: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error('❌ Error getting application files:', error);
      throw error;
    }
  }
}

module.exports = RobustFileUploadService;

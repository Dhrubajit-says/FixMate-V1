const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const supabase = require('../config/supabase');
const { authenticateAdmin } = require('../middleware/auth');
const emailService = require('../services/emailService');
const { 
  vendorApplicationLimiter, 
  adminLimiter, 
  fileUploadSecurity, 
  inputSanitization, 
  securityLogger,
  validateFileUpload 
} = require('../middleware/security');
const { staticFileCacheBusting, generateCacheBustedUrl } = require('../middleware/cacheBusting');
const { smartCachingMiddleware, invalidateCacheMiddleware, smartCachingService, getCacheStats, cleanupCache } = require('../middleware/smartCaching');
const fileVersioningService = require('../services/fileVersioningService');
const { findMatchingFile, checkLocalFileExists: robustCheckLocalFileExists, getDocumentUrl: robustGetDocumentUrl, getFileStats } = require('../utils/fileMatching');
const RobustFileUploadService = require('../services/robustFileUploadService');

const router = express.Router();

// Initialize robust file upload service
const robustFileUploadService = new RobustFileUploadService(supabase);

// Helper function to create file references with real application ID
const updateFileReferencesWithRealId = async (tempApplicationId, realApplicationId, uploadedFiles) => {
  try {
    if (!supabase) {
      console.log('⚠️ Supabase not available, skipping file reference creation');
      return;
    }

    try {
      // Create file references in database with real application ID
      const fileReferences = [];
      
      for (const [fileType, fileData] of Object.entries(uploadedFiles)) {
        if (fileData && fileData.fileKey) {
          const documentType = fileType.replace('File', '').replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
          
          fileReferences.push({
            application_id: realApplicationId,
            document_type: documentType,
            file_key: fileData.fileKey,
            file_name: fileData.fileName,
            original_name: fileData.originalName || fileData.fileName,
            file_url: fileData.url,
            bucket_name: fileData.bucket || 'vendor-additional-documents',
            file_size: fileData.size,
            content_type: fileData.mimetype,
            uploaded_at: new Date().toISOString(),
            metadata: {}
          });
        }
      }

      if (fileReferences.length > 0) {
        const { error } = await supabase
          .from('vendor_document_files')
          .insert(fileReferences);

        if (error) {
          // If table doesn't exist, just log a warning instead of failing
          if (error.message.includes('Could not find the table')) {
            console.warn('⚠️ vendor_document_files table not found, skipping file reference creation');
            return;
          }
          throw new Error(`Failed to create file references: ${error.message}`);
        }

        console.log(`✅ Created ${fileReferences.length} file references for application ${realApplicationId}`);
      }
    } catch (tableError) {
      // If table doesn't exist, just log a warning instead of failing
      if (tableError.message.includes('Could not find the table')) {
        console.warn('⚠️ vendor_document_files table not found, skipping file reference creation');
        return;
      }
      throw tableError;
    }
  } catch (error) {
    console.error('❌ Error creating file references:', error);
    // Don't throw the error, just log it to prevent application submission failure
    console.warn('⚠️ Continuing without file reference creation');
  }
};

// Helper function to generate signed URLs for secure document access
const generateSignedUrl = async (bucketName, filePath, expiresIn = 3600) => {
  try {
    const { data, error } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(filePath, expiresIn);
    
    if (error) {
      console.error('Error generating signed URL:', error);
      return null;
    }
    
    return data.signedUrl;
  } catch (error) {
    console.error('Unexpected error generating signed URL:', error);
    return null;
  }
};

// Helper function to convert file key to full Supabase URL
const convertFileKeyToUrl = (fileKey, bucketName, documentType) => {
  if (!fileKey || fileKey.startsWith('http')) {
    return fileKey;
  }
  
  const baseUrl = `https://nkgbolrmuifaabdvejdo.supabase.co/storage/v1/object/public/${bucketName}`;
  
  // Handle both old and new file structures
  let filePath = fileKey;
  if (filePath.includes('temp-') && filePath.includes(`/${documentType}/`)) {
    // Old structure: temp-123/documentType/file.pdf -> documentType/file.pdf
    filePath = filePath.replace(/^temp-[^/]+\//, '');
  } else if (!filePath.startsWith(`${documentType}/`)) {
    // If it's just a filename, add the folder
    filePath = `${documentType}/${filePath}`;
  }
  
  return `${baseUrl}/${filePath}`;
};

// Helper function to get secure document URL (signed URL for private buckets)
const getSecureDocumentUrl = async (supabaseUrl, applicationId) => {
  if (!supabaseUrl) return null;
  
  // If it's already a local URL, return as is
  if (supabaseUrl.includes('/local-files/')) {
    return supabaseUrl;
  }
  
  // If it's already a Supabase public URL, return as is
  if (supabaseUrl.includes('supabase.co/storage/v1/object/public/')) {
    console.log('✅ Using existing Supabase public URL:', supabaseUrl);
    return supabaseUrl;
  }
  
  // If it's a public URL (portfolio images), return as is
  if (supabaseUrl.includes('/vendor-portfolio/')) {
    return supabaseUrl;
  }
  
  // For private buckets, generate signed URL
  if (supabaseUrl.includes('/vendor-licenses/') || 
      supabaseUrl.includes('/vendor-insurance/') || 
      supabaseUrl.includes('/vendor-documents/') ||
      supabaseUrl.includes('/vendor-tax-forms/') ||
      supabaseUrl.includes('/vendor-additional-documents/')) {
    
    // Extract bucket and file path from URL
    const urlParts = supabaseUrl.split('/storage/v1/object/public/')[1];
    if (!urlParts) {
      console.log('⚠️ Could not extract file path from URL:', supabaseUrl);
      return supabaseUrl; // Return original URL if we can't parse it
    }
    
    const [bucketName, ...filePathParts] = urlParts.split('/');
    const filePath = filePathParts.join('/');
    
    console.log(`🔐 Generating signed URL for bucket: ${bucketName}, path: ${filePath}`);
    return await generateSignedUrl(bucketName, filePath, 3600); // 1 hour expiry
  }
  
  return supabaseUrl;
};

// Helper function to convert Supabase URLs to local file URLs when needed
const getDocumentUrl = (supabaseUrl, applicationId) => {
  return robustGetDocumentUrl(supabaseUrl, applicationId, generateCacheBustedUrl);
};

// Helper function to check if a file exists locally
const checkLocalFileExists = (supabaseUrl) => {
  return robustCheckLocalFileExists(supabaseUrl);
};

// Reusable migration function for local to Supabase data transfer
const migrateLocalApplicationsToSupabase = async () => {
  try {
    console.log('🚀 Starting migration of local applications to Supabase...');
    
    if (!supabase) {
      console.log('⚠️ Supabase not configured, skipping migration');
      return { success: 0, failed: 0 };
    }

    const fs = require('fs');
    const path = require('path');
    const applicationsDir = path.join(__dirname, '../data/applications');
    
    if (!fs.existsSync(applicationsDir)) {
      console.log('📁 No local applications directory found.');
      return { success: 0, failed: 0 };
    }

    const files = fs.readdirSync(applicationsDir);
    const jsonFiles = files.filter(file => file.endsWith('.json'));
    
    console.log(`📋 Found ${jsonFiles.length} local applications to migrate.`);

    let successCount = 0;
    let errorCount = 0;

    for (const file of jsonFiles) {
      try {
        const filePath = path.join(applicationsDir, file);
        const content = fs.readFileSync(filePath, 'utf8');
        const application = JSON.parse(content);
        
        // Skip if already migrated (has supabase_fallback: true)
        if (application.supabase_fallback) {
          console.log(`⏭️  Skipping already migrated application: ${application.id}`);
          continue;
        }
        
        // Create minimal application object with only essential fields
        const minimalApplication = {
          company_name: application.company_name,
          business_type: application.business_type,
          tax_id: application.tax_id,
          business_license: application.business_license,
          contact_person_name: application.contact_person_name,
          primary_phone: application.primary_phone,
          primary_email: application.primary_email,
          business_address: application.business_address,
          services_offered: application.services_offered || [],
          service_areas: application.service_areas || [],
          bank_name: application.bank_name,
          account_number: application.account_number,
          routing_number: application.routing_number,
          payment_terms: application.payment_terms,
          status: application.status || 'pending',
          created_at: application.created_at
        };
        
        // Insert into Supabase
        const { data, error } = await supabase
          .from('vendor_applications')
          .insert([minimalApplication])
          .select()
          .single();

        if (error) {
          console.error(`❌ Error migrating ${application.id}:`, error.message);
          errorCount++;
        } else {
          console.log(`✅ Successfully migrated ${application.id} -> Supabase ID: ${data.id}`);
          successCount++;
        }
        
        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (fileError) {
        console.error(`❌ Error processing file ${file}:`, fileError.message);
        errorCount++;
      }
    }

    console.log(`📊 Migration Summary: ✅ ${successCount} migrated, ❌ ${errorCount} failed`);
    return { success: successCount, failed: errorCount };

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    return { success: 0, failed: 1 };
  }
};

// Configure multer for file uploads with enhanced security
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit for high-quality documents
    files: 20, // Maximum number of files
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg', 
      'image/jpg', 
      'image/png', 
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    // Check file type
    if (allowedTypes.includes(file.mimetype)) {
      // Additional security: check file extension
      const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.pdf', '.doc', '.docx'];
      const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
      
      if (allowedExtensions.includes(fileExtension)) {
        cb(null, true);
      } else {
        cb(new Error(`Invalid file extension. Allowed: ${allowedExtensions.join(', ')}`), false);
      }
    } else {
      cb(new Error(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`), false);
    }
  }
});

// Robust file upload with unique keys, upsert, and database references
const uploadFileRobustly = async (file, applicationId, documentType, metadata = {}) => {
  try {
    // Security: Validate file buffer
    if (!file.buffer || file.buffer.length === 0) {
      throw new Error('Invalid file: empty buffer');
    }

    // Security: Check file size
    if (file.buffer.length > 25 * 1024 * 1024) {
      throw new Error('File too large: maximum 25MB allowed');
    }

    // If Supabase is not configured, use local file storage fallback
    if (!supabase) {
      console.log('⚠️ Supabase not configured, using local file storage fallback');
      return await uploadFileLocally(file, applicationId, documentType, metadata);
    }

    // Generate unique file key: vendorId/documentType/timestamp_originalName.ext
    const fileKeyInfo = robustFileUploadService.generateUniqueFileKey(
      applicationId,
      file.originalname,
      documentType
    );

    // Determine bucket based on document type
    // Each document type has its own dedicated bucket for better maintainability
    let bucketName;
    if (documentType === 'portfolio_image') {
      bucketName = 'vendor-portfolio';
    } else if (documentType === 'business_license') {
      bucketName = 'vendor-licenses';
    } else if (documentType === 'insurance_certificate') {
      bucketName = 'vendor-insurance';
    } else if (documentType === 'tax_forms') {
      bucketName = 'vendor-tax-forms';
    } else if (documentType === 'additional_document') {
      bucketName = 'vendor-additional-documents';
    } else {
      // Default fallback for unknown types
      bucketName = 'vendor-additional-documents';
    }

    // Upload to Supabase with upsert enabled
    const uploadResult = await robustFileUploadService.uploadToSupabase(
      file.buffer,
      fileKeyInfo.fileKey,
      file.mimetype,
      bucketName,
      {
        ...fileKeyInfo,
        ...metadata
      }
    );

    // Skip database storage during upload - will be created later with real application ID
    let fileReference = null;
    console.log('📝 Skipping database reference storage during upload (will be created after application submission)');

    console.log(`✅ File uploaded robustly: ${fileKeyInfo.fileKey}`);
    if (fileReference && fileReference.id) {
      console.log(`   Database reference ID: ${fileReference.id}`);
    } else {
      console.log(`   Database reference: Skipped (temporary application ID)`);
    }

    return {
      success: true,
      fileKey: fileKeyInfo.fileKey,
      fileName: fileKeyInfo.fileName,
      url: uploadResult.publicUrl,
      size: file.buffer.length,
      mimetype: file.mimetype,
      uploadedAt: uploadResult.uploadedAt,
      bucket: bucketName,
      documentType,
      applicationId,
      databaseReference: fileReference,
      ...metadata
    };

  } catch (error) {
    console.error('❌ Error uploading file robustly:', error);
    throw error;
  }
};

// Local file storage fallback (for when Supabase is not available)
const uploadFileLocally = async (file, applicationId, documentType, metadata = {}) => {
  try {
    const fs = require('fs');
    const path = require('path');
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, '../uploads', documentType);
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    // Generate unique filename with timestamp
    const timestamp = Date.now();
    const fileExtension = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, fileExtension);
    const sanitizedBaseName = baseName
      .replace(/[^a-zA-Z0-9\s-_]/g, '')
      .replace(/\s+/g, '-')
      .toLowerCase();
    
    const fileName = `${applicationId}-${timestamp}-${sanitizedBaseName}${fileExtension}`;
    const filePath = path.join(uploadsDir, fileName);
    
    // Save file locally
    fs.writeFileSync(filePath, file.buffer);
    
    // Return local URL path with metadata
    return {
      success: true,
      fileKey: `${applicationId}/${documentType}/${fileName}`,
      fileName: fileName,
      url: `/uploads/${documentType}/${fileName}`,
      size: file.buffer.length,
      mimetype: file.mimetype,
      uploadedAt: new Date().toISOString(),
      bucket: 'local-storage',
      documentType,
      applicationId,
      fallback: true,
      ...metadata
    };
  } catch (error) {
    console.error('❌ Error uploading file locally:', error);
    throw error;
  }
};

// Enhanced validation middleware
const validateVendorApplication = [
  body('formData').notEmpty().withMessage('Form data is required'),
  body('formData').custom((value) => {
    try {
      console.log('Validating formData:', value);
      const formData = JSON.parse(value);
      console.log('Parsed formData keys:', Object.keys(formData));
      
      // Required business fields - make businessLicense optional for now
      if (!formData.companyName || !formData.businessType || !formData.taxId) {
        console.log('Missing business fields:', {
          companyName: !!formData.companyName,
          businessType: !!formData.businessType,
          taxId: !!formData.taxId,
          businessLicense: !!formData.businessLicense
        });
        throw new Error('Missing required business information (company name, business type, tax ID)');
      }
      
      // Required contact fields
      if (!formData.contactPersonName || !formData.primaryPhone || !formData.primaryEmail || !formData.businessAddress) {
        console.log('Missing contact fields:', {
          contactPersonName: !!formData.contactPersonName,
          primaryPhone: !!formData.primaryPhone,
          primaryEmail: !!formData.primaryEmail,
          businessAddress: !!formData.businessAddress
        });
        throw new Error('Missing required contact information');
      }
      
      // Required service fields
      if (!formData.servicesOffered || formData.servicesOffered.length === 0) {
        throw new Error('At least one service must be selected');
      }
      
      if (!formData.serviceAreas || formData.serviceAreas.length === 0) {
        throw new Error('At least one service area must be specified');
      }
      
      // Required financial fields
      if (!formData.bankName || !formData.accountNumber || !formData.routingNumber || !formData.paymentTerms) {
        console.log('Missing financial fields:', {
          bankName: !!formData.bankName,
          accountNumber: !!formData.accountNumber,
          routingNumber: !!formData.routingNumber,
          paymentTerms: !!formData.paymentTerms
        });
        throw new Error('Missing required financial information');
      }
      
      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.primaryEmail)) {
        throw new Error('Invalid email format');
      }
      
      // Phone validation (more lenient)
      const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
      if (!phoneRegex.test(formData.primaryPhone)) {
        throw new Error('Invalid phone number format');
      }
      
      return true;
    } catch (error) {
      console.log('Validation error:', error.message);
      throw new Error(`Validation error: ${error.message}`);
    }
  })
];

// Submit vendor application with enhanced security and validation
router.post('/submit', 
  vendorApplicationLimiter,
  securityLogger,
  inputSanitization,
  upload.fields([
    { name: 'businessLicenseFile', maxCount: 1 },
    { name: 'insuranceCertificate', maxCount: 1 },
    { name: 'taxForms', maxCount: 1 },
    { name: 'portfolioImages', maxCount: 15 },
    { name: 'additionalDocuments', maxCount: 5 }
  ]),
  validateFileUpload,
  fileUploadSecurity,
  validateVendorApplication,
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Validation errors:', errors.array());
        console.log('Request body keys:', Object.keys(req.body));
        console.log('Form data received:', req.body.formData);
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const formData = JSON.parse(req.body.formData);
      const files = req.files || {};

      // Debug: Log received files
      console.log('🔍 Files received on server:');
      Object.entries(files).forEach(([key, fileArray]) => {
        if (fileArray && fileArray.length > 0) {
          console.log(`${key}: ${fileArray.length} files`);
          fileArray.forEach((file, i) => {
            console.log(`  ${i}: ${file.originalname} (${file.size} bytes, ${file.mimetype})`);
          });
        } else {
          console.log(`${key}: no files`);
        }
      });

      // Security: Rate limiting check (basic implementation)
      const clientIP = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent') || '';

      // Check for duplicate applications (same email) - Production grade logic
      if (supabase) {
        const { data: existingApp } = await supabase
          .from('vendor_applications')
          .select('id, status, created_at')
          .eq('primary_email', formData.primaryEmail)
          .order('created_at', { ascending: false })
          .limit(1);

        if (existingApp && existingApp.length > 0) {
          const lastApp = existingApp[0];
          const daysSinceLastApp = (new Date() - new Date(lastApp.created_at)) / (1000 * 60 * 60 * 24);
          
          // Allow new applications if:
          // 1. Previous application was rejected (immediate reapplication allowed)
          // 2. Previous application is older than 7 days (not 30 days)
          // 3. Previous application is in 'needs_info' status (user can resubmit)
          if (daysSinceLastApp < 7 && 
              lastApp.status !== 'rejected' && 
              lastApp.status !== 'needs_info') {
            return res.status(400).json({
              success: false,
              message: `An application with this email already exists and is ${lastApp.status}. Please wait 7 days before submitting a new application, or contact support if you need to update your existing application.`,
              error: 'DUPLICATE_APPLICATION',
              existingStatus: lastApp.status,
              daysRemaining: Math.ceil(7 - daysSinceLastApp)
            });
          }
        }
      }

      // Generate temporary application ID for file uploads (will be replaced with real ID after DB insert)
      const tempApplicationId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Upload files using robust upload service
      const uploadedFiles = {};
      const uploadPromises = [];

      try {
        // Business License File (Required)
        if (files && files.businessLicenseFile && files.businessLicenseFile[0]) {
          const uploadPromise = uploadFileRobustly(
            files.businessLicenseFile[0],
            tempApplicationId,
            'business_license',
            {
              companyName: formData.companyName,
              required: true
            }
          );
          uploadPromises.push(uploadPromise.then(result => {
            uploadedFiles.businessLicenseFile = result;
          }));
        }

        // Insurance Certificate (Required)
        if (files && files.insuranceCertificate && files.insuranceCertificate[0]) {
          const uploadPromise = uploadFileRobustly(
            files.insuranceCertificate[0],
            tempApplicationId,
            'insurance_certificate',
            {
              companyName: formData.companyName,
              required: true
            }
          );
          uploadPromises.push(uploadPromise.then(result => {
            uploadedFiles.insuranceCertificate = result;
          }));
        }

        // Tax Forms (Optional)
        if (files && files.taxForms && files.taxForms[0]) {
          const uploadPromise = uploadFileRobustly(
            files.taxForms[0],
            tempApplicationId,
            'tax_forms',
            {
              companyName: formData.companyName,
              required: false
            }
          );
          uploadPromises.push(uploadPromise.then(result => {
            uploadedFiles.taxForms = result;
          }));
        }

        // Portfolio Images (Optional)
        if (files && files.portfolioImages && files.portfolioImages.length > 0) {
          uploadedFiles.portfolioImages = [];
          for (let i = 0; i < files.portfolioImages.length; i++) {
            const uploadPromise = uploadFileRobustly(
              files.portfolioImages[i],
              tempApplicationId,
              'portfolio_image',
              {
                companyName: formData.companyName,
                imageIndex: i,
                required: false
              }
            );
            uploadPromises.push(uploadPromise.then(result => {
              uploadedFiles.portfolioImages.push(result);
            }));
          }
        }

        // Additional Documents (Optional)
        if (files && files.additionalDocuments && files.additionalDocuments.length > 0) {
          uploadedFiles.additionalDocuments = [];
          for (let i = 0; i < files.additionalDocuments.length; i++) {
            const uploadPromise = uploadFileRobustly(
              files.additionalDocuments[i],
              tempApplicationId,
              'additional_document',
              {
                companyName: formData.companyName,
                documentIndex: i,
                required: false
              }
            );
            uploadPromises.push(uploadPromise.then(result => {
              uploadedFiles.additionalDocuments.push(result);
            }));
          }
        }

        // Wait for all uploads to complete
        await Promise.all(uploadPromises);
        console.log('✅ All files uploaded successfully with robust service');

      } catch (fileUploadError) {
        console.error('❌ File upload failed:', fileUploadError.message);
        return res.status(500).json({
          success: false,
          message: 'File upload failed. Please try again.',
          error: fileUploadError.message
        });
      }

      // Prepare enhanced application data for database
      const applicationData = {
        // Business Information
        company_name: formData.companyName,
        business_type: formData.businessType,
        tax_id: formData.taxId,
        business_license: formData.businessLicense,
        years_in_business: formData.yearsInBusiness,
        company_description: formData.companyDescription,
        business_size: formData.businessSize || 'small',
        
        // Contact & Location
        contact_person_name: formData.contactPersonName,
        job_title: formData.jobTitle,
        primary_phone: formData.primaryPhone,
        secondary_phone: formData.secondaryPhone,
        primary_email: formData.primaryEmail,
        secondary_email: formData.secondaryEmail,
        business_address: formData.businessAddress,
        city: formData.city,
        state: formData.state,
        zip_code: formData.zipCode,
        country: formData.country || 'United States',
        website: formData.website,
        social_media: formData.socialMedia || {},
        
        // Service Details
        services_offered: formData.servicesOffered,
        service_areas: formData.serviceAreas,
        specializations: formData.specializations || [],
        certifications: formData.certifications || [],
        working_hours: formData.workingHours,
        emergency_services: formData.emergencyServices || false,
        service_radius: formData.serviceRadius,
        minimum_job_value: formData.minimumJobValue,
        maximum_job_value: formData.maximumJobValue,
        
        // Financial Information
        bank_name: formData.bankName,
        account_number: formData.accountNumber,
        routing_number: formData.routingNumber,
        payment_terms: formData.paymentTerms,
        insurance_provider: formData.insuranceProvider,
        insurance_amount: formData.insuranceAmount,
        insurance_expiry_date: formData.insuranceExpiryDate,
        bonding_amount: formData.bondingAmount,
        bonding_provider: formData.bondingProvider,
        
        // Documents (store file keys and metadata)
        business_license_file: uploadedFiles.businessLicenseFile?.fileKey,
        business_license_expiry: formData.businessLicenseExpiry,
        insurance_certificate: uploadedFiles.insuranceCertificate?.fileKey,
        tax_forms: uploadedFiles.taxForms?.fileKey,
        portfolio_images: JSON.stringify(uploadedFiles.portfolioImages?.map(img => img.fileKey) || []),
        additional_documents: JSON.stringify(uploadedFiles.additionalDocuments?.map(doc => doc.fileKey) || []),
        
        // References
        references: formData.references || [],
        
        // Application Metadata
        application_data: {
          ...formData,
          uploadedFiles: uploadedFiles,
          submissionMetadata: {
            ipAddress: clientIP,
            userAgent: userAgent,
            timestamp: new Date().toISOString(),
            version: '2.0'
          }
        },
        ip_address: clientIP,
        user_agent: userAgent,
        source: formData.source || 'website',
        
        // Set initial status and priority
        status: 'pending',
        priority: formData.priority || 'normal'
      };

      // Insert application into database or local storage
      let applicationId;
      let status = 'pending';

      if (supabase) {
        try {
          // Use Supabase if configured
          const { data, error } = await supabase
            .from('vendor_applications')
            .insert([applicationData])
            .select()
            .single();

          if (error) {
            console.error('Supabase database error:', error);
            throw new Error(`Supabase error: ${error.message}`);
          }

          applicationId = data.id;
          status = data.status;
          console.log(`✅ Application saved to Supabase: ${applicationId}`);

          // Update file references with real application ID
          if (supabase && uploadedFiles) {
            try {
              await updateFileReferencesWithRealId(tempApplicationId, applicationId, uploadedFiles);
              console.log(`✅ File references updated with real application ID: ${applicationId}`);
            } catch (updateError) {
              console.warn('⚠️ Failed to update file references:', updateError.message);
              // Don't fail the application creation if file reference update fails
            }
          }
        } catch (supabaseError) {
          console.warn('⚠️ Supabase failed, falling back to local storage:', supabaseError.message);
          
          // Fallback to local storage
          const fs = require('fs');
          const path = require('path');
          
          // Create applications directory if it doesn't exist
          const applicationsDir = path.join(__dirname, '../data/applications');
          if (!fs.existsSync(applicationsDir)) {
            fs.mkdirSync(applicationsDir, { recursive: true });
          }
          
          // Generate unique application ID
          applicationId = `APP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          
          // Add metadata
          const applicationRecord = {
            id: applicationId,
            status: 'pending',
            created_at: new Date().toISOString(),
            supabase_fallback: true,
            supabase_error: supabaseError.message,
            ...applicationData
          };
          
          // Save to local file
          const filePath = path.join(applicationsDir, `${applicationId}.json`);
          fs.writeFileSync(filePath, JSON.stringify(applicationRecord, null, 2));
          
          console.log(`✅ Application saved locally (Supabase fallback): ${applicationId}`);
        }
      } else {
        // Use local storage fallback
        console.log('⚠️ Supabase not configured, using local storage fallback');
        const fs = require('fs');
        const path = require('path');
        
        // Create applications directory if it doesn't exist
        const applicationsDir = path.join(__dirname, '../data/applications');
        if (!fs.existsSync(applicationsDir)) {
          fs.mkdirSync(applicationsDir, { recursive: true });
        }
        
        // Generate unique application ID
        applicationId = `APP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Add metadata
        const applicationRecord = {
          id: applicationId,
          status: 'pending',
          created_at: new Date().toISOString(),
          ...applicationData
        };
        
        // Save to local file
        const filePath = path.join(applicationsDir, `${applicationId}.json`);
        fs.writeFileSync(filePath, JSON.stringify(applicationRecord, null, 2));
        
        console.log(`✅ Application saved locally: ${applicationId}`);
      }

      // Invalidate cache for this company's files
      if (formData.companyName) {
        smartCachingService.invalidateByPattern(formData.companyName);
        console.log(`🗑️ Cache invalidated for company: ${formData.companyName}`);
      }

      res.status(201).json({
        success: true,
        message: 'Application submitted successfully',
        data: {
          applicationId,
          status
        }
      });

    } catch (error) {
      console.error('Application submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
);

// Get all vendor applications with enhanced filtering (Admin only)
router.get('/admin/applications', 
  adminLimiter,
  securityLogger,
  authenticateAdmin, 
  async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      priority,
      search, 
      sortBy = 'created_at',
      sortOrder = 'desc',
      dateFrom,
      dateTo,
      hasDocuments,
      verificationStatus
    } = req.query;
    
    const offset = (page - 1) * limit;

    let query = supabase
      .from('vendor_applications')
      .select(`
        id,
        created_at,
        status,
        company_name,
        business_type,
        contact_person_name,
        primary_email,
        primary_phone,
        services_offered,
        service_areas,
        business_license_file,
        insurance_certificate,
        tax_forms,
        portfolio_images,
        additional_documents,
        business_address,
        city,
        state,
        zip_code,
        business_license,
        tax_id,
        years_in_business,
        business_size,
        company_description,
        job_title,
        specializations,
        certifications
      `)
      .order(sortBy, { ascending: sortOrder === 'asc' });

    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }

    if (search) {
      query = query.or(`company_name.ilike.%${search}%,contact_person_name.ilike.%${search}%,primary_email.ilike.%${search}%,business_license_file.ilike.%${search}%`);
    }

    if (dateFrom) {
      query = query.gte('created_at', dateFrom);
    }

    if (dateTo) {
      query = query.lte('created_at', dateTo);
    }

    if (hasDocuments === 'true') {
      query = query.not('business_license_file', 'is', null);
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Database error:', error);
      console.log('🔄 Trying local storage fallback for applications...');
      
      // Try local storage fallback
      try {
        const fs = require('fs');
        const path = require('path');
        
        const applicationsDir = path.join(__dirname, '../data/applications');
        
        if (!fs.existsSync(applicationsDir)) {
          return res.json({
            success: true,
            data: {
              applications: [],
              pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: 0,
                pages: 0
              },
              filters: {
                status,
                priority,
                search,
                dateFrom,
                dateTo,
                hasDocuments,
                verificationStatus
              }
            }
          });
        }
        
        // Read all application files
        const files = fs.readdirSync(applicationsDir);
        const applications = [];
        
        for (const file of files) {
          if (file.endsWith('.json')) {
            try {
              const filePath = path.join(applicationsDir, file);
              const fileContent = fs.readFileSync(filePath, 'utf8');
              const application = JSON.parse(fileContent);
              
              // Apply filters
              let include = true;
              
              if (status && application.status !== status) {
                include = false;
              }
              
              if (search) {
                const searchLower = search.toLowerCase();
                const matchesSearch = 
                  (application.company_name && application.company_name.toLowerCase().includes(searchLower)) ||
                  (application.contact_person_name && application.contact_person_name.toLowerCase().includes(searchLower)) ||
                  (application.primary_email && application.primary_email.toLowerCase().includes(searchLower));
                
                if (!matchesSearch) {
                  include = false;
                }
              }
              
              if (include) {
                applications.push(application);
              }
            } catch (fileError) {
              console.error(`Error reading application file ${file}:`, fileError);
            }
          }
        }
        
        // Sort applications
        applications.sort((a, b) => {
          const aDate = new Date(a.created_at);
          const bDate = new Date(b.created_at);
          return sortOrder === 'asc' ? aDate - bDate : bDate - aDate;
        });
        
        // Apply pagination
        const total = applications.length;
        const startIndex = offset;
        const endIndex = Math.min(startIndex + parseInt(limit), total);
        const paginatedApplications = applications.slice(startIndex, endIndex);
        
        console.log(`✅ Loaded ${paginatedApplications.length} applications from local storage`);
        
        return res.json({
          success: true,
          data: {
            applications: paginatedApplications,
            pagination: {
              page: parseInt(page),
              limit: parseInt(limit),
              total: total,
              pages: Math.ceil(total / limit)
            },
            filters: {
              status,
              priority,
              search,
              dateFrom,
              dateTo,
              hasDocuments,
              verificationStatus
            }
          }
        });
        
      } catch (fallbackError) {
        console.error('Local storage fallback error:', fallbackError);
        return res.status(500).json({
          success: false,
          message: 'Failed to fetch applications from both database and local storage',
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      data: {
        applications: data,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          pages: Math.ceil(count / limit)
        },
        filters: {
          status,
          priority,
          search,
          dateFrom,
          dateTo,
          hasDocuments,
          verificationStatus
        }
      }
    });

  } catch (error) {
    console.error('Fetch applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get application files using robust file system (Admin only)
router.get('/admin/applications/:id/files', 
  adminLimiter,
  securityLogger,
  authenticateAdmin, 
  async (req, res) => {
  try {
    const { id } = req.params;

    if (!supabase) {
      return res.status(500).json({
        success: false,
        message: 'Supabase not configured'
      });
    }

    // Get file references from database
    const fileReferences = await robustFileUploadService.getApplicationFiles(id);
    
    // Generate secure URLs for each file
    const filesWithUrls = await Promise.all(
      fileReferences.map(async (fileRef) => {
        const secureUrl = await robustFileUploadService.getSecureFileUrl(fileRef);
        return {
          ...fileRef,
          secureUrl,
          cacheBustedUrl: generateCacheBustedUrl(secureUrl, {
            uploadedAt: fileRef.uploaded_at,
            fileKey: fileRef.file_key
          })
        };
      })
    );

    res.json({
      success: true,
      data: {
        applicationId: id,
        files: filesWithUrls,
        totalFiles: filesWithUrls.length
      }
    });

  } catch (error) {
    console.error('Error fetching application files:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch application files',
      error: error.message
    });
  }
});

// Get single vendor application (Admin only)
router.get('/admin/applications/:id', 
  adminLimiter,
  securityLogger,
  authenticateAdmin, 
  async (req, res) => {
  try {
    const { id } = req.params;

    // First, try to determine if this is a UUID or custom ID format
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
    
    if (isUUID && supabase) {
      // Try Supabase first for UUID format IDs
      try {
        const { data, error } = await supabase
          .from('vendor_applications')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          console.warn('Supabase query failed for UUID:', error.message);
          throw error;
        }

        if (data) {
          // Get file references using robust file system
          try {
            const fileReferences = await robustFileUploadService.getApplicationFiles(id);
            
            // Generate secure URLs for each file
            const filesWithUrls = await Promise.all(
              fileReferences.map(async (fileRef) => {
                const secureUrl = await robustFileUploadService.getSecureFileUrl(fileRef);
                return {
                  ...fileRef,
                  secureUrl,
                  cacheBustedUrl: generateCacheBustedUrl(secureUrl, {
                    uploadedAt: fileRef.uploaded_at,
                    fileKey: fileRef.file_key
                  })
                };
              })
            );

            // Add file information to application data
            data.files = filesWithUrls;
            data.fileCount = filesWithUrls.length;
          } catch (fileError) {
            console.warn('Failed to load file references:', fileError.message);
            data.files = [];
            data.fileCount = 0;
          }

          return res.json({
            success: true,
            data
          });
        }
      } catch (supabaseError) {
        console.warn('Supabase query failed, falling back to local storage:', supabaseError.message);
        // Fall through to local storage fallback
      }
    }

    // Fallback to local file storage for custom ID formats or when Supabase fails
    console.log('🔄 Attempting to find application in local storage...');
    const fs = require('fs');
    const path = require('path');
    
    const applicationsDir = path.join(__dirname, '../data/applications');
    const filePath = path.join(applicationsDir, `${id}.json`);
    
    if (fs.existsSync(filePath)) {
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        const application = JSON.parse(content);
        
        console.log('✅ Found application in local storage');
        
        // Process documents with signed URLs
        if (application.business_license_file) {
          if (checkLocalFileExists(application.business_license_file)) {
            application.business_license_file = getDocumentUrl(application.business_license_file, application.id);
          } else {
            // Convert file key to full Supabase URL
            try {
              // If it's just a file key, construct the full Supabase URL
              if (!application.business_license_file.startsWith('http')) {
                application.business_license_file = convertFileKeyToUrl(application.business_license_file, 'vendor-licenses', 'business_license');
                console.log('✅ Converted business license file key to full URL:', application.business_license_file);
              } else {
                const signedUrl = await getSecureDocumentUrl(application.business_license_file, application.id);
                application.business_license_file = signedUrl;
              }
            } catch (error) {
              console.error('Error generating signed URL for business_license_file:', error);
            }
          }
        }
        if (application.insurance_certificate) {
          if (checkLocalFileExists(application.insurance_certificate)) {
            application.insurance_certificate = getDocumentUrl(application.insurance_certificate, application.id);
          } else {
            // Convert file key to full Supabase URL
            try {
              // If it's just a file key, construct the full Supabase URL
              if (!application.insurance_certificate.startsWith('http')) {
                application.insurance_certificate = convertFileKeyToUrl(application.insurance_certificate, 'vendor-insurance', 'insurance_certificate');
                console.log('✅ Converted insurance certificate file key to full URL:', application.insurance_certificate);
              } else {
                const signedUrl = await getSecureDocumentUrl(application.insurance_certificate, application.id);
                application.insurance_certificate = signedUrl;
              }
            } catch (error) {
              console.error('Error generating signed URL for insurance_certificate:', error);
            }
          }
        }
        if (application.tax_forms) {
          if (checkLocalFileExists(application.tax_forms)) {
            application.tax_forms = getDocumentUrl(application.tax_forms, application.id);
          } else {
            // Convert file key to full Supabase URL
            try {
              // If it's just a file key, construct the full Supabase URL
              if (!application.tax_forms.startsWith('http')) {
                application.tax_forms = convertFileKeyToUrl(application.tax_forms, 'vendor-tax-forms', 'tax_forms');
                console.log('✅ Converted tax forms file key to full URL:', application.tax_forms);
              } else {
                const signedUrl = await getSecureDocumentUrl(application.tax_forms, application.id);
                application.tax_forms = signedUrl;
              }
            } catch (error) {
              console.error('Error generating signed URL for tax_forms:', error);
            }
          }
        }
        
        // Handle portfolio images array
        if (application.portfolio_images && Array.isArray(application.portfolio_images)) {
          application.portfolio_images = application.portfolio_images.map(img => {
            if (typeof img === 'string') {
              if (checkLocalFileExists(img)) {
                return getDocumentUrl(img, application.id);
              } else if (!img.startsWith('http')) {
                // Convert file key to full Supabase URL
                const fullUrl = convertFileKeyToUrl(img, 'vendor-portfolio', 'portfolio_image');
                console.log('✅ Converted portfolio image file key to full URL:', fullUrl);
                return fullUrl;
              }
            } else if (typeof img === 'object' && img.url) {
              if (checkLocalFileExists(img.url)) {
                return { ...img, url: getDocumentUrl(img.url, application.id) };
              } else if (!img.url.startsWith('http')) {
                // Convert file key to full Supabase URL
                const fullUrl = convertFileKeyToUrl(img.url, 'vendor-portfolio', 'portfolio_image');
                console.log('✅ Converted portfolio image object file key to full URL:', fullUrl);
                return { ...img, url: fullUrl };
              }
            }
            return img;
          });
        }
        
        // Handle additional documents array
        if (application.additional_documents && Array.isArray(application.additional_documents)) {
          application.additional_documents = application.additional_documents.map(doc => {
            if (typeof doc === 'string') {
              if (checkLocalFileExists(doc)) {
                return getDocumentUrl(doc, application.id);
              } else if (!doc.startsWith('http')) {
                // Convert file key to full Supabase URL
                const baseUrl = `https://nkgbolrmuifaabdvejdo.supabase.co/storage/v1/object/public/vendor-additional-documents`;
                const fullUrl = `${baseUrl}/${doc}`;
                console.log('✅ Converted additional document file key to full URL:', fullUrl);
                return fullUrl;
              }
            } else if (typeof doc === 'object' && doc.url) {
              if (checkLocalFileExists(doc.url)) {
                return { ...doc, url: getDocumentUrl(doc.url, application.id) };
              } else if (!doc.url.startsWith('http')) {
                // Convert file key to full Supabase URL
                const baseUrl = `https://nkgbolrmuifaabdvejdo.supabase.co/storage/v1/object/public/vendor-additional-documents`;
                const fullUrl = `${baseUrl}/${doc.url}`;
                console.log('✅ Converted additional document object file key to full URL:', fullUrl);
                return { ...doc, url: fullUrl };
              }
            }
            return doc;
          });
        }
        
        return res.json({
          success: true,
          data: application
        });
      } catch (fileError) {
        console.error('Error reading local application file:', fileError);
        return res.status(500).json({
          success: false,
          message: 'Failed to read application file',
          error: fileError.message
        });
      }
    }

    // Application not found in either Supabase or local storage
    return res.status(404).json({
      success: false,
      message: 'Application not found'
    });

  } catch (error) {
    console.error('Fetch application error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Update review checklist section (Admin only)
router.patch('/admin/applications/:id/checklist/:section',
  adminLimiter,
  authenticateAdmin,
  [
    body('checked').isBoolean().withMessage('Checked must be a boolean')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { id, section } = req.params;
      const { checked } = req.body;

      // Valid sections
      const validSections = ['business_information', 'contact_information', 'service_details', 'financial_information', 'documents_verification'];
      if (!validSections.includes(section)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid section name'
        });
      }

      // Get current application
      const { data: application, error: fetchError } = await supabase
        .from('vendor_applications')
        .select('review_checklist')
        .eq('id', id)
        .single();

      if (fetchError || !application) {
        return res.status(404).json({
          success: false,
          message: 'Application not found'
        });
      }

      // Update checklist
      const checklist = application.review_checklist || {};
      checklist[section] = {
        checked: checked,
        checked_at: checked ? new Date().toISOString() : null
      };

      // Calculate progress
      const totalSections = 5;
      const checkedSections = Object.values(checklist).filter(s => s.checked).length;
      const progress = Math.round((checkedSections / totalSections) * 100);

      // Update in database
      const { data: updated, error: updateError } = await supabase
        .from('vendor_applications')
        .update({
          review_checklist: checklist,
          review_progress: progress
        })
        .eq('id', id)
        .select()
        .single();

      if (updateError) {
        return res.status(500).json({
          success: false,
          message: 'Failed to update checklist'
        });
      }

      res.json({
        success: true,
        data: {
          checklist: updated.review_checklist,
          progress: updated.review_progress
        }
      });

    } catch (error) {
      console.error('Update checklist error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
);

// Test route to verify backend is working
router.get('/admin/test', (req, res) => {
  console.log('🧪 TEST ROUTE HIT');
  res.json({ message: 'Backend is working', timestamp: new Date().toISOString() });
});

// Update application status (Admin only) - WITH VALIDATION
router.patch('/admin/applications/:id/status', 
  adminLimiter,
  securityLogger,
  inputSanitization,
  authenticateAdmin,
  [
    body('status').isIn(['approved', 'rejected', 'needs_info', 'under_review', 'on_hold']).withMessage('Invalid status'),
    body('adminNotes').optional().isString(),
    body('adminFeedback').optional().isString()
  ],
  async (req, res) => {
    try {
      console.log('🚀 STATUS UPDATE ROUTE HIT');
      console.log('Request params:', req.params);
      console.log('Request body:', req.body);
      
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('❌ Validation errors:', errors.array());
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { status, adminNotes, adminFeedback } = req.body;
      const adminId = req.admin.id;
      
      console.log(`🎯 Processing status update for application ${id} to status: ${status}`);

      // For approval, validate that review checklist is 100% complete
      // UNLESS admin provides notes indicating quick approval
      const isQuickApproval = adminNotes && adminNotes.toLowerCase().includes('quick approved');
      
      if (status === 'approved' && !isQuickApproval) {
        const { data: application, error: fetchError } = await supabase
          .from('vendor_applications')
          .select('review_progress, review_checklist')
          .eq('id', id)
          .single();

        if (!fetchError && application) {
          const progress = application.review_progress || 0;
          if (progress < 100) {
            return res.status(400).json({
              success: false,
              message: 'Cannot approve: All review sections must be completed (100% progress required). Use "View Details" to complete the checklist, or use quick approval for bypass.',
              currentProgress: progress,
              requiredProgress: 100,
              checklistRequired: true
            });
          }
        }
      }

      // Check if this is a UUID or custom ID format
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
      let data = null;
      let error = null;

      // First, verify the application exists before attempting to update
      console.log(`🔍 Verifying application ${id} exists before update...`);
      let applicationExists = false;
      
      if (isUUID && supabase) {
        // Check if application exists in Supabase
        const { data: existingApp, error: checkError } = await supabase
          .from('vendor_applications')
          .select('id')
          .eq('id', id)
          .single();
        
        if (!checkError && existingApp) {
          applicationExists = true;
          console.log('✅ Application found in Supabase');
        } else {
          console.log('❌ Application not found in Supabase:', checkError?.message);
        }
      } else {
        // Check if application exists in local storage
        const fs = require('fs');
        const path = require('path');
        const applicationsDir = path.join(__dirname, '../data/applications');
        const filePath = path.join(applicationsDir, `${id}.json`);
        
        if (fs.existsSync(filePath)) {
          applicationExists = true;
          console.log('✅ Application found in local storage');
        } else {
          console.log('❌ Application not found in local storage');
        }
      }

      if (!applicationExists) {
        return res.status(404).json({
          success: false,
          message: 'Application not found. The application may have been deleted or there may be a data synchronization issue.',
          debug: {
            applicationId: id,
            isUUID: isUUID,
            expectedDataSource: isUUID ? 'Supabase' : 'Local Storage'
          }
        });
      }

      if (isUUID && supabase) {
        // Try Supabase first for UUID format IDs
        try {
          console.log(`🔄 Attempting Supabase update for application ${id}`);
          
          // Prepare update data - only include reviewed_by if it's a valid UUID
          const updateData = {
            status,
            admin_notes: adminNotes,
            admin_feedback: adminFeedback,
            reviewed_at: new Date().toISOString()
          };
          
          // Only set reviewed_by if adminId is a valid UUID (not dev-admin)
          const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(adminId);
          if (isValidUUID) {
            updateData.reviewed_by = adminId;
          }
          
          const result = await supabase
            .from('vendor_applications')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();
          
          data = result.data;
          error = result.error;
          
          if (error) {
            console.error('❌ Supabase update error:', error);
          } else if (data) {
            console.log('✅ Supabase update successful');
          } else {
            console.warn('⚠️ Supabase update returned no data and no error');
          }
        } catch (supabaseError) {
          console.error('❌ Supabase update exception:', supabaseError.message);
          error = supabaseError;
        }
      }

      if (error || !data) {
        // For UUID format IDs, if Supabase fails, don't fall back to local storage
        // as they use different ID formats and this causes data inconsistency
        if (isUUID) {
          console.error('❌ Supabase update failed for UUID application:', id);
          console.error('Error details:', error);
          return res.status(404).json({
            success: false,
            message: 'Application not found in database. The application may have been deleted or there may be a data synchronization issue.',
            debug: {
              applicationId: id,
              isUUID: true,
              supabaseError: error?.message || 'Unknown error'
            }
          });
        }
        
        // Fallback to local file storage only for custom ID formats
        console.log('🔄 Attempting to update application in local storage...');
        const fs = require('fs');
        const path = require('path');
        
        const applicationsDir = path.join(__dirname, '../data/applications');
        const filePath = path.join(applicationsDir, `${id}.json`);
        
        if (fs.existsSync(filePath)) {
          try {
            const content = fs.readFileSync(filePath, 'utf8');
            const application = JSON.parse(content);
            
            // Update the application data
            application.status = status;
            application.admin_notes = adminNotes;
            application.admin_feedback = adminFeedback;
            application.reviewed_by = adminId;
            application.reviewed_at = new Date().toISOString();
            application.updated_at = new Date().toISOString();
            
            // Save the updated application
            fs.writeFileSync(filePath, JSON.stringify(application, null, 2));
            
            console.log('✅ Updated application in local storage');
            data = application;
            error = null;
          } catch (fileError) {
            console.error('Error updating local application file:', fileError);
            return res.status(500).json({
              success: false,
              message: 'Failed to update application file',
              error: fileError.message
            });
          }
        } else {
          return res.status(404).json({
            success: false,
            message: 'Application not found'
          });
        }
      }

      if (error) {
        console.error('Database error:', error);
        return res.status(500).json({
          success: false,
          message: 'Failed to update application',
          error: error.message
        });
      }

      // Log the action (only if Supabase is available)
      if (supabase) {
        try {
          await supabase
            .from('application_actions')
            .insert([{
              application_id: id,
              admin_id: adminId,
              action_type: status,
              action_data: { status, adminNotes, adminFeedback },
              notes: adminNotes
            }]);
        } catch (actionError) {
          console.warn('Failed to log action to Supabase:', actionError.message);
          // Don't fail the request if action logging fails
        }
      }

      // Send email notification to vendor
      try {
        console.log(`📧 Attempting to send status notification email to ${data.primary_email}...`);
        const emailResult = await emailService.sendVendorStatusEmail(
          data.primary_email,
          data.company_name,
          status,
          {
            adminNotes,
            adminFeedback,
            applicationId: id
          }
        );
        
        if (emailResult.success) {
          console.log(`✅ Status notification email sent successfully to ${data.primary_email}`);
          console.log(`   Message ID: ${emailResult.messageId}`);
        } else {
          console.warn(`⚠️ Email not sent: ${emailResult.message}`);
          if (emailResult.warning) {
            console.warn(`   ${emailResult.warning}`);
          }
        }
      } catch (emailError) {
        console.error('❌ Failed to send status notification email:', emailError.message);
        console.error('   Stack:', emailError.stack);
        // Don't fail the request if email fails, but log it clearly
        console.warn('⚠️ Status update completed, but email notification failed');
      }

      res.json({
        success: true,
        message: 'Application status updated successfully',
        data
      });

    } catch (error) {
      console.error('❌ Update application error:', error);
      console.error('❌ Error stack:', error.stack);
      console.error('❌ Request details:', {
        params: req.params,
        body: req.body,
        adminId: req.admin?.id
      });
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
);

// Get dashboard statistics (Admin only)
router.get('/admin/dashboard/stats', authenticateAdmin, async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({
        success: false,
        message: 'Supabase not configured'
      });
    }

    // Get total applications count
    const { count: totalApplications, error: totalError } = await supabase
      .from('vendor_applications')
      .select('*', { count: 'exact', head: true });

    if (totalError) {
      throw totalError;
    }

    // Get applications by status
    const { data: statusData, error: statusError } = await supabase
      .from('vendor_applications')
      .select('status');

    if (statusError) {
      throw statusError;
    }

    // Calculate status counts
    const statusCounts = statusData.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {});

    // Get applications from last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { count: recentApplications, error: recentError } = await supabase
      .from('vendor_applications')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', thirtyDaysAgo.toISOString());

    if (recentError) {
      throw recentError;
    }

    const stats = {
      totalApplications: totalApplications || 0,
      pendingApplications: statusCounts.pending || 0,
      approvedApplications: statusCounts.approved || 0,
      rejectedApplications: statusCounts.rejected || 0,
      recentApplications: recentApplications || 0,
      needsInfoApplications: statusCounts.needs_info || 0
    };

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get application actions history (Admin only)
router.get('/admin/applications/:id/actions', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('application_actions')
      .select(`
        *,
        admin_users (
          username,
          full_name
        )
      `)
      .eq('application_id', id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Database error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch application actions',
        error: error.message
      });
    }

    res.json({
      success: true,
      data
    });

  } catch (error) {
    console.error('Fetch actions error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Secure document access endpoint (Admin only)
router.get('/admin/documents/:applicationId/:documentType', authenticateAdmin, async (req, res) => {
  try {
    const { applicationId, documentType } = req.params;
    const { token } = req.query;

    // Verify admin token
    if (!token || token !== req.admin.token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized access to documents'
      });
    }

    // Get application to verify document exists
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(applicationId);
    let application = null;
    let appError = null;

    if (isUUID && supabase) {
      // Try Supabase first for UUID format IDs
      try {
        const result = await supabase
          .from('vendor_applications')
          .select('id, company_name, business_license_file, insurance_certificate, tax_forms, portfolio_images, additional_documents')
          .eq('id', applicationId)
          .single();
        
        application = result.data;
        appError = result.error;
      } catch (supabaseError) {
        console.warn('Supabase query failed for document access, falling back to local storage:', supabaseError.message);
        appError = supabaseError;
      }
    }

    if (appError || !application) {
      // Fallback to local file storage for custom ID formats or when Supabase fails
      console.log('🔄 Attempting to find application in local storage for document access...');
      const fs = require('fs');
      const path = require('path');
      
      const applicationsDir = path.join(__dirname, '../data/applications');
      const filePath = path.join(applicationsDir, `${applicationId}.json`);
      
      if (fs.existsSync(filePath)) {
        try {
          const content = fs.readFileSync(filePath, 'utf8');
          application = JSON.parse(content);
          appError = null;
        } catch (fileError) {
          console.error('Error reading local application file for document access:', fileError);
          appError = fileError;
        }
      }
    }

    if (appError || !application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    let documentUrl = null;
    let documentInfo = null;

    switch (documentType) {
      case 'business-license':
        documentUrl = application.business_license_file;
        documentInfo = { type: 'Business License', required: true };
        // Convert to local URL if file exists locally
        if (documentUrl && checkLocalFileExists(documentUrl)) {
          documentUrl = getDocumentUrl(documentUrl, applicationId);
        }
        break;
      case 'insurance':
        documentUrl = application.insurance_certificate;
        documentInfo = { type: 'Insurance Certificate', required: true };
        // Convert to local URL if file exists locally
        if (documentUrl && checkLocalFileExists(documentUrl)) {
          documentUrl = getDocumentUrl(documentUrl, applicationId);
        }
        break;
      case 'tax-forms':
        documentUrl = application.tax_forms;
        documentInfo = { type: 'Tax Forms', required: false };
        // Convert to local URL if file exists locally
        if (documentUrl && checkLocalFileExists(documentUrl)) {
          documentUrl = getDocumentUrl(documentUrl, applicationId);
        }
        break;
      case 'portfolio':
        if (application.portfolio_images && application.portfolio_images.length > 0) {
          // Convert URLs to local URLs if files exist locally
          const convertedImages = application.portfolio_images.map(img => {
            if (typeof img === 'string' && checkLocalFileExists(img)) {
              return getDocumentUrl(img, applicationId);
            } else if (typeof img === 'object' && img.url && checkLocalFileExists(img.url)) {
              return { ...img, url: getDocumentUrl(img.url, applicationId) };
            }
            return img;
          });
          
          return res.json({
            success: true,
            data: {
              type: 'Portfolio Images',
              images: convertedImages,
              count: convertedImages.length
            }
          });
        }
        break;
      case 'additional':
        if (application.additional_documents && application.additional_documents.length > 0) {
          // Convert URLs to local URLs if files exist locally
          const convertedDocuments = application.additional_documents.map(doc => {
            if (typeof doc === 'string' && checkLocalFileExists(doc)) {
              return getDocumentUrl(doc, applicationId);
            } else if (typeof doc === 'object' && doc.url && checkLocalFileExists(doc.url)) {
              return { ...doc, url: getDocumentUrl(doc.url, applicationId) };
            }
            return doc;
          });
          
          return res.json({
            success: true,
            data: {
              type: 'Additional Documents',
              documents: convertedDocuments,
              count: convertedDocuments.length
            }
          });
        }
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid document type'
        });
    }

    if (!documentUrl) {
      return res.status(404).json({
        success: false,
        message: `${documentInfo?.type || 'Document'} not found for this application`
      });
    }

    // Log document access (only if Supabase is available)
    if (supabase) {
      try {
        await supabase
          .from('application_actions')
          .insert([{
            application_id: applicationId,
            admin_id: req.admin.id,
            action_type: 'document_access',
            action_data: { documentType, documentUrl },
            notes: `Accessed ${documentInfo.type} document`
          }]);
      } catch (actionError) {
        console.warn('Failed to log document access action to Supabase:', actionError.message);
        // Don't fail the request if action logging fails
      }
    }

    res.json({
      success: true,
      data: {
        url: documentUrl,
        type: documentInfo.type,
        required: documentInfo.required,
        companyName: application.company_name,
        applicationId
      }
    });

  } catch (error) {
    console.error('Document access error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Bulk delete applications (Admin only)
router.delete('/admin/applications/bulk-delete', 
  adminLimiter,
  securityLogger,
  authenticateAdmin,
  [
    body('applicationIds').isArray().withMessage('Application IDs must be an array'),
    body('applicationIds.*').isString().withMessage('Each application ID must be a string')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { applicationIds } = req.body;
      console.log(`🗑️ Bulk deleting ${applicationIds.length} applications`);

      const deletedIds = [];
      const failedIds = [];

      for (const id of applicationIds) {
        try {
          // Try to delete from Supabase if it's a UUID
          const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
          
          if (isUUID && supabase) {
            try {
              const { error: supabaseError } = await supabase
                .from('vendor_applications')
                .delete()
                .eq('id', id);

              if (supabaseError) {
                console.warn(`Supabase delete failed for ${id}:`, supabaseError.message);
              }
            } catch (supabaseError) {
              console.warn(`Supabase delete error for ${id}:`, supabaseError.message);
            }
          }

          // Delete from local storage
          const fs = require('fs');
          const path = require('path');
          
          const applicationsDir = path.join(__dirname, '../data/applications');
          const filePath = path.join(applicationsDir, `${id}.json`);
          
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }

          deletedIds.push(id);
        } catch (error) {
          console.error(`Error deleting application ${id}:`, error);
          failedIds.push(id);
        }
      }

      // Log the bulk deletion
      console.log(`📝 Request: {
  timestamp: '${new Date().toISOString()}',
  method: 'DELETE',
  url: '/admin/applications/bulk-delete',
  ip: '${req.ip}',
  userAgent: '${req.get('User-Agent')}',
  statusCode: 200,
  duration: '${Date.now() - req.startTime}ms',
  adminUser: '${req.adminUser?.username || 'admin'}',
  deletedCount: ${deletedIds.length},
  failedCount: ${failedIds.length}
}`);

      res.json({
        success: true,
        message: `Successfully deleted ${deletedIds.length} applications`,
        data: {
          deletedIds,
          failedIds,
          totalRequested: applicationIds.length,
          totalDeleted: deletedIds.length,
          totalFailed: failedIds.length
        }
      });

    } catch (error) {
      console.error('Error in bulk delete:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete applications',
        error: error.message
      });
    }
  }
);

// Delete single application (Admin only)
router.delete('/admin/applications/:id', 
  adminLimiter,
  securityLogger,
  authenticateAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`🗑️ Deleting application: ${id}`);

      // First, try to delete from Supabase if it's a UUID
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
      
      if (isUUID && supabase) {
        try {
          const { error: supabaseError } = await supabase
            .from('vendor_applications')
            .delete()
            .eq('id', id);

          if (supabaseError) {
            console.warn('Supabase delete failed:', supabaseError.message);
          } else {
            console.log('✅ Deleted from Supabase database');
          }
        } catch (supabaseError) {
          console.warn('Supabase delete error:', supabaseError.message);
        }
      }

      // Delete from local storage
      const fs = require('fs');
      const path = require('path');
      
      const applicationsDir = path.join(__dirname, '../data/applications');
      const filePath = path.join(applicationsDir, `${id}.json`);
      
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
          console.log('✅ Deleted from local storage');
        } catch (fileError) {
          console.error('Error deleting local file:', fileError);
        }
      }

      // Log the deletion
      console.log(`📝 Request: {
  timestamp: '${new Date().toISOString()}',
  method: 'DELETE',
  url: '/admin/applications/${id}',
  ip: '${req.ip}',
  userAgent: '${req.get('User-Agent')}',
  statusCode: 200,
  duration: '${Date.now() - req.startTime}ms',
  adminUser: '${req.adminUser?.username || 'admin'}'
}`);

      res.json({
        success: true,
        message: 'Application deleted successfully',
        data: { deletedId: id }
      });

    } catch (error) {
      console.error('Error deleting application:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete application',
        error: error.message
      });
    }
  }
);

// Bulk status update endpoint (Admin only)
router.patch('/admin/applications/bulk-update', 
  authenticateAdmin,
  [
    body('applicationIds').isArray().withMessage('Application IDs must be an array'),
    body('status').isIn(['approved', 'rejected', 'needs_info', 'on_hold', 'under_review']).withMessage('Invalid status'),
    body('adminNotes').optional().isString(),
    body('adminFeedback').optional().isString()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { applicationIds, status, adminNotes, adminFeedback } = req.body;
      const adminId = req.admin.id;

      // Update multiple applications
      const { data, error } = await supabase
        .from('vendor_applications')
        .update({
          status,
          admin_notes: adminNotes,
          admin_feedback: adminFeedback,
          reviewed_by: adminId,
          reviewed_at: new Date().toISOString()
        })
        .in('id', applicationIds)
        .select();

      if (error) {
        console.error('Database error:', error);
        return res.status(500).json({
          success: false,
          message: 'Failed to update applications',
          error: error.message
        });
      }

      // Log bulk action
      const actionPromises = applicationIds.map(appId => 
        supabase
          .from('application_actions')
          .insert([{
            application_id: appId,
            admin_id: adminId,
            action_type: 'bulk_status_update',
            action_data: { status, adminNotes, adminFeedback, bulkUpdate: true },
            notes: `Bulk status update to ${status}`
          }])
      );

      await Promise.all(actionPromises);

      res.json({
        success: true,
        message: `Successfully updated ${data.length} applications`,
        data: {
          updatedCount: data.length,
          status,
          applicationIds
        }
      });

    } catch (error) {
      console.error('Bulk update error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
);

// Test endpoint without file uploads
router.post('/test-submit', [
  body('formData').notEmpty().withMessage('Form data is required')
], async (req, res) => {
  try {
    const formData = JSON.parse(req.body.formData);
    
    // Validate form data
    if (!formData.companyName || !formData.businessType || !formData.taxId || 
        !formData.businessLicense || !formData.contactPersonName || 
        !formData.primaryPhone || !formData.primaryEmail || !formData.businessAddress ||
        !formData.servicesOffered || formData.servicesOffered.length === 0 ||
        !formData.serviceAreas || formData.serviceAreas.length === 0 ||
        !formData.bankName || !formData.accountNumber || !formData.routingNumber || 
        !formData.paymentTerms) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: [{ msg: 'All required fields must be filled' }]
      });
    }

    // Prepare application data for database
    const applicationData = {
      company_name: formData.companyName,
      business_type: formData.businessType,
      tax_id: formData.taxId,
      business_license: formData.businessLicense,
      years_in_business: formData.yearsInBusiness,
      company_description: formData.companyDescription,
      contact_person_name: formData.contactPersonName,
      job_title: formData.jobTitle,
      primary_phone: formData.primaryPhone,
      primary_email: formData.primaryEmail,
      business_address: formData.businessAddress,
      city: formData.city,
      state: formData.state,
      zip_code: formData.zipCode,
      website: formData.website,
      services_offered: formData.servicesOffered,
      service_areas: formData.serviceAreas,
      specializations: formData.specializations || [],
      certifications: formData.certifications || [],
      working_hours: formData.workingHours,
      emergency_services: formData.emergencyServices || false,
      bank_name: formData.bankName,
      account_number: formData.accountNumber,
      routing_number: formData.routingNumber,
      payment_terms: formData.paymentTerms,
      insurance_provider: formData.insuranceProvider,
      insurance_amount: formData.insuranceAmount,
      vendor_references: formData.references || [],
      application_data: formData
    };

    // Insert application into database or local storage
    let applicationId;
    let status = 'pending';

    if (supabase) {
      // Use Supabase if configured
      const { data, error } = await supabase
        .from('vendor_applications')
        .insert([applicationData])
        .select()
        .single();

      if (error) {
        console.error('Database error:', error);
        return res.status(500).json({
          success: false,
          message: 'Failed to submit application',
          error: error.message
        });
      }

      applicationId = data.id;
      status = data.status;
    } else {
      // Use local storage fallback
      console.log('⚠️ Supabase not configured, using local storage fallback');
      const fs = require('fs');
      const path = require('path');
      
      // Create applications directory if it doesn't exist
      const applicationsDir = path.join(__dirname, '../data/applications');
      if (!fs.existsSync(applicationsDir)) {
        fs.mkdirSync(applicationsDir, { recursive: true });
      }
      
      // Generate unique application ID
      applicationId = `APP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Add metadata
      const applicationRecord = {
        id: applicationId,
        status: 'pending',
        created_at: new Date().toISOString(),
        ...applicationData
      };
      
      // Save to local file
      const filePath = path.join(applicationsDir, `${applicationId}.json`);
      fs.writeFileSync(filePath, JSON.stringify(applicationRecord, null, 2));
      
      console.log(`✅ Application saved locally: ${applicationId}`);
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        applicationId,
        status
      }
    });

  } catch (error) {
    console.error('Application submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Migration endpoint (Admin only)
router.post('/migrate-local-to-supabase', authenticateAdmin, async (req, res) => {
  try {
    const result = await migrateLocalApplicationsToSupabase();
    
    res.json({
      success: true,
      message: 'Migration completed',
      data: result
    });
  } catch (error) {
    console.error('Migration endpoint error:', error);
    res.status(500).json({
      success: false,
      message: 'Migration failed',
      error: error.message
    });
  }
});

// Fix database constraint endpoint (Admin only)
router.post('/fix-status-constraint', authenticateAdmin, async (req, res) => {
  try {
    console.log('🔧 Fixing vendor_applications status constraint...');
    
    if (!supabase) {
      return res.status(500).json({
        success: false,
        message: 'Supabase not configured'
      });
    }

    // Since we can't directly execute DDL in Supabase, we'll test if on_hold works
    // by trying to update an application to on_hold status
    console.log('🧪 Testing on_hold status update...');
    
    // Try to update a test application to on_hold
    const testUpdate = await supabase
      .from('vendor_applications')
      .update({ status: 'on_hold' })
      .eq('id', '28624165-5bd3-460d-b4f9-53878a7edd0b')
      .select();

    if (testUpdate.error) {
      console.error('❌ on_hold status not allowed:', testUpdate.error);
      
      // The constraint needs to be fixed manually in Supabase dashboard
      return res.status(500).json({
        success: false,
        message: 'Database constraint needs to be updated manually. Please run this SQL in Supabase dashboard:',
        sql: `ALTER TABLE vendor_applications DROP CONSTRAINT IF EXISTS vendor_applications_status_check;
              ALTER TABLE vendor_applications ADD CONSTRAINT vendor_applications_status_check 
              CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'needs_info', 'on_hold'));`,
        error: testUpdate.error.message
      });
    }

    console.log('✅ on_hold status is already working!');
    
    res.json({
      success: true,
      message: 'on_hold status is working correctly!',
      data: {
        constraintWorking: true,
        allowedStatuses: ['pending', 'under_review', 'approved', 'rejected', 'needs_info', 'on_hold']
      }
    });
  } catch (error) {
    console.error('❌ Fix constraint error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fix constraint',
      error: error.message
    });
  }
});

// Clear test applications endpoint (Admin only) - for development/testing
router.delete('/clear-test-applications', authenticateAdmin, async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({
        success: false,
        message: 'Supabase not configured'
      });
    }

    // Delete applications with test emails
    const { data, error } = await supabase
      .from('vendor_applications')
      .delete()
      .or('primary_email.like.%@example.com,primary_email.like.%test%,primary_email.like.%demo%');

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      message: 'Test applications cleared',
      deletedCount: data?.length || 0
    });
  } catch (error) {
    console.error('Clear test applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear test applications',
      error: error.message
    });
  }
});

// Serve local files (for fallback when Supabase URLs are invalid)
// This endpoint accepts authentication via query parameters for browser access
router.get('/local-files/:folder/:filename', smartCachingMiddleware, invalidateCacheMiddleware, async (req, res) => {
  try {
    const { folder, filename } = req.params;
    const { token, devBypass } = req.query;
    
    // Authentication check - accept both headers and query parameters
    const authToken = req.header('Authorization')?.replace('Bearer ', '') || token;
    const authDevBypass = req.header('X-Dev-Bypass') || devBypass;
    
    // Allow access if:
    // 1. Valid JWT token is provided, OR
    // 2. Dev bypass is present (for development)
    if (!authToken && !authDevBypass) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }
    
    // If token is provided, verify it
    if (authToken) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(authToken, process.env.JWT_SECRET);
        if (decoded.role !== 'admin') {
          return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
          });
        }
      } catch (jwtError) {
        return res.status(401).json({
          success: false,
          message: 'Invalid token.'
        });
      }
    }
    
    // Security: Only allow specific folders
    const allowedFolders = ['business-licenses', 'insurance-certificates', 'portfolio-images', 'tax-forms', 'additional-documents'];
    if (!allowedFolders.includes(folder)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this folder'
      });
    }
    
    const fs = require('fs');
    const path = require('path');
    
    const filePath = path.join(__dirname, '../uploads', folder, filename);
    
    // Security: Check if file exists and is within allowed directory
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    // Security: Prevent directory traversal
    const resolvedPath = path.resolve(filePath);
    const uploadsDir = path.resolve(path.join(__dirname, '../uploads'));
    if (!resolvedPath.startsWith(uploadsDir)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    // Get file stats for metadata
    const stats = fs.statSync(filePath);
    
    // Set appropriate headers with smart caching
    const ext = path.extname(filename).toLowerCase();
    const mimeTypes = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    };
    
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    
    // Extract version from filename for metadata
    const extractVersionFromFilename = (filename) => {
      const versionMatch = filename.match(/-v(\d+)-/);
      return versionMatch ? parseInt(versionMatch[1]) : 1;
    };
    
    // Get smart cache headers
    const cacheHeaders = smartCachingService.getCacheHeaders(filePath, {
      filename,
      folder,
      lastModified: stats.mtime.toISOString(),
      size: stats.size,
      version: extractVersionFromFilename(filename)
    });
    
    // Check if client cache is valid
    if (smartCachingService.isCacheValid(req, cacheHeaders.ETag, cacheHeaders['Last-Modified'])) {
      return res.status(304).end(); // Not Modified
    }
    
    // Set headers
    res.set({
      'Content-Type': contentType,
      'Content-Disposition': `inline; filename="${filename}"`,
      ...cacheHeaders
    });
    
    // Register file in cache registry
    smartCachingService.registerFile(filePath, {
      filename,
      folder,
      lastModified: stats.mtime.toISOString(),
      size: stats.size,
      version: extractVersionFromFilename(filename)
    });
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
    
  } catch (error) {
    console.error('Error serving local file:', error);
    res.status(500).json({
      success: false,
      message: 'Error serving file',
      error: error.message
    });
  }
});

// Serve documents (for admin viewing)
router.get('/documents/:applicationId/:documentPath(*)', async (req, res) => {
  try {
    const { applicationId, documentPath } = req.params;
    
    // Get the admin token from headers
    const authHeader = req.header('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authorization token required'
      });
    }

    // Verify admin token
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Admin privileges required'
        });
      }
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    // Determine document type from path
    let documentType = 'additional_document';
    let bucketName = 'vendor-additional-documents';
    
    if (documentPath.includes('business_license') || documentPath.includes('licenses')) {
      documentType = 'business_license';
      bucketName = 'vendor-licenses';
    } else if (documentPath.includes('insurance') || documentPath.includes('certificate')) {
      documentType = 'insurance_certificate';
      bucketName = 'vendor-insurance';
    } else if (documentPath.includes('tax') || documentPath.includes('forms')) {
      documentType = 'tax_forms';
      bucketName = 'vendor-tax-forms';
    } else if (documentPath.includes('portfolio') || documentPath.includes('image')) {
      documentType = 'portfolio_image';
      bucketName = 'vendor-portfolio';
    }

    // Generate signed URL for the document
    if (supabase) {
      try {
        const { data, error } = await supabase.storage
          .from(bucketName)
          .createSignedUrl(documentPath, 3600); // 1 hour expiry

        if (error) {
          console.error('Error generating signed URL:', error);
          return res.status(500).json({
            success: false,
            message: 'Failed to generate signed URL',
            error: error.message
          });
        }

        if (data && data.signedUrl) {
          // Redirect to the signed URL
          return res.redirect(data.signedUrl);
        }
      } catch (supabaseError) {
        console.error('Supabase error:', supabaseError);
      }
    }

    // Fallback: try to serve from local storage
    const fs = require('fs');
    const path = require('path');
    
    // Map document types to local folders
    const folderMap = {
      'business_license': 'business-licenses',
      'insurance_certificate': 'insurance-certificates',
      'tax_forms': 'tax-forms',
      'portfolio_image': 'portfolio-images',
      'additional_document': 'additional-documents'
    };
    
    const folder = folderMap[documentType] || 'additional-documents';
    const filePath = path.join(__dirname, '../uploads', folder, documentPath);
    
    if (fs.existsSync(filePath)) {
      // Set appropriate headers
      const ext = path.extname(documentPath).toLowerCase();
      const mimeTypes = {
        '.pdf': 'application/pdf',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      };
      
      const contentType = mimeTypes[ext] || 'application/octet-stream';
      
      res.set({
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${path.basename(documentPath)}"`
      });
      
      // Stream the file
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
      return;
    }

    // Document not found
    res.status(404).json({
      success: false,
      message: 'Document not found',
      applicationId,
      documentPath,
      documentType,
      bucketName
    });

  } catch (error) {
    console.error('Document serving error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to serve document',
      error: error.message
    });
  }
});

// Get local applications (for debugging/fallback)
router.get('/local-applications', async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    
    const applicationsDir = path.join(__dirname, '../data/applications');
    
    if (!fs.existsSync(applicationsDir)) {
      return res.json({
        success: true,
        data: {
          applications: [],
          total: 0,
          message: 'No local applications directory found'
        }
      });
    }
    
    const files = fs.readdirSync(applicationsDir);
    const applications = [];
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(applicationsDir, file);
        const content = fs.readFileSync(filePath, 'utf8');
        const application = JSON.parse(content);
        
        // Process documents with signed URLs
        if (application.business_license_file) {
          if (checkLocalFileExists(application.business_license_file)) {
            application.business_license_file = getDocumentUrl(application.business_license_file, application.id);
          } else {
            // Convert file key to full Supabase URL
            try {
              // If it's just a file key, construct the full Supabase URL
              if (!application.business_license_file.startsWith('http')) {
                application.business_license_file = convertFileKeyToUrl(application.business_license_file, 'vendor-licenses', 'business_license');
                console.log('✅ Converted business license file key to full URL:', application.business_license_file);
              } else {
                const signedUrl = await getSecureDocumentUrl(application.business_license_file, application.id);
                application.business_license_file = signedUrl;
              }
            } catch (error) {
              console.error('Error generating signed URL for business_license_file:', error);
            }
          }
        }
        if (application.insurance_certificate) {
          if (checkLocalFileExists(application.insurance_certificate)) {
            application.insurance_certificate = getDocumentUrl(application.insurance_certificate, application.id);
          } else {
            // Convert file key to full Supabase URL
            try {
              // If it's just a file key, construct the full Supabase URL
              if (!application.insurance_certificate.startsWith('http')) {
                application.insurance_certificate = convertFileKeyToUrl(application.insurance_certificate, 'vendor-insurance', 'insurance_certificate');
                console.log('✅ Converted insurance certificate file key to full URL:', application.insurance_certificate);
              } else {
                const signedUrl = await getSecureDocumentUrl(application.insurance_certificate, application.id);
                application.insurance_certificate = signedUrl;
              }
            } catch (error) {
              console.error('Error generating signed URL for insurance_certificate:', error);
            }
          }
        }
        if (application.tax_forms) {
          if (checkLocalFileExists(application.tax_forms)) {
            application.tax_forms = getDocumentUrl(application.tax_forms, application.id);
          } else {
            // Convert file key to full Supabase URL
            try {
              // If it's just a file key, construct the full Supabase URL
              if (!application.tax_forms.startsWith('http')) {
                application.tax_forms = convertFileKeyToUrl(application.tax_forms, 'vendor-tax-forms', 'tax_forms');
                console.log('✅ Converted tax forms file key to full URL:', application.tax_forms);
              } else {
                const signedUrl = await getSecureDocumentUrl(application.tax_forms, application.id);
                application.tax_forms = signedUrl;
              }
            } catch (error) {
              console.error('Error generating signed URL for tax_forms:', error);
            }
          }
        }
        
        applications.push(application);
      }
    }
    
    res.json({
      success: true,
      data: {
        applications,
        total: applications.length,
        message: 'Local applications retrieved successfully'
      }
    });
    
  } catch (error) {
    console.error('Error reading local applications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to read local applications',
      error: error.message
    });
  }
});

// Generate signed URL for private bucket document access (Admin only)
router.post('/admin/generate-signed-url', authenticateAdmin, async (req, res) => {
  try {
    const { bucketName, filePath, expiresIn = 3600 } = req.body;

    // Enhanced logging for debugging
    console.log('🔐 Signed URL request:', {
      bucketName,
      filePath,
      expiresIn,
      adminId: req.admin.id
    });

    // Validate inputs
    if (!bucketName || !filePath) {
      console.error('❌ Missing required parameters:', { bucketName, filePath });
      return res.status(400).json({
        success: false,
        message: 'Bucket name and file path are required'
      });
    }

    // Security: Only allow access to vendor-related buckets
    const allowedBuckets = [
      'vendor-licenses',
      'vendor-insurance', 
      'vendor-portfolio',
      'vendor-documents',
      'vendor-tax-forms',
      'vendor-additional-documents'
    ];

    if (!allowedBuckets.includes(bucketName)) {
      console.error('❌ Bucket not allowed:', bucketName);
      return res.status(403).json({
        success: false,
        message: 'Access to this bucket is not allowed'
      });
    }

    if (!supabase) {
      console.error('❌ Supabase not configured');
      return res.status(500).json({
        success: false,
        message: 'Supabase not configured'
      });
    }

    // Generate signed URL
    console.log(`🔄 Attempting to generate signed URL for ${bucketName}/${filePath}`);
    const { data, error } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(filePath, expiresIn);

    if (error) {
      console.error('❌ Error generating signed URL:', {
        bucket: bucketName,
        path: filePath,
        error: error.message,
        errorDetails: error
      });
      return res.status(500).json({
        success: false,
        message: 'Failed to generate signed URL',
        error: error.message,
        details: `Bucket: ${bucketName}, Path: ${filePath}`
      });
    }

    if (!data || !data.signedUrl) {
      console.error('❌ No signed URL returned from Supabase:', { data });
      return res.status(500).json({
        success: false,
        message: 'No signed URL returned from Supabase',
        details: `Bucket: ${bucketName}, Path: ${filePath}`
      });
    }

    // Log access for security audit
    console.log(`✅ Signed URL generated successfully by admin ${req.admin.id} for ${bucketName}/${filePath}`);

    res.json({
      success: true,
      data: {
        signedUrl: data.signedUrl,
        expiresIn,
        expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Unexpected error in signed URL generation:', {
      error: error.message,
      stack: error.stack
    });
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Batch generate signed URLs for multiple documents (Admin only)
router.post('/admin/generate-signed-urls-batch', authenticateAdmin, async (req, res) => {
  try {
    const { documents, expiresIn = 3600 } = req.body;

    // Validate inputs
    if (!documents || !Array.isArray(documents)) {
      return res.status(400).json({
        success: false,
        message: 'Documents array is required'
      });
    }

    if (!supabase) {
      return res.status(500).json({
        success: false,
        message: 'Supabase not configured'
      });
    }

    const results = [];
    const errors = [];

    // Generate signed URLs in parallel
    const promises = documents.map(async (doc) => {
      try {
        const { bucketName, filePath, documentType } = doc;

        if (!bucketName || !filePath) {
          throw new Error('Missing bucket name or file path');
        }

        const { data, error } = await supabase.storage
          .from(bucketName)
          .createSignedUrl(filePath, expiresIn);

        if (error) {
          throw error;
        }

        return {
          documentType,
          bucketName,
          filePath,
          signedUrl: data.signedUrl,
          expiresAt: new Date(Date.now() + expiresIn * 1000).toISOString()
        };
      } catch (error) {
        errors.push({
          documentType: doc.documentType,
          error: error.message
        });
        return null;
      }
    });

    const signedUrls = await Promise.all(promises);
    const successfulUrls = signedUrls.filter(url => url !== null);

    console.log(`🔐 Batch signed URLs generated: ${successfulUrls.length} success, ${errors.length} failed`);

    res.json({
      success: true,
      data: {
        signedUrls: successfulUrls,
        errors,
        total: documents.length,
        successful: successfulUrls.length,
        failed: errors.length
      }
    });

  } catch (error) {
    console.error('Error in batch signed URL generation:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Cache management endpoints
router.get('/cache/stats', authenticateAdmin, getCacheStats);
router.post('/cache/cleanup', authenticateAdmin, cleanupCache);

// File debugging endpoints
router.get('/debug/files/:folder', authenticateAdmin, async (req, res) => {
  try {
    const { folder } = req.params;
    const stats = getFileStats(folder);
    
    res.json({
      success: true,
      folder,
      stats
    });
  } catch (error) {
    console.error('Error getting file stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get file stats',
      error: error.message
    });
  }
});

router.get('/debug/files', authenticateAdmin, async (req, res) => {
  try {
    const folders = ['business-licenses', 'insurance-certificates', 'portfolio-images', 'tax-forms', 'additional-documents'];
    const allStats = {};
    
    for (const folder of folders) {
      allStats[folder] = getFileStats(folder);
    }
    
    res.json({
      success: true,
      stats: allStats
    });
  } catch (error) {
    console.error('Error getting all file stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get file stats',
      error: error.message
    });
  }
});

module.exports = router;

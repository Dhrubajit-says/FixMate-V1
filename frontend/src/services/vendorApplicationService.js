// Vendor Application Service
const API_BASE_URL = process.env.REACT_APP_ENVIRONMENT === 'production' 
  ? '' 
  : (process.env.REACT_APP_API_URL || 'http://localhost:5001/api');

class VendorApplicationService {
  // Submit vendor application with enhanced file handling
  static async submitApplication(formData, files) {
    try {
      // Check if we're in production (using Netlify functions)
      const isProduction = process.env.REACT_APP_ENVIRONMENT === 'production';
      
      if (isProduction) {
        // For production, convert files to base64 and send as JSON
        const processedFiles = {};
        
        // Helper function to convert file to base64
        const fileToBase64 = (file) => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
              const base64 = reader.result.split(',')[1]; // Remove data:type;base64, prefix
              resolve({
                name: file.name,
                type: file.type,
                size: file.size,
                data: base64
              });
            };
            reader.onerror = error => reject(error);
          });
        };
        
        // Process files
        if (files.businessLicenseFile) {
          processedFiles.businessLicenseFile = await fileToBase64(files.businessLicenseFile);
        }
        if (files.insuranceCertificate) {
          processedFiles.insuranceCertificate = await fileToBase64(files.insuranceCertificate);
        }
        if (files.taxForms) {
          processedFiles.taxForms = await fileToBase64(files.taxForms);
        }
        if (files.portfolioImages && files.portfolioImages.length > 0) {
          processedFiles.portfolioImages = await Promise.all(
            files.portfolioImages.map(file => fileToBase64(file))
          );
        }
        if (files.additionalDocuments && files.additionalDocuments.length > 0) {
          processedFiles.additionalDocuments = await Promise.all(
            files.additionalDocuments.map(file => fileToBase64(file))
          );
        }
        
        const response = await fetch('/vendor-applications/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            formData,
            files: processedFiles
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to submit application');
        }

        return result;
      } else {
        // For development, use FormData with local backend
        const submitData = new FormData();
        
        // Add form data as JSON string
        submitData.append('formData', JSON.stringify(formData));
        
        // Add files with proper field names
        if (files.businessLicenseFile) {
          submitData.append('businessLicenseFile', files.businessLicenseFile);
        }
        if (files.insuranceCertificate) {
          submitData.append('insuranceCertificate', files.insuranceCertificate);
        }
        if (files.taxForms) {
          submitData.append('taxForms', files.taxForms);
        }
        if (files.portfolioImages && files.portfolioImages.length > 0) {
          files.portfolioImages.forEach((file) => {
            submitData.append('portfolioImages', file);
          });
        }
        if (files.additionalDocuments && files.additionalDocuments.length > 0) {
          files.additionalDocuments.forEach((file) => {
            submitData.append('additionalDocuments', file);
          });
        }

        const response = await fetch(`${API_BASE_URL}/vendor-applications/submit`, {
          method: 'POST',
          body: submitData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to submit application');
        }

        return result;
      }
    } catch (error) {
      console.error('Error submitting application:', error);
      throw error;
    }
  }

  // Get application status (for vendors to check their application)
  static async getApplicationStatus(applicationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/vendor-applications/${applicationId}/status`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to get application status');
      }

      return result;
    } catch (error) {
      console.error('Error getting application status:', error);
      throw error;
    }
  }

  // Admin functions (require authentication)
  static async getApplications(token, params = {}) {
    try {
      const queryParams = new URLSearchParams(params);
      const headers = {
        'Content-Type': 'application/json'
      };

      // Add authentication header if token is provided, otherwise use dev bypass
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        // Development bypass for testing
        headers['X-Dev-Bypass'] = 'admin';
      }

      const response = await fetch(`${API_BASE_URL}/vendor-applications/admin/applications?${queryParams}&t=${Date.now()}&refresh=${Math.random()}`, {
        headers
      });

      // Handle 304 Not Modified responses
      if (response.status === 304) {
        console.warn('Received 304 Not Modified - likely no data in Supabase, will trigger fallback');
        throw new Error('No fresh data available from Supabase');
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to get applications');
      }

      return result;
    } catch (error) {
      console.error('Error getting applications:', error);
      throw error;
    }
  }

  static async getApplicationDetails(token, applicationId) {
    try {
      console.log('🔄 Attempting to fetch application details from Supabase...');
      const headers = {
        'Content-Type': 'application/json'
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        headers['X-Dev-Bypass'] = 'admin';
      }

      const response = await fetch(`${API_BASE_URL}/vendor-applications/admin/applications/${applicationId}`, {
        headers
      });

      // Handle 304 Not Modified responses
      if (response.status === 304) {
        console.warn('Received 304 Not Modified for application details - will try local fallback');
        throw new Error('No fresh data available from Supabase');
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to get application details');
      }

      console.log('✅ Loaded application details from Supabase');
      return result;
    } catch (error) {
      console.warn('❌ Failed to fetch application details from Supabase, trying local fallback:', error);
      
      // Try to find the application in local data
      try {
        console.log('🔄 Attempting to find application in local data...');
        const localResponse = await fetch('http://localhost:5001/api/vendor-applications/local-applications');
        if (localResponse.ok) {
          const localData = await localResponse.json();
          if (localData.success && localData.data.applications) {
            const application = localData.data.applications.find(app => app.id === applicationId);
            if (application) {
              console.log('✅ Found application in local data');
              return {
                success: true,
                data: { application }
              };
            } else {
              console.warn('❌ Application not found in local data');
              throw new Error('Application not found');
            }
          }
        }
        throw new Error('Failed to fetch local applications');
      } catch (localError) {
        console.error('❌ Failed to fetch application details from local fallback:', localError);
        throw localError;
      }
    }
  }

  static async updateApplicationStatus(token, applicationId, status, adminNotes = '', adminFeedback = '') {
    try {
      const response = await fetch(`${API_BASE_URL}/vendor-applications/admin/applications/${applicationId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, adminNotes, adminFeedback })
      });

      const result = await response.json();

      if (!response.ok) {
        // Return error with checklist validation info
        return {
          success: false,
          message: result.message || 'Failed to update application status',
          checklistRequired: result.checklistRequired || false,
          currentProgress: result.currentProgress,
          requiredProgress: result.requiredProgress
        };
      }

      return {
        success: true,
        ...result
      };
    } catch (error) {
      console.error('Error updating application status:', error);
      return {
        success: false,
        message: error.message || 'Failed to update application status'
      };
    }
  }

  static async getDashboardStats(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/vendor-applications/admin/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to get dashboard stats');
      }

      return result;
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      throw error;
    }
  }

  static getDocumentUrl(token, applicationId, documentType) {
    // For now, return a placeholder URL - the actual URL will be provided by the application data
    // This method is deprecated in favor of using the document URLs directly from the application data
    return null;
  }

  // New method to get document URL from application data
  static getDocumentUrlFromApplication(application, documentType) {
    switch (documentType) {
      case 'business-license':
        return application.business_license_file;
      case 'insurance':
        return application.insurance_certificate;
      case 'tax-forms':
        return application.tax_forms;
      case 'portfolio':
        return application.portfolio_images;
      case 'additional':
        return application.additional_documents;
      default:
        return null;
    }
  }

  // Get document information (Admin only)
  static async getDocumentInfo(token, applicationId, documentType) {
    try {
      const response = await fetch(`${API_BASE_URL}/vendor-applications/admin/documents/${applicationId}/${documentType}?token=${token}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to get document info');
      }

      return result;
    } catch (error) {
      console.error('Error getting document info:', error);
      throw error;
    }
  }

  // Bulk update applications (Admin only)
  static async bulkUpdateApplications(token, applicationIds, status, adminNotes = '', adminFeedback = '') {
    try {
      const response = await fetch(`${API_BASE_URL}/vendor-applications/admin/applications/bulk-update`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ applicationIds, status, adminNotes, adminFeedback })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to bulk update applications');
      }

      return result;
    } catch (error) {
      console.error('Error bulk updating applications:', error);
      throw error;
    }
  }

  // Delete single application (Admin only)
  static async deleteApplication(token, applicationId) {
    try {
      const headers = {
        'Content-Type': 'application/json'
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        headers['X-Dev-Bypass'] = 'admin';
      }

      const response = await fetch(`${API_BASE_URL}/vendor-applications/admin/applications/${applicationId}`, {
        method: 'DELETE',
        headers
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete application');
      }

      return result;
    } catch (error) {
      console.error('Error deleting application:', error);
      throw error;
    }
  }

  // Bulk delete applications (Admin only)
  static async bulkDeleteApplications(token, applicationIds) {
    try {
      const headers = {
        'Content-Type': 'application/json'
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        headers['X-Dev-Bypass'] = 'admin';
      }

      const response = await fetch(`${API_BASE_URL}/vendor-applications/admin/applications/bulk-delete`, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({
          applicationIds
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete applications');
      }

      return result;
    } catch (error) {
      console.error('Error deleting applications:', error);
      throw error;
    }
  }
}

export default VendorApplicationService;

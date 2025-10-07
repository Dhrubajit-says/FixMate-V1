/**
 * File Versioning Service
 * 
 * This service manages file versions and ensures proper cache-busting
 * for document updates and replacements.
 */

const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

class FileVersioningService {
  constructor() {
    this.versionHistory = new Map(); // In-memory version tracking
  }

  /**
   * Generate a comprehensive unique filename with versioning
   * @param {string} originalName - Original filename
   * @param {Buffer} fileBuffer - File content buffer
   * @param {string} documentType - Type of document (license, insurance, etc.)
   * @param {string} companyName - Company name for organization
   * @param {number} version - Version number (optional, auto-incremented if not provided)
   * @returns {object} - Object containing filename and metadata
   */
  generateVersionedFilename(originalName, fileBuffer, documentType, companyName, version = null) {
    // Sanitize inputs
    const sanitizedCompanyName = this.sanitizeFilename(companyName);
    const sanitizedDocType = this.sanitizeFilename(documentType);
    
    // Generate multiple uniqueness factors
    const fileHash = crypto.createHash('md5').update(fileBuffer).digest('hex').substring(0, 8);
    const timestamp = Date.now();
    const uuid = uuidv4().substring(0, 8);
    const randomSuffix = crypto.randomBytes(4).toString('hex');
    const fileExt = originalName.split('.').pop().toLowerCase();
    
    // Determine version number
    const versionNumber = version || this.getNextVersion(sanitizedCompanyName, sanitizedDocType);
    
    // Format: {companyName}-{docType}-v{version}-{uuid}-{timestamp}-{contentHash}-{randomSuffix}.{ext}
    const filename = `${sanitizedCompanyName}-${sanitizedDocType}-v${versionNumber}-${uuid}-${timestamp}-${fileHash}-${randomSuffix}.${fileExt}`;
    
    // Store version metadata
    this.storeVersionMetadata(sanitizedCompanyName, sanitizedDocType, versionNumber, {
      filename,
      originalName,
      fileHash,
      timestamp,
      uuid,
      size: fileBuffer.length
    });
    
    return {
      filename,
      version: versionNumber,
      metadata: {
        originalName,
        fileHash,
        timestamp,
        uuid,
        size: fileBuffer.length,
        companyName: sanitizedCompanyName,
        documentType: sanitizedDocType
      }
    };
  }

  /**
   * Get the next version number for a company's document type
   * @param {string} companyName - Company name
   * @param {string} documentType - Document type
   * @returns {number} - Next version number
   */
  getNextVersion(companyName, documentType) {
    const key = `${companyName}-${documentType}`;
    const currentVersion = this.versionHistory.get(key) || 0;
    const nextVersion = currentVersion + 1;
    this.versionHistory.set(key, nextVersion);
    return nextVersion;
  }

  /**
   * Store version metadata for tracking
   * @param {string} companyName - Company name
   * @param {string} documentType - Document type
   * @param {number} version - Version number
   * @param {object} metadata - File metadata
   */
  storeVersionMetadata(companyName, documentType, version, metadata) {
    const key = `${companyName}-${documentType}`;
    const versionData = this.versionHistory.get(key) || { versions: [], latest: 0 };
    
    versionData.versions.push({
      version,
      ...metadata,
      createdAt: new Date().toISOString()
    });
    
    versionData.latest = Math.max(versionData.latest, version);
    this.versionHistory.set(key, versionData);
  }

  /**
   * Get version history for a company's document type
   * @param {string} companyName - Company name
   * @param {string} documentType - Document type
   * @returns {object} - Version history
   */
  getVersionHistory(companyName, documentType) {
    const key = `${companyName}-${documentType}`;
    return this.versionHistory.get(key) || { versions: [], latest: 0 };
  }

  /**
   * Get the latest version of a document
   * @param {string} companyName - Company name
   * @param {string} documentType - Document type
   * @returns {object|null} - Latest version metadata or null
   */
  getLatestVersion(companyName, documentType) {
    const history = this.getVersionHistory(companyName, documentType);
    if (history.versions.length === 0) return null;
    
    return history.versions.find(v => v.version === history.latest) || null;
  }

  /**
   * Sanitize filename to remove invalid characters
   * @param {string} filename - Filename to sanitize
   * @returns {string} - Sanitized filename
   */
  sanitizeFilename(filename) {
    return filename
      .replace(/[^a-zA-Z0-9\-_]/g, '-') // Replace invalid chars with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, '') // Remove leading/trailing hyphens
      .toLowerCase();
  }

  /**
   * Generate cache-busting URL for a file
   * @param {string} baseUrl - Base file URL
   * @param {object} metadata - File metadata
   * @returns {string} - Cache-busted URL
   */
  generateCacheBustedUrl(baseUrl, metadata = {}) {
    if (!baseUrl) return baseUrl;
    
    const separator = baseUrl.includes('?') ? '&' : '?';
    const timestamp = metadata.timestamp || Date.now();
    const version = metadata.version || 1;
    const hash = metadata.fileHash || Math.random().toString(36).substr(2, 9);
    
    return `${baseUrl}${separator}cb=${timestamp}&v=${version}&h=${hash}`;
  }

  /**
   * Validate file version consistency
   * @param {string} filename - Filename to validate
   * @param {Buffer} fileBuffer - File content
   * @returns {boolean} - Whether the file is valid
   */
  validateFileVersion(filename, fileBuffer) {
    try {
      // Extract hash from filename
      const hashMatch = filename.match(/-([a-f0-9]{8})-/);
      if (!hashMatch) return false;
      
      const expectedHash = hashMatch[1];
      const actualHash = crypto.createHash('md5').update(fileBuffer).digest('hex').substring(0, 8);
      
      return expectedHash === actualHash;
    } catch (error) {
      console.error('Error validating file version:', error);
      return false;
    }
  }

  /**
   * Clean up old versions (keep only last N versions)
   * @param {string} companyName - Company name
   * @param {string} documentType - Document type
   * @param {number} keepVersions - Number of versions to keep (default: 5)
   */
  cleanupOldVersions(companyName, documentType, keepVersions = 5) {
    const history = this.getVersionHistory(companyName, documentType);
    
    if (history.versions.length <= keepVersions) return;
    
    // Sort by version number and keep only the latest N
    const sortedVersions = history.versions.sort((a, b) => b.version - a.version);
    const versionsToKeep = sortedVersions.slice(0, keepVersions);
    
    // Update the history
    const key = `${companyName}-${documentType}`;
    this.versionHistory.set(key, {
      versions: versionsToKeep,
      latest: versionsToKeep[0]?.version || 0
    });
  }

  /**
   * Get file statistics
   * @returns {object} - File versioning statistics
   */
  getStats() {
    const stats = {
      totalCompanies: 0,
      totalDocuments: 0,
      totalVersions: 0,
      companies: []
    };
    
    for (const [key, data] of this.versionHistory.entries()) {
      const [companyName, documentType] = key.split('-');
      
      stats.totalVersions += data.versions.length;
      
      if (!stats.companies.find(c => c.name === companyName)) {
        stats.companies.push({
          name: companyName,
          documents: 0,
          versions: 0
        });
        stats.totalCompanies++;
      }
      
      const company = stats.companies.find(c => c.name === companyName);
      company.documents++;
      company.versions += data.versions.length;
    }
    
    stats.totalDocuments = stats.companies.reduce((sum, c) => sum + c.documents, 0);
    
    return stats;
  }
}

// Export singleton instance
module.exports = new FileVersioningService();

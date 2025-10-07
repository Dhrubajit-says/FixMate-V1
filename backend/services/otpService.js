const crypto = require('crypto');
const NodeCache = require('node-cache');
const CryptoJS = require('crypto-js');

// Create cache instance for OTP storage (TTL in seconds)
const otpCache = new NodeCache({ 
  stdTTL: parseInt(process.env.OTP_EXPIRE_MINUTES) * 60 || 600, // 10 minutes default
  checkperiod: 120, // Check for expired keys every 2 minutes
  useClones: false
});

// Create cache for tracking OTP attempts
const attemptCache = new NodeCache({ 
  stdTTL: parseInt(process.env.OTP_RATE_LIMIT_WINDOW) * 60 || 900, // 15 minutes default
  checkperiod: 120,
  useClones: false
});

class OTPService {
  constructor() {
    this.otpLength = parseInt(process.env.OTP_LENGTH) || 6;
    this.maxAttempts = parseInt(process.env.MAX_OTP_ATTEMPTS) || 5;
    this.otpSecret = process.env.OTP_SECRET || 'default-otp-secret';
  }

  /**
   * Generate a secure OTP
   * @param {string} email - Admin email
   * @returns {Object} - OTP data
   */
  generateOTP(email) {
    try {
      // Generate random OTP
      const otp = crypto.randomInt(100000, 999999).toString();
      
      // Create unique session ID
      const sessionId = crypto.randomUUID();
      
      // Encrypt OTP for storage
      const encryptedOTP = CryptoJS.AES.encrypt(otp, this.otpSecret).toString();
      
      // Create OTP data
      const otpData = {
        otp: encryptedOTP,
        email: email.toLowerCase(),
        sessionId,
        createdAt: new Date().toISOString(),
        attempts: 0,
        isUsed: false
      };

      // Store in cache with email as key
      const cacheKey = `otp_${email.toLowerCase()}`;
      otpCache.set(cacheKey, otpData);

      console.log(`🔐 OTP generated for ${email}: ${otp} (Session: ${sessionId})`);

      return {
        success: true,
        sessionId,
        otp: otp, // Always return OTP for email service
        expiresIn: parseInt(process.env.OTP_EXPIRE_MINUTES) || 10
      };

    } catch (error) {
      console.error('OTP generation error:', error);
      return {
        success: false,
        error: 'Failed to generate OTP'
      };
    }
  }

  /**
   * Verify OTP
   * @param {string} email - Admin email
   * @param {string} otp - OTP to verify
   * @param {string} sessionId - Session ID
   * @returns {Object} - Verification result
   */
  verifyOTP(email, otp, sessionId) {
    try {
      const cacheKey = `otp_${email.toLowerCase()}`;
      const attemptKey = `attempts_${email.toLowerCase()}`;
      
      // Check rate limiting
      const attempts = attemptCache.get(attemptKey) || 0;
      const maxAttempts = parseInt(process.env.OTP_RATE_LIMIT_MAX) || 3;
      if (attempts >= maxAttempts) {
        return {
          success: false,
          error: 'Too many OTP attempts. Please try again later.',
          rateLimited: true
        };
      }

      // Get OTP data from cache
      const otpData = otpCache.get(cacheKey);
      
      if (!otpData) {
        // Increment attempt counter
        attemptCache.set(attemptKey, attempts + 1);
        
        return {
          success: false,
          error: 'OTP expired or not found'
        };
      }

      // Check if OTP is already used
      if (otpData.isUsed) {
        return {
          success: false,
          error: 'OTP already used'
        };
      }

      // Check session ID
      if (otpData.sessionId !== sessionId) {
        // Increment attempt counter
        attemptCache.set(attemptKey, attempts + 1);
        
        return {
          success: false,
          error: 'Invalid session'
        };
      }

      // Check max attempts for this OTP
      if (otpData.attempts >= this.maxAttempts) {
        // Remove OTP from cache
        otpCache.del(cacheKey);
        
        return {
          success: false,
          error: 'Maximum OTP attempts exceeded'
        };
      }

      // Decrypt stored OTP
      const decryptedOTP = CryptoJS.AES.decrypt(otpData.otp, this.otpSecret).toString(CryptoJS.enc.Utf8);
      
      // Verify OTP
      if (decryptedOTP !== otp) {
        // Increment attempts
        otpData.attempts += 1;
        otpCache.set(cacheKey, otpData);
        attemptCache.set(attemptKey, attempts + 1);
        
        return {
          success: false,
          error: 'Invalid OTP',
          attemptsLeft: this.maxAttempts - otpData.attempts
        };
      }

      // Mark OTP as used
      otpData.isUsed = true;
      otpCache.set(cacheKey, otpData);

      // Clear attempt counter
      attemptCache.del(attemptKey);

      console.log(`✅ OTP verified successfully for ${email}`);

      return {
        success: true,
        message: 'OTP verified successfully',
        sessionId: otpData.sessionId
      };

    } catch (error) {
      console.error('OTP verification error:', error);
      return {
        success: false,
        error: 'Failed to verify OTP'
      };
    }
  }

  /**
   * Invalidate OTP
   * @param {string} email - Admin email
   */
  invalidateOTP(email) {
    try {
      const cacheKey = `otp_${email.toLowerCase()}`;
      otpCache.del(cacheKey);
      
      console.log(`🗑️ OTP invalidated for ${email}`);
      
      return { success: true };
    } catch (error) {
      console.error('OTP invalidation error:', error);
      return { success: false };
    }
  }

  /**
   * Get OTP statistics
   * @returns {Object} - Cache statistics
   */
  getStats() {
    return {
      activeOTPs: otpCache.keys().length,
      cacheStats: otpCache.getStats(),
      attemptStats: attemptCache.getStats()
    };
  }

  /**
   * Clean expired OTPs (called periodically)
   */
  cleanup() {
    const otpKeys = otpCache.keys();
    const attemptKeys = attemptCache.keys();
    
    console.log(`🧹 Cleaning up ${otpKeys.length} OTP entries and ${attemptKeys.length} attempt entries`);
    
    // The cache automatically handles TTL cleanup
    return {
      otpsCleaned: otpKeys.length,
      attemptsCleaned: attemptKeys.length
    };
  }
}

// Export singleton instance
module.exports = new OTPService();

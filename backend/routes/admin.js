const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const { authenticateAdmin } = require('../middleware/auth');
const otpService = require('../services/otpService');
const emailService = require('../services/emailService');

const router = express.Router();

// Rate limiting for OTP requests
const otpRequestLimiter = rateLimit({
  windowMs: parseInt(process.env.OTP_RATE_LIMIT_WINDOW) * 60 * 1000 || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.OTP_RATE_LIMIT_MAX) || 3, // 3 OTP requests per window
  message: {
    status: 'error',
    message: 'Too many OTP requests. Please try again later.',
    retryAfter: Math.ceil((parseInt(process.env.OTP_RATE_LIMIT_WINDOW) || 15) / 60)
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiting for OTP verification
const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 verification attempts per window
  message: {
    status: 'error',
    message: 'Too many verification attempts. Please try again later.'
  }
});

// Step 1: Request OTP for admin login
router.post('/request-otp', otpRequestLimiter, [
  body('email').isEmail().normalizeEmail().custom((value) => {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@fixmate.com').toLowerCase();
    const normalizedAdminEmail = adminEmail.replace(/\./g, ''); // Remove dots for Gmail comparison
    const normalizedValue = value.replace(/\./g, ''); // Remove dots from input
    
    if (normalizedValue !== normalizedAdminEmail) {
      throw new Error('Invalid admin email address');
    }
    return true;
  })
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid email address',
        errors: errors.array()
      });
    }

    const { email } = req.body;
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@fixmate.com';

    console.log(`🔐 OTP request from: ${email}`);

    // Generate OTP
    const otpResult = otpService.generateOTP(email);
    
    if (!otpResult.success) {
      return res.status(500).json({
        status: 'error',
        message: 'Failed to generate OTP'
      });
    }

    // Send OTP email
    const emailResult = await emailService.sendOTPEmail(email, otpResult.otp, {
      sessionId: otpResult.sessionId,
      expiresIn: otpResult.expiresIn
    });

    if (!emailResult.success) {
      // Invalidate OTP if email fails
      otpService.invalidateOTP(email);
      
      return res.status(500).json({
        status: 'error',
        message: 'Failed to send OTP email',
        details: process.env.NODE_ENV === 'development' ? emailResult.details : undefined
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'OTP sent to your email address',
      data: {
        sessionId: otpResult.sessionId,
        expiresIn: otpResult.expiresIn,
        email: email,
        // Only show OTP in development mode
        otp: process.env.NODE_ENV === 'development' ? otpResult.otp : undefined
      }
    });

  } catch (error) {
    console.error('OTP request error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// Step 2: Verify OTP and complete login
router.post('/verify-otp', otpVerifyLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('otp').isLength({ min: 6, max: 6 }).isNumeric(),
  body('sessionId').isUUID()
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid input data',
        errors: errors.array()
      });
    }

    const { email, otp, sessionId } = req.body;
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@fixmate.com';

    // Verify admin email (handle Gmail dot normalization)
    const normalizedAdminEmail = adminEmail.replace(/\./g, '');
    const normalizedEmail = email.replace(/\./g, '');
    
    if (normalizedEmail !== normalizedAdminEmail) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid admin email'
      });
    }

    console.log(`🔍 OTP verification attempt for: ${email}`);

    // Verify OTP
    const verificationResult = otpService.verifyOTP(email, otp, sessionId);

    if (!verificationResult.success) {
      return res.status(401).json({
        status: 'error',
        message: verificationResult.error,
        attemptsLeft: verificationResult.attemptsLeft,
        rateLimited: verificationResult.rateLimited
      });
    }

    // Generate JWT token for successful login
    const token = jwt.sign(
      { 
        id: 'admin',
        email: adminEmail,
        role: 'admin',
        sessionId: verificationResult.sessionId,
        loginTime: new Date().toISOString()
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    console.log(`✅ Admin login successful: ${email}`);

    res.status(200).json({
      status: 'success',
      message: 'Admin login successful',
      data: {
        token,
        admin: {
          id: 'admin',
          email: adminEmail,
          role: 'admin',
          name: process.env.ADMIN_NAME || 'FixMate Admin',
          loginTime: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// Admin logout endpoint
router.post('/logout', authenticateAdmin, async (req, res) => {
  try {
    const { email } = req.admin;
    
    // Invalidate any existing OTPs for this admin
    otpService.invalidateOTP(email);
    
    console.log(`🚪 Admin logout: ${email}`);
    
    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully'
    });

  } catch (error) {
    console.error('Admin logout error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Logout failed'
    });
  }
});

// Get admin profile
router.get('/profile', authenticateAdmin, async (req, res) => {
  try {
    const { id, email, role, loginTime } = req.admin;
    
    res.status(200).json({
      status: 'success',
      data: {
        admin: {
          id,
          email,
          role,
          name: process.env.ADMIN_NAME || 'FixMate Admin',
          loginTime,
          permissions: [
            'view_dashboard',
            'manage_users',
            'manage_vendors',
            'manage_services',
            'view_analytics',
            'system_settings'
          ]
        }
      }
    });

  } catch (error) {
    console.error('Get admin profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch admin profile'
    });
  }
});

// System health check (admin only)
router.get('/system/health', authenticateAdmin, async (req, res) => {
  try {
    const otpStats = otpService.getStats();
    const emailStatus = emailService.getStatus();
    
    const systemHealth = {
      server: {
        status: 'healthy',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        nodeVersion: process.version,
        environment: process.env.NODE_ENV || 'development'
      },
      otp: {
        status: 'healthy',
        activeOTPs: otpStats.activeOTPs,
        cacheStats: otpStats.cacheStats
      },
      email: {
        status: emailStatus.configured ? 'healthy' : 'warning',
        service: emailStatus.service,
        configured: emailStatus.configured
      },
      security: {
        jwtConfigured: !!process.env.JWT_SECRET,
        otpConfigured: !!process.env.OTP_SECRET,
        rateLimitingEnabled: true
      }
    };

    res.status(200).json({
      status: 'success',
      data: systemHealth
    });

  } catch (error) {
    console.error('System health check error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch system health'
    });
  }
});

// Test email configuration (admin only)
router.post('/test-email', authenticateAdmin, [
  body('testEmail').isEmail().normalizeEmail()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid email address',
        errors: errors.array()
      });
    }

    const { testEmail } = req.body;
    const result = await emailService.sendTestEmail(testEmail);

    res.status(result.success ? 200 : 500).json({
      status: result.success ? 'success' : 'error',
      message: result.message,
      details: result.details
    });

  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to send test email'
    });
  }
});

// Admin dashboard stats
router.get('/dashboard/stats', authenticateAdmin, async (req, res) => {
  try {
    const supabase = require('../config/supabase');
    
    let stats = {
      overview: {
        totalUsers: 0,
        totalVendors: 0,
        totalServices: 0,
        totalBookings: 0,
        revenue: 0,
        activeBookings: 0,
        pendingApprovals: 0
      },
      systemStats: {
        serverUptime: Math.floor(process.uptime()),
        memoryUsage: process.memoryUsage(),
        activeOTPs: otpService.getStats().activeOTPs,
        emailServiceStatus: emailService.getStatus().configured ? 'healthy' : 'warning'
      },
      recentActivity: [],
      alerts: []
    };

    if (supabase) {
      try {
        // Fetch real vendor statistics
        const { data: allVendors, error: vendorsError } = await supabase
          .from('vendor_applications')
          .select('status');

        if (!vendorsError && allVendors) {
          const approvedVendors = allVendors.filter(v => v.status === 'approved');
          const pendingVendors = allVendors.filter(v => v.status === 'pending');
          
          stats.overview.totalVendors = approvedVendors.length;
          stats.overview.pendingApprovals = pendingVendors.length;
        }

        // Get recent vendor applications for activity feed
        const { data: recentVendors, error: recentError } = await supabase
          .from('vendor_applications')
          .select('id, company_name, status, created_at, reviewed_at')
          .order('created_at', { ascending: false })
          .limit(5);

        if (!recentError && recentVendors) {
          stats.recentActivity = recentVendors.map((vendor, index) => ({
            id: index + 1,
            type: vendor.status === 'approved' ? 'vendor_approval' : 'vendor_pending',
            icon: vendor.status === 'approved' ? '✅' : '⏳',
            message: vendor.status === 'approved' 
              ? `Vendor application approved: ${vendor.company_name}`
              : `New vendor application: ${vendor.company_name}`,
            timestamp: vendor.reviewed_at || vendor.created_at,
            severity: vendor.status === 'approved' ? 'success' : 'warning'
          }));
        }

        // Add alerts based on pending approvals
        if (stats.overview.pendingApprovals > 0) {
          stats.alerts.push({
            id: 1,
            type: 'pending_approvals',
            message: `${stats.overview.pendingApprovals} vendor application${stats.overview.pendingApprovals !== 1 ? 's' : ''} pending approval`,
            severity: 'warning',
            action: 'Review applications'
          });
        }

        // System health alert
        stats.alerts.push({
          id: 2,
          type: 'system_health',
          message: 'All systems operational',
          severity: 'success',
          action: null
        });

      } catch (dbError) {
        console.error('Error fetching dashboard stats from database:', dbError);
      }
    }

    // TODO: Implement user registration and booking system
    // For now, these remain at 0 until those features are implemented
    stats.overview.totalUsers = 0; // No user registration system yet
    stats.overview.totalServices = 0; // No services catalog yet
    stats.overview.totalBookings = 0; // No booking system yet
    stats.overview.revenue = 0; // No payment/booking system yet
    stats.overview.activeBookings = 0; // No booking system yet

    res.status(200).json({
      status: 'success',
      data: stats,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch dashboard stats'
    });
  }
});

// Get all users (admin only)
router.get('/users', authenticateAdmin, async (req, res) => {
  try {
    const supabase = require('../config/supabase');
    
    if (!supabase) {
      // Return empty array if Supabase is not configured
      return res.status(200).json({
        status: 'success',
        data: {
          users: [],
          total: 0
        }
      });
    }

    // TODO: Fetch users from database when user registration is implemented
    // For now, return empty array since user management is not yet implemented
    const users = [];

    res.status(200).json({
      status: 'success',
      data: {
        users,
        total: users.length
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch users'
    });
  }
});

// Get all vendors (admin only)
router.get('/vendors', authenticateAdmin, async (req, res) => {
  try {
    const supabase = require('../config/supabase');
    
    if (!supabase) {
      // Return empty array if Supabase is not configured
      return res.status(200).json({
        status: 'success',
        data: {
          vendors: [],
          total: 0
        }
      });
    }

    // Fetch approved vendor applications from Supabase
    const { data: approvedVendors, error } = await supabase
      .from('vendor_applications')
      .select(`
        id,
        company_name,
        contact_person_name,
        primary_email,
        primary_phone,
        services_offered,
        service_areas,
        status,
        created_at,
        business_type,
        website,
        city,
        state,
        reviewed_at
      `)
      .eq('status', 'approved')
      .order('reviewed_at', { ascending: false });

    if (error) {
      console.error('Database error fetching vendors:', error);
      throw error;
    }

    // Transform data to match frontend expectations
    const vendors = approvedVendors.map(vendor => ({
      id: vendor.id,
      companyName: vendor.company_name,
      contactPerson: vendor.contact_person_name,
      email: vendor.primary_email,
      phone: vendor.primary_phone,
      services: vendor.services_offered || [],
      serviceAreas: vendor.service_areas || [],
      status: vendor.status,
      rating: 0, // TODO: Implement rating system
      joinDate: vendor.reviewed_at || vendor.created_at,
      businessType: vendor.business_type,
      website: vendor.website,
      location: vendor.city && vendor.state ? `${vendor.city}, ${vendor.state}` : null
    }));

    res.status(200).json({
      status: 'success',
      data: {
        vendors,
        total: vendors.length
      }
    });

  } catch (error) {
    console.error('Get vendors error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch vendors'
    });
  }
});

// Approve/reject vendor
router.patch('/vendors/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid status. Must be "approved" or "rejected"'
      });
    }

    // Mock response - replace with actual database update
    res.status(200).json({
      status: 'success',
      message: `Vendor ${status} successfully`,
      data: {
        vendorId: id,
        newStatus: status
      }
    });

  } catch (error) {
    console.error('Update vendor status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update vendor status'
    });
  }
});

// Delete vendor (admin only)
router.delete('/vendors/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = require('../config/supabase');
    
    if (!supabase) {
      return res.status(503).json({
        status: 'error',
        message: 'Database service not available'
      });
    }

    console.log(`🗑️  Admin deleting vendor with ID: ${id}`);

    // First, check if the vendor exists
    const { data: vendor, error: fetchError } = await supabase
      .from('vendor_applications')
      .select('id, primary_email, company_name, status')
      .eq('id', id)
      .single();

    if (fetchError) {
      console.error('Error fetching vendor:', fetchError);
      return res.status(404).json({
        status: 'error',
        message: 'Vendor not found'
      });
    }

    // Delete the vendor from database
    const { error: deleteError } = await supabase
      .from('vendor_applications')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Error deleting vendor:', deleteError);
      return res.status(500).json({
        status: 'error',
        message: 'Failed to delete vendor from database',
        details: process.env.NODE_ENV === 'development' ? deleteError.message : undefined
      });
    }

    console.log(`✅ Successfully deleted vendor: ${vendor.company_name} (${vendor.primary_email})`);

    res.status(200).json({
      status: 'success',
      message: 'Vendor deleted successfully',
      data: {
        vendorId: id,
        email: vendor.primary_email,
        companyName: vendor.company_name,
        message: 'Email address is now available for re-registration'
      }
    });

  } catch (error) {
    console.error('Delete vendor error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete vendor'
    });
  }
});

module.exports = router;

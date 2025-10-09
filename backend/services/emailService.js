const nodemailer = require('nodemailer');
const sgMail = require('@sendgrid/mail');

class EmailService {
  constructor() {
    this.transporter = null;
    this.emailService = process.env.EMAIL_SERVICE || 'gmail';
    this.init();
  }

  /**
   * Initialize email service based on configuration
   */
  init() {
    try {
      if (this.emailService === 'sendgrid') {
        // SendGrid configuration
        if (process.env.SENDGRID_API_KEY) {
          sgMail.setApiKey(process.env.SENDGRID_API_KEY);
          console.log('📧 SendGrid email service initialized');
        } else {
          console.warn('⚠️ SendGrid API key not found');
        }
      } else {
        // Nodemailer configuration (Gmail, custom SMTP, etc.)
        const config = this.getNodemailerConfig();
        
        if (config && config.auth && config.auth.user && config.auth.pass) {
          this.transporter = nodemailer.createTransport(config);
          console.log(`📧 ${this.emailService} email service initialized`);
          console.log(`📧 SMTP Host: ${config.host || config.service}`);
          console.log(`📧 SMTP Port: ${config.port || 'default'}`);
          
          // Verify connection
          this.verifyConnection();
        } else {
          console.warn('⚠️ SMTP configuration incomplete. Email service will use console logging in development mode.');
          console.warn('⚠️ Please configure EMAIL_USER and EMAIL_PASS in .env file');
        }
      }
    } catch (error) {
      console.error('Email service initialization error:', error);
    }
  }

  /**
   * Get Nodemailer configuration based on service type
   * @returns {Object} - Nodemailer config
   */
  getNodemailerConfig() {
    const baseConfig = {
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    };

    switch (this.emailService) {
      case 'gmail':
        return {
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        };
      
      case 'custom':
        return baseConfig;
      
      default:
        return {
          service: this.emailService,
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        };
    }
  }

  /**
   * Verify email connection
   */
  async verifyConnection() {
    if (!this.transporter) return;

    try {
      await this.transporter.verify();
      console.log('✅ Email service connection verified');
    } catch (error) {
      console.error('❌ Email service connection failed:', error.message);
    }
  }

  /**
   * Send OTP email to admin
   * @param {string} email - Admin email
   * @param {string} otp - OTP code
   * @param {Object} options - Additional options
   * @returns {Object} - Send result
   */
  async sendOTPEmail(email, otp, options = {}) {
    try {
      const { sessionId, expiresIn = 10 } = options;
      
      // If SMTP is not configured, log the OTP to console
      if (!this.transporter) {
        console.log('\n' + '='.repeat(60));
        console.log('🔐 ADMIN LOGIN OTP (DEVELOPMENT MODE)');
        console.log('='.repeat(60));
        console.log(`📧 Email: ${email}`);
        console.log(`🔑 OTP Code: ${otp}`);
        console.log(`⏰ Expires in: ${expiresIn} minutes`);
        console.log(`🆔 Session ID: ${sessionId}`);
        console.log('='.repeat(60));
        console.log('💡 Copy the OTP code above to login to admin dashboard');
        console.log('='.repeat(60) + '\n');
        
        return {
          success: true,
          messageId: 'dev-mode-' + Date.now(),
          message: 'OTP logged to console (development mode)'
        };
      }
      
      const subject = 'FixMate Admin Login - Your OTP Code';
      const htmlContent = this.generateOTPEmailHTML(otp, expiresIn, sessionId);
      const textContent = this.generateOTPEmailText(otp, expiresIn);

      const mailOptions = {
        from: {
          name: process.env.ADMIN_NAME || 'FixMate Admin',
          address: process.env.EMAIL_USER
        },
        to: email,
        subject,
        text: textContent,
        html: htmlContent
      };

      let result;

      if (this.emailService === 'sendgrid') {
        result = await this.sendWithSendGrid(mailOptions);
      } else {
        result = await this.sendWithNodemailer(mailOptions);
      }

      console.log(`📧 OTP email sent to ${email}`);
      
      return {
        success: true,
        messageId: result.messageId,
        message: 'OTP email sent successfully'
      };

    } catch (error) {
      console.error('Send OTP email error:', error);
      return {
        success: false,
        error: 'Failed to send OTP email',
        details: error.message
      };
    }
  }

  /**
   * Send email using SendGrid
   * @param {Object} mailOptions - Email options
   * @returns {Object} - Send result
   */
  async sendWithSendGrid(mailOptions) {
    const msg = {
      to: mailOptions.to,
      from: mailOptions.from.address,
      subject: mailOptions.subject,
      text: mailOptions.text,
      html: mailOptions.html
    };

    const result = await sgMail.send(msg);
    return { messageId: result[0].headers['x-message-id'] };
  }

  /**
   * Send email using Nodemailer
   * @param {Object} mailOptions - Email options
   * @returns {Object} - Send result
   */
  async sendWithNodemailer(mailOptions) {
    if (!this.transporter) {
      throw new Error('Email transporter not initialized');
    }

    return await this.transporter.sendMail(mailOptions);
  }

  /**
   * Generate HTML content for OTP email
   * @param {string} otp - OTP code
   * @param {number} expiresIn - Expiration time in minutes
   * @param {string} sessionId - Session ID
   * @returns {string} - HTML content
   */
  generateOTPEmailHTML(otp, expiresIn, sessionId) {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>FixMate Admin Login OTP</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f8fafc;
            }
            .container {
                background: white;
                padding: 40px;
                border-radius: 12px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
                text-align: center;
                margin-bottom: 30px;
            }
            .logo {
                font-size: 28px;
                font-weight: bold;
                color: #3b82f6;
                margin-bottom: 10px;
            }
            .otp-code {
                background: linear-gradient(135deg, #3b82f6, #1d4ed8);
                color: white;
                font-size: 32px;
                font-weight: bold;
                padding: 20px;
                text-align: center;
                border-radius: 8px;
                margin: 30px 0;
                letter-spacing: 4px;
                font-family: 'Courier New', monospace;
            }
            .warning {
                background: #fef3c7;
                border: 1px solid #f59e0b;
                color: #92400e;
                padding: 15px;
                border-radius: 6px;
                margin: 20px 0;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #e5e7eb;
                color: #6b7280;
                font-size: 14px;
            }
            .security-info {
                background: #f0f9ff;
                border: 1px solid #0ea5e9;
                color: #0c4a6e;
                padding: 15px;
                border-radius: 6px;
                margin: 20px 0;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">
                    <div class="logo-icon">F</div>
                    FixMate
                </div>
                <h1 style="color: #1f2937; margin: 0;">Admin Login Verification</h1>
            </div>
            
            <p>Hello Admin,</p>
            
            <p>You have requested to log in to your FixMate Admin Dashboard. Please use the following One-Time Password (OTP) to complete your login:</p>
            
            <div class="otp-code">
                ${otp}
            </div>
            
            <div class="security-info">
                <strong>Security Information:</strong>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li>This OTP is valid for <strong>${expiresIn} minutes</strong></li>
                    <li>Session ID: <code>${sessionId}</code></li>
                    <li>Do not share this code with anyone</li>
                    <li>If you didn't request this login, please ignore this email</li>
                </ul>
            </div>
            
            <div class="warning">
                <strong>Important:</strong> This is an automated security email. If you did not attempt to log in to FixMate Admin, please contact your system administrator immediately.
            </div>
            
            <p>For security reasons, this OTP will expire in ${expiresIn} minutes. If you need a new code, please request another one from the login page.</p>
            
            <div class="footer">
                <p>Best regards,<br><strong>FixMate Security Team</strong></p>
                <p style="margin-top: 15px;">
                    This email was sent from an automated system. Please do not reply to this email.
                </p>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  /**
   * Generate text content for OTP email
   * @param {string} otp - OTP code
   * @param {number} expiresIn - Expiration time in minutes
   * @returns {string} - Text content
   */
  generateOTPEmailText(otp, expiresIn) {
    return `
FixMate Admin Login Verification

Hello Admin,

You have requested to log in to your FixMate Admin Dashboard. Please use the following One-Time Password (OTP) to complete your login:

OTP Code: ${otp}

Security Information:
- This OTP is valid for ${expiresIn} minutes
- Do not share this code with anyone
- If you didn't request this login, please ignore this email

For security reasons, this OTP will expire in ${expiresIn} minutes. If you need a new code, please request another one from the login page.

If you did not attempt to log in to FixMate Admin, please contact your system administrator immediately.

Best regards,
FixMate Security Team

This email was sent from an automated system. Please do not reply to this email.
    `;
  }

  /**
   * Send vendor application status notification email
   * @param {string} email - Vendor email
   * @param {string} companyName - Company name
   * @param {string} status - Application status (approved, rejected, needs_info)
   * @param {Object} options - Additional options
   * @returns {Object} - Send result
   */
  async sendVendorStatusEmail(email, companyName, status, options = {}) {
    try {
      const { adminNotes = '', adminFeedback = '', applicationId } = options;
      
      // Always log email details for debugging
        console.log('\n' + '='.repeat(60));
      console.log('📧 SENDING VENDOR STATUS EMAIL');
        console.log('='.repeat(60));
      console.log(`📧 To: ${email}`);
        console.log(`🏢 Company: ${companyName}`);
        console.log(`📋 Status: ${status.toUpperCase()}`);
        console.log(`🆔 Application ID: ${applicationId}`);
        if (adminNotes) console.log(`📝 Admin Notes: ${adminNotes}`);
        if (adminFeedback) console.log(`💬 Admin Feedback: ${adminFeedback}`);
      console.log(`🔧 SMTP Configured: ${!!this.transporter}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log('='.repeat(60) + '\n');
      
      // In development mode without SMTP, log to console but still show the email would be sent
      if (!this.transporter) {
        console.warn('⚠️ WARNING: SMTP not configured - email cannot be sent!');
        console.warn('⚠️ Please configure EMAIL_USER and EMAIL_PASS in .env file');
        console.warn('⚠️ For Gmail: Use App Password (not regular password)');
        console.log('💡 Email content logged above for verification\n');
        
        return {
          success: false,
          messageId: 'no-smtp-' + Date.now(),
          message: 'SMTP not configured - email not sent',
          warning: 'Please configure EMAIL_USER and EMAIL_PASS in environment variables'
        };
      }
      
      const subject = this.getVendorEmailSubject(status, companyName);
      const htmlContent = this.generateVendorStatusEmailHTML(companyName, status, adminNotes, adminFeedback, applicationId);
      const textContent = this.generateVendorStatusEmailText(companyName, status, adminNotes, adminFeedback);

      const mailOptions = {
        from: {
          name: process.env.ADMIN_NAME || 'FixMate Team',
          address: process.env.EMAIL_USER
        },
        to: email,
        subject,
        text: textContent,
        html: htmlContent
      };

      let result;

      if (this.emailService === 'sendgrid') {
        result = await this.sendWithSendGrid(mailOptions);
      } else {
        result = await this.sendWithNodemailer(mailOptions);
      }

      console.log(`📧 Vendor status email sent to ${email} (${status})`);
      
      return {
        success: true,
        messageId: result.messageId,
        message: 'Vendor status email sent successfully'
      };

    } catch (error) {
      console.error('Send vendor status email error:', error);
      return {
        success: false,
        error: 'Failed to send vendor status email',
        details: error.message
      };
    }
  }

  /**
   * Get email subject based on status
   * @param {string} status - Application status
   * @param {string} companyName - Company name
   * @returns {string} - Email subject
   */
  getVendorEmailSubject(status, companyName) {
    switch (status) {
      case 'approved':
        return `Welcome to FixMate! Your application has been approved - ${companyName}`;
      case 'rejected':
        return `Update on your FixMate application - ${companyName}`;
      case 'needs_info':
        return `Additional information needed for your FixMate application - ${companyName}`;
      default:
        return `Update on your FixMate application - ${companyName}`;
    }
  }

  /**
   * Generate HTML content for vendor status email
   * @param {string} companyName - Company name
   * @param {string} status - Application status
   * @param {string} adminNotes - Admin notes
   * @param {string} adminFeedback - Admin feedback
   * @param {string} applicationId - Application ID
   * @returns {string} - HTML content
   */
  generateVendorStatusEmailHTML(companyName, status, adminNotes, adminFeedback, applicationId) {
    const statusConfig = this.getStatusConfig(status);
    const currentYear = new Date().getFullYear();
    const formattedDate = new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    // Logo configuration - can be customized via environment variables
    const logoUrl = process.env.EMAIL_LOGO_URL || '';
    const brandName = process.env.COMPANY_NAME || 'FixMate';
    const hasLogo = !!logoUrl;
    
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${brandName} Application Update</title>
        <!--[if mso]>
        <style type="text/css">
            body, table, td {font-family: Arial, Helvetica, sans-serif !important;}
        </style>
        <![endif]-->
    </head>
    <body style="margin: 0; padding: 0; background-color: #f5f7fa; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f7fa; padding: 40px 0;">
            <tr>
                <td align="center">
                    <!-- Main Container -->
                    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07); overflow: hidden; max-width: 600px;">
                        
                        <!-- Header with Gradient -->
                        <tr>
                            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                    <tr>
                                        <td align="center">
                                            ${hasLogo ? `
                                            <!-- Company Logo -->
                                            <img src="${logoUrl}" alt="${brandName} Logo" style="max-width: 180px; height: auto; margin-bottom: 20px; display: block; margin-left: auto; margin-right: auto;" />
                                            ` : `
                                            <!-- Fallback: Company Name -->
                                            <h1 style="color: #ffffff; margin: 0 0 15px 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">${brandName}</h1>
                                            `}
                                            <p style="color: rgba(255, 255, 255, 0.95); margin: 0; font-size: 18px; font-weight: 500; letter-spacing: 0.5px;">Vendor Application Update</p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                        
                        <!-- Status Badge -->
                        <tr>
                            <td style="padding: 0 30px;">
                                <div style="margin-top: -30px; background: ${statusConfig.bgColor}; border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
                                    <div style="color: ${statusConfig.textColor}; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 8px;">${statusConfig.badge || status.toUpperCase().replace('_', ' ')}</div>
                                    <div style="color: ${statusConfig.textColor}; font-size: 24px; font-weight: 700; margin: 0;">${statusConfig.title}</div>
                                </div>
                            </td>
                        </tr>
                        
                        <!-- Main Content -->
                        <tr>
                            <td style="padding: 40px 30px 30px 30px;">
                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                    <tr>
                                        <td>
                                            <p style="color: #1a202c; font-size: 16px; line-height: 24px; margin: 0 0 20px 0;">
                                                Dear <strong>${companyName}</strong> Team,
                                            </p>
                                            <p style="color: #4a5568; font-size: 15px; line-height: 24px; margin: 0 0 25px 0;">
                                                We have reviewed your vendor application and wanted to provide you with an important update.
                                            </p>
                                        </td>
                                    </tr>
                                    
                                    <!-- Status Message -->
                                    <tr>
                                        <td style="background: ${statusConfig.messageBg || '#f7fafc'}; border-left: 4px solid ${statusConfig.messageColor || statusConfig.bgColor}; border-radius: 8px; padding: 20px; margin: 20px 0;">
            ${statusConfig.message}
                                        </td>
                                    </tr>
            
            ${adminFeedback ? `
                                    <!-- Admin Feedback -->
                                    <tr>
                                        <td style="padding-top: 20px;">
                                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #fffbeb; border: 2px solid #fbbf24; border-radius: 12px; padding: 20px;">
                                                <tr>
                                                    <td>
                                                        <h3 style="color: #92400e; margin: 0 0 12px 0; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Review Feedback</h3>
                                                        <p style="color: #78350f; font-size: 15px; line-height: 24px; margin: 0;">
                                                            ${adminFeedback}
                                                        </p>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
            ` : ''}
            
            ${adminNotes ? `
                                    <!-- Admin Notes -->
                                    <tr>
                                        <td style="padding-top: 20px;">
                                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #eff6ff; border: 2px solid #3b82f6; border-radius: 12px; padding: 20px;">
                                                <tr>
                                                    <td>
                                                        <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Administrative Notes</h3>
                                                        <p style="color: #1e3a8a; font-size: 15px; line-height: 24px; margin: 0;">
                                                            ${adminNotes}
                                                        </p>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
            ` : ''}
            
                                    <!-- Application Details -->
                                    <tr>
                                        <td style="padding-top: 30px;">
                                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #f8fafc; border-radius: 12px; padding: 20px; border: 1px solid #e2e8f0;">
                                                <tr>
                                                    <td>
                                                        <h3 style="color: #2d3748; margin: 0 0 15px 0; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Application Details</h3>
                                                        <table role="presentation" width="100%" cellpadding="8" cellspacing="0" border="0">
                                                            <tr>
                                                                <td style="color: #718096; font-size: 14px; padding: 8px 0;">Company:</td>
                                                                <td style="color: #2d3748; font-size: 14px; font-weight: 600; text-align: right; padding: 8px 0;">${companyName}</td>
                                                            </tr>
                                                            <tr style="border-top: 1px solid #e2e8f0;">
                                                                <td style="color: #718096; font-size: 14px; padding: 8px 0;">Application ID:</td>
                                                                <td style="color: #2d3748; font-size: 14px; font-weight: 600; text-align: right; padding: 8px 0; font-family: monospace;">${applicationId}</td>
                                                            </tr>
                                                            <tr style="border-top: 1px solid #e2e8f0;">
                                                                <td style="color: #718096; font-size: 14px; padding: 8px 0;">Status:</td>
                                                                <td style="color: #2d3748; font-size: 14px; font-weight: 600; text-align: right; padding: 8px 0;">${statusConfig.title}</td>
                                                            </tr>
                                                            <tr style="border-top: 1px solid #e2e8f0;">
                                                                <td style="color: #718096; font-size: 14px; padding: 8px 0;">Updated:</td>
                                                                <td style="color: #2d3748; font-size: 14px; font-weight: 600; text-align: right; padding: 8px 0;">${formattedDate}</td>
                                                            </tr>
                                                        </table>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                    
                                    ${statusConfig.nextSteps ? `
                                    <!-- Next Steps -->
                                    <tr>
                                        <td style="padding-top: 30px;">
                                            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; padding: 25px; text-align: center;">
                                                <h3 style="color: #ffffff; margin: 0 0 15px 0; font-size: 18px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Next Steps</h3>
                                                <p style="color: rgba(255, 255, 255, 0.95); font-size: 15px; line-height: 24px; margin: 0;">
                                                    ${statusConfig.nextSteps}
                                                </p>
                                                ${status === 'approved' ? `
                                                <div style="margin-top: 20px;">
                                                    <a href="${process.env.FRONTEND_URL || 'https://fixmate.com'}/vendor/dashboard" style="display: inline-block; background: #ffffff; color: #667eea; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);">
                                                        Access Vendor Portal
                                                    </a>
            </div>
            ` : ''}
                                            </div>
                                        </td>
                                    </tr>
            ` : ''}
            
                                    <!-- Support Section -->
                                    <tr>
                                        <td style="padding-top: 30px;">
                                            <div style="background: #f7fafc; border-radius: 12px; padding: 20px; text-align: center; border: 1px dashed #cbd5e0;">
                                                <p style="color: #4a5568; font-size: 14px; line-height: 22px; margin: 0;">
                                                    <strong>Need Help?</strong><br>
                                                    If you have any questions about this update, our support team is here to help.<br>
                                                    Email us at <a href="mailto:support@fixmate.com" style="color: #667eea; text-decoration: none; font-weight: 600;">support@fixmate.com</a>
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                        
                        <!-- Footer -->
                        <tr>
                            <td style="background: #2d3748; padding: 30px; text-align: center;">
                                <p style="color: #cbd5e0; font-size: 14px; margin: 0 0 10px 0; font-weight: 600;">
                                    Best regards,<br>
                                    <strong style="color: #ffffff;">The FixMate Team</strong>
                                </p>
                                <p style="color: #a0aec0; font-size: 12px; line-height: 18px; margin: 15px 0 0 0;">
                                    This email was sent regarding your vendor application with FixMate.<br>
                                    If you believe you received this email in error, please contact us immediately.
                                </p>
                                <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #4a5568;">
                                    <p style="color: #a0aec0; font-size: 11px; margin: 0;">
                                        © ${currentYear} FixMate. All rights reserved.<br>
                                        This is an automated message, please do not reply to this email.
                </p>
            </div>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    `;
  }

  /**
   * Generate text content for vendor status email
   * @param {string} companyName - Company name
   * @param {string} status - Application status
   * @param {string} adminNotes - Admin notes
   * @param {string} adminFeedback - Admin feedback
   * @returns {string} - Text content
   */
  generateVendorStatusEmailText(companyName, status, adminNotes, adminFeedback) {
    const statusConfig = this.getStatusConfig(status);
    
    return `
FixMate Vendor Application Update

Dear ${companyName} Team,

We have an update regarding your vendor application with FixMate.

STATUS: ${statusConfig.title.toUpperCase()}

${statusConfig.message.replace(/<[^>]*>/g, '')}

${adminFeedback ? `
FEEDBACK FROM OUR TEAM:
${adminFeedback}
` : ''}

${adminNotes ? `
ADDITIONAL NOTES:
${adminNotes}
` : ''}

${status === 'needs_info' ? `
NEXT STEPS:
Please review the feedback above and provide the requested information. You can contact us at support@fixmate.com or reply to this email.
` : ''}

${status === 'approved' ? `
NEXT STEPS:
Our team will be in touch within 2-3 business days to complete your onboarding process and set up your vendor account.
` : ''}

If you have any questions about this update, please don't hesitate to contact our support team at support@fixmate.com.

Best regards,
The FixMate Team

This email was sent regarding your vendor application. If you believe you received this email in error, please contact us immediately.
    `;
  }

  /**
   * Get status configuration for email templates
   * @param {string} status - Application status
   * @returns {Object} - Status configuration
   */
  getStatusConfig(status) {
    switch (status) {
      case 'approved':
        return {
          title: 'Application Approved',
          badge: 'APPROVED',
          bgColor: 'linear-gradient(135deg, #10b981, #059669)',
          textColor: '#ffffff',
          messageBg: '#d1fae5',
          messageColor: '#065f46',
          message: `
            <p style="color: #065f46; font-size: 15px; line-height: 24px; margin: 0 0 15px 0;">
              <strong style="font-size: 16px;">Congratulations</strong><br>
              We are pleased to inform you that your vendor application has been <strong>approved</strong>.
            </p>
            <p style="color: #047857; font-size: 15px; line-height: 24px; margin: 0;">
              Welcome to our network. We look forward to working with you as part of our trusted vendor community. 
              Your expertise and professional services will help us provide exceptional home maintenance solutions to our customers.
            </p>
          `,
          nextSteps: 'Our onboarding team will contact you within 2-3 business days to complete your vendor profile setup and activate your account. You will receive login credentials and access to our vendor portal where you can manage bookings, view customer requests, and track your performance.'
        };
      case 'rejected':
        return {
          title: 'Application Status Update',
          badge: 'NOT APPROVED',
          bgColor: '#fecaca',
          textColor: '#991b1b',
          messageBg: '#fee2e2',
          messageColor: '#991b1b',
          message: `
            <p style="color: #991b1b; font-size: 15px; line-height: 24px; margin: 0 0 15px 0;">
              Thank you for your interest in partnering with us.
            </p>
            <p style="color: #b91c1c; font-size: 15px; line-height: 24px; margin: 0;">
              After careful review of your application, we are unable to approve it at this time. This decision is based on our current vendor requirements, capacity, and service area needs. We encourage you to review our vendor criteria and consider reapplying in the future when circumstances change.
            </p>
          `,
          nextSteps: 'If you have questions about this decision or would like specific feedback to improve a future application, please contact our vendor relations team at support@fixmate.com.'
        };
      case 'needs_info':
      case 'on_hold':
        return {
          title: 'Additional Information Required',
          badge: 'ACTION REQUIRED',
          bgColor: '#fef3c7',
          textColor: '#92400e',
          messageBg: '#fefce8',
          messageColor: '#854d0e',
          message: `
            <p style="color: #92400e; font-size: 15px; line-height: 24px; margin: 0 0 15px 0;">
              <strong>Your application requires additional information.</strong>
            </p>
            <p style="color: #a16207; font-size: 15px; line-height: 24px; margin: 0;">
              We are reviewing your vendor application and require some additional information or documentation to proceed. Please review the feedback below carefully and provide the requested information at your earliest convenience to continue the approval process.
            </p>
          `,
          nextSteps: 'Please review the specific feedback provided below and submit the requested information by replying to this email or contacting us at support@fixmate.com. Once we receive the additional information, we will promptly continue processing your application.'
        };
      case 'under_review':
        return {
          title: 'Application Under Review',
          badge: 'IN REVIEW',
          bgColor: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
          textColor: '#ffffff',
          messageBg: '#dbeafe',
          messageColor: '#1e40af',
          message: `
            <p style="color: #1e40af; font-size: 15px; line-height: 24px; margin: 0 0 15px 0;">
              <strong>Your application is currently under review.</strong>
            </p>
            <p style="color: #1e3a8a; font-size: 15px; line-height: 24px; margin: 0;">
              Our team is carefully reviewing your vendor application and all submitted documentation. We appreciate your patience during this process. You will receive an update once our review is complete.
            </p>
          `,
          nextSteps: 'No action is required from you at this time. We typically complete our review process within 3-5 business days. If we require any additional information, we will contact you directly.'
        };
      default:
        return {
          title: 'Application Status Update',
          badge: 'STATUS UPDATE',
          bgColor: '#e5e7eb',
          textColor: '#374151',
          messageBg: '#f3f4f6',
          messageColor: '#374151',
          message: `
            <p style="color: #374151; font-size: 15px; line-height: 24px; margin: 0;">
              Your vendor application status has been updated. Please review the information below for complete details.
            </p>
          `,
          nextSteps: null
        };
    }
  }

  /**
   * Send test email to verify configuration
   * @param {string} email - Test email address
   * @returns {Object} - Test result
   */
  async sendTestEmail(email) {
    try {
      const testOTP = '123456';
      const result = await this.sendOTPEmail(email, testOTP, {
        sessionId: 'test-session',
        expiresIn: 10
      });

      return {
        success: true,
        message: 'Test email sent successfully',
        result
      };

    } catch (error) {
      console.error('Test email error:', error);
      return {
        success: false,
        error: 'Failed to send test email',
        details: error.message
      };
    }
  }

  /**
   * Get email service status
   * @returns {Object} - Service status
   */
  getStatus() {
    return {
      service: this.emailService,
      configured: this.transporter !== null || this.emailService === 'sendgrid',
      user: process.env.EMAIL_USER,
      host: process.env.EMAIL_HOST
    };
  }
}

// Export singleton instance
module.exports = new EmailService();

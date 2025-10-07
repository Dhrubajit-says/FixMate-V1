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
      
      // In development mode or if SMTP is not configured, log the email to console
      if (process.env.NODE_ENV === 'development' || !this.transporter) {
        console.log('\n' + '='.repeat(60));
        console.log('📧 VENDOR STATUS EMAIL (DEVELOPMENT MODE)');
        console.log('='.repeat(60));
        console.log(`📧 Email: ${email}`);
        console.log(`🏢 Company: ${companyName}`);
        console.log(`📋 Status: ${status.toUpperCase()}`);
        console.log(`🆔 Application ID: ${applicationId}`);
        if (adminNotes) console.log(`📝 Admin Notes: ${adminNotes}`);
        if (adminFeedback) console.log(`💬 Admin Feedback: ${adminFeedback}`);
        console.log('='.repeat(60));
        console.log('💡 This email would be sent to the vendor in production');
        console.log('='.repeat(60) + '\n');
        
        return {
          success: true,
          messageId: 'dev-mode-' + Date.now(),
          message: 'Vendor status email logged to console (development mode)'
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
    
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>FixMate Application Update</title>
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
            .status-badge {
                background: ${statusConfig.bgColor};
                color: ${statusConfig.textColor};
                font-size: 18px;
                font-weight: bold;
                padding: 15px 25px;
                text-align: center;
                border-radius: 8px;
                margin: 30px 0;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            .info-box {
                background: #f0f9ff;
                border: 1px solid #0ea5e9;
                color: #0c4a6e;
                padding: 20px;
                border-radius: 8px;
                margin: 20px 0;
            }
            .feedback-box {
                background: #fefce8;
                border: 1px solid #eab308;
                color: #713f12;
                padding: 20px;
                border-radius: 8px;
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
            .cta-button {
                display: inline-block;
                background: #3b82f6;
                color: white;
                padding: 12px 24px;
                text-decoration: none;
                border-radius: 6px;
                font-weight: bold;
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
                <h1 style="color: #1f2937; margin: 0;">Application Status Update</h1>
            </div>
            
            <p>Dear ${companyName} Team,</p>
            
            <p>We have an update regarding your vendor application with FixMate.</p>
            
            <div class="status-badge">
                ${statusConfig.title}
            </div>
            
            ${statusConfig.message}
            
            ${adminFeedback ? `
            <div class="feedback-box">
                <h3 style="margin-top: 0; color: #713f12;">Feedback from our team:</h3>
                <p style="margin-bottom: 0;">${adminFeedback}</p>
            </div>
            ` : ''}
            
            ${adminNotes ? `
            <div class="info-box">
                <h3 style="margin-top: 0; color: #0c4a6e;">Additional Notes:</h3>
                <p style="margin-bottom: 0;">${adminNotes}</p>
            </div>
            ` : ''}
            
            <div class="info-box">
                <h3 style="margin-top: 0; color: #0c4a6e;">Application Details:</h3>
                <ul style="margin-bottom: 0; padding-left: 20px;">
                    <li><strong>Company:</strong> ${companyName}</li>
                    <li><strong>Application ID:</strong> ${applicationId}</li>
                    <li><strong>Status:</strong> ${statusConfig.title}</li>
                    <li><strong>Updated:</strong> ${new Date().toLocaleDateString()}</li>
                </ul>
            </div>
            
            ${status === 'needs_info' ? `
            <p><strong>Next Steps:</strong> Please review the feedback above and provide the requested information. You can contact us at support@fixmate.com or reply to this email.</p>
            ` : ''}
            
            ${status === 'approved' ? `
            <p><strong>Next Steps:</strong> Our team will be in touch within 2-3 business days to complete your onboarding process and set up your vendor account.</p>
            <a href="#" class="cta-button">Access Vendor Portal</a>
            ` : ''}
            
            <p>If you have any questions about this update, please don't hesitate to contact our support team at support@fixmate.com.</p>
            
            <div class="footer">
                <p>Best regards,<br><strong>The FixMate Team</strong></p>
                <p style="margin-top: 15px;">
                    This email was sent regarding your vendor application. If you believe you received this email in error, please contact us immediately.
                </p>
            </div>
        </div>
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
          icon: '',
          bgColor: 'linear-gradient(135deg, #10b981, #059669)',
          textColor: 'white',
          message: '<p>Congratulations! Your vendor application has been <strong>approved</strong>. Welcome to the FixMate network!</p><p>We are excited to have you as part of our trusted vendor community. Your expertise and services will help us provide excellent home maintenance solutions to our customers.</p>'
        };
      case 'rejected':
        return {
          title: 'Application Not Approved',
          icon: '',
          bgColor: '#fee2e2',
          textColor: '#991b1b',
          message: '<p>After careful review, we are unable to approve your vendor application at this time.</p><p>This decision is based on our current vendor requirements and capacity. We encourage you to review our vendor criteria and consider reapplying in the future.</p>'
        };
      case 'needs_info':
        return {
          title: 'Additional Information Required',
          icon: '',
          bgColor: '#fef3c7',
          textColor: '#92400e',
          message: '<p>We are currently reviewing your vendor application and need some additional information to proceed.</p><p>Please review the feedback below and provide the requested documentation or clarification.</p>'
        };
      default:
        return {
          title: 'Application Update',
          icon: '',
          bgColor: '#f3f4f6',
          textColor: '#374151',
          message: '<p>There has been an update to your vendor application status.</p>'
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

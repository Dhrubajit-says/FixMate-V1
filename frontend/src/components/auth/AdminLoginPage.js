import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Mail, 
  ArrowRight, 
  Sparkles,
  Shield,
  CheckCircle,
  Star,
  Users,
  ArrowLeft,
  Settings,
  BarChart3,
  UserCheck,
  Wrench,
  KeyRound,
  RotateCcw
} from 'lucide-react';

// Import our new components and hooks
import Button from '../ui/Button';
import Input from '../ui/Input';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';
import { useAdminAuth } from '../../hooks/useAuth';
import { authService } from '../../services/apiService';
import { debounce, isValidEmail } from '../../utils/helpers';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('dhrubajit.paul007@gmail.com');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState(1); // 1: Email, 2: OTP
  const [sessionId, setSessionId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [emailError, setEmailError] = useState('');
  
  const navigate = useNavigate();
  const { login } = useAdminAuth();

  // Email validation with debouncing
  const validateEmail = useCallback(
    debounce((emailValue) => {
      if (emailValue && !isValidEmail(emailValue)) {
        setEmailError('Please enter a valid email address');
      } else {
        setEmailError('');
      }
    }, 300),
    []
  );

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError('');
    validateEmail(value);
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    
    // Validate email
    if (!email) {
      setEmailError('Email is required');
      return;
    }
    
    if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.requestAdminOTP(email);

      if (response.status === 'success') {
        setSuccess('OTP sent successfully! Check your email.');
        setSessionId(response.data.sessionId);
        setStep(2);
      } else {
        const errorMessage = response.message || 'Failed to send OTP';
        const errorDetails = response.errors ? response.errors.map(err => err.msg).join(', ') : '';
        setError(errorDetails ? `${errorMessage}: ${errorDetails}` : errorMessage);
      }
    } catch (error) {
      setError(error.message || 'Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const otpString = otp.join('');
    
    if (otpString.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Use the auth hook to handle login
      const loginResult = await login({
        email,
        otp: otpString,
        sessionId
      });
      
      if (loginResult.success) {
        // Navigation is handled by the useAuth hook
        // navigate('/admin/dashboard');
      } else {
        setError(loginResult.error || 'Login failed');
      }
    } catch (error) {
      setError(error.message || 'Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return; // Prevent multiple characters
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const resendOtp = async () => {
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.requestAdminOTP(email);

      if (response.status === 'success') {
        setSuccess('OTP resent successfully!');
        setSessionId(response.data.sessionId);
        setOtp(['', '', '', '', '', '']);
      } else {
        setError(response.message || 'Failed to resend OTP');
      }
    } catch (error) {
      setError(error.message || 'Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const adminFeatures = [
    { icon: BarChart3, title: 'Analytics Dashboard', description: 'Monitor platform performance' },
    { icon: UserCheck, title: 'User Management', description: 'Manage users and vendors' },
    { icon: Shield, title: 'Security Controls', description: 'Advanced security features' },
    { icon: Settings, title: 'System Settings', description: 'Configure platform settings' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"
          animate={{
            x: [0, 50, 0],
            y: [0, -30, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"
          animate={{
            x: [0, -40, 0],
            y: [0, 40, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 w-64 h-64 bg-accent-orange/10 rounded-full blur-3xl"
          animate={{
            x: [0, 30, -30, 0],
            y: [0, -20, 20, 0],
            rotate: [0, 180, 360]
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      {/* Back to Home Button */}
      <motion.div
        className="absolute top-8 left-8 z-10"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Link
          to="/"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors duration-300 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="font-medium">Back to Home</span>
        </Link>
      </motion.div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        <motion.div
          className="max-w-6xl w-full grid lg:grid-cols-2 gap-12 items-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left Side - Admin Features */}
          <motion.div
            className="hidden lg:block space-y-8"
            variants={itemVariants}
          >
            <div className="space-y-6">
              <motion.div
                className="flex items-center justify-center"
                variants={itemVariants}
              >
                <img 
                  src="/images/fixmate_logo.svg" 
                  alt="FixMate" 
                  className="h-40 w-40"
                />
              </motion.div>

              <motion.p
                className="text-xl text-gray-700 leading-relaxed"
                variants={itemVariants}
              >
                Access powerful administrative tools to monitor, manage, and optimize your FixMate platform with our signature elegant interface.
              </motion.p>
            </div>

            {/* Admin Features Grid */}
            <motion.div
              className="grid grid-cols-2 gap-6"
              variants={itemVariants}
            >
              {adminFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  className="p-6 bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 hover:bg-white/90 hover:shadow-card-hover transition-all duration-300"
                  whileHover={{ scale: 1.02, y: -2 }}
                  variants={itemVariants}
                >
                  <feature.icon className="w-8 h-8 text-primary mb-3" />
                  <h3 className="text-gray-900 font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* Decorative Elements */}
            <motion.div
              className="flex items-center gap-4 pt-8"
              variants={itemVariants}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent-orange" />
                <span className="text-gray-700">Advanced Analytics</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-secondary" />
                <span className="text-gray-700">Enterprise Security</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Side - Login Form */}
          <motion.div
            className="w-full max-w-md mx-auto lg:mx-0"
            variants={itemVariants}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-200 relative overflow-hidden"
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.3 }}
            >
              {/* Gradient Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
              
              <div className="relative z-10">
                {/* Logo in top left corner */}
                <motion.div
                  className="flex items-center justify-center mb-8"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                >
                  <img 
                    src="/images/fixmate_logo.svg" 
                    alt="FixMate" 
                    className="h-20 w-20"
                  />
                </motion.div>

                <div className="text-center mb-8">
                  <h3 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3">
                    Admin Portal
                  </h3>
                  <p className="text-gray-600 text-lg font-medium">Manage your platform with ease</p>
                  <div className="w-16 h-1 bg-gradient-to-r from-primary to-secondary mx-auto mt-3 rounded-full"></div>
                </div>

                {/* Error Alert */}
                {error && (
                  <Alert
                    variant="error"
                    size="sm"
                    className="mb-6"
                    closable
                    onClose={() => setError('')}
                  >
                    {error}
                  </Alert>
                )}

                {/* Success Alert */}
                {success && (
                  <Alert
                    variant="success"
                    size="sm"
                    className="mb-6"
                    closable
                    onClose={() => setSuccess('')}
                  >
                    {success}
                  </Alert>
                )}

                {step === 1 ? (
                  <form onSubmit={handleEmailSubmit} className="space-y-6">
                    <motion.div variants={itemVariants}>
                      <Input
                        type="email"
                        label="Admin Email"
                        value={email}
                        onChange={handleEmailChange}
                        placeholder="dhrubajit.paul007@gmail.com"
                        leftIcon={<Mail className="w-5 h-5" />}
                        error={emailError}
                        required
                        size="lg"
                      />
                    </motion.div>

                    <motion.div variants={itemVariants}>
                      <Button
                        type="submit"
                        loading={isLoading}
                        fullWidth
                        size="lg"
                        rightIcon={<KeyRound className="w-5 h-5" />}
                        disabled={!email || !!emailError}
                      >
                        Send OTP
                      </Button>
                    </motion.div>
                  </form>
                ) : (
                  <form onSubmit={handleOtpSubmit} className="space-y-6">
                    <motion.div variants={itemVariants}>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Enter 6-Digit OTP
                      </label>
                      <div className="flex gap-3 justify-center">
                        {otp.map((digit, index) => (
                          <input
                            key={index}
                            id={`otp-${index}`}
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength="1"
                            value={digit}
                            onChange={(e) => handleOtpChange(index, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                            className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-300"
                          />
                        ))}
                      </div>
                      <p className="text-center text-sm text-gray-500 mt-3">
                        We sent a 6-digit code to <span className="font-semibold">{email}</span>
                      </p>
                    </motion.div>

                    <motion.div variants={itemVariants}>
                      <Button
                        type="submit"
                        loading={isLoading}
                        fullWidth
                        size="lg"
                        rightIcon={<CheckCircle className="w-5 h-5" />}
                        disabled={otp.join('').length !== 6}
                      >
                        Verify OTP
                      </Button>
                    </motion.div>

                    <motion.div
                      className="text-center"
                      variants={itemVariants}
                    >
                      <Button
                        type="button"
                        onClick={resendOtp}
                        loading={isLoading}
                        variant="ghost"
                        size="sm"
                        leftIcon={<RotateCcw className="w-4 h-4" />}
                        className="mx-auto"
                      >
                        Resend OTP
                      </Button>
                    </motion.div>

                    <motion.div
                      className="text-center"
                      variants={itemVariants}
                    >
                      <Button
                        type="button"
                        onClick={() => {
                          setStep(1);
                          setOtp(['', '', '', '', '', '']);
                          setSessionId('');
                          setError('');
                          setSuccess('');
                        }}
                        variant="ghost"
                        size="sm"
                        className="text-gray-500 hover:text-gray-700"
                      >
                        ← Back to email
                      </Button>
                    </motion.div>
                  </form>
                )}

                <motion.div
                  className="mt-8 pt-6 border-t border-gray-200 text-center"
                  variants={itemVariants}
                >
                  <p className="text-gray-600 text-sm">
                    Need help? Contact{' '}
                    <a href="mailto:support@fixmate.com" className="text-primary hover:text-primary-dark transition-colors duration-300">
                      support@fixmate.com
                    </a>
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLoginPage;

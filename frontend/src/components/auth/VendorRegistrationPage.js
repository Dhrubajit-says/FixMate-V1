import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import VendorApplicationService from '../../services/vendorApplicationService';
import { 
  ArrowRight, 
  ArrowLeft, 
  Building2, 
  User, 
  Briefcase, 
  CreditCard, 
  FileCheck,
  Upload,
  CheckCircle,
  Shield,
  FileText,
  Camera,
  Sparkles
} from 'lucide-react';

const VendorRegistrationPage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  
  // Generate unique email for testing
  const generateUniqueEmail = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 5);
    return `demo-${timestamp}-${random}@example.com`;
  };

  // Default form data for testing
  const getDefaultFormData = () => ({
    // Step 1: Business Information
    companyName: 'Elite Home Services LLC',
    businessType: 'LLC (Limited Liability Company)',
    taxId: '12-3456789',
    businessLicense: 'BL-2024-001234',
    yearsInBusiness: '5',
    companyDescription: 'Professional home services company specializing in plumbing, electrical, and general maintenance. We provide reliable, high-quality services to residential and commercial clients with 24/7 emergency support.',
    
    // Step 2: Contact & Location Details
    contactPersonName: 'John Smith',
    jobTitle: 'Operations Manager',
    primaryPhone: '(555) 123-4567',
    primaryEmail: generateUniqueEmail(),
    businessAddress: '123 Main Street, Suite 100',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    website: 'https://www.elitehomeservices.com',
    
    // Step 3: Service Details
    servicesOffered: ['Plumbing Repairs', 'Electrical Repairs', 'AC Repair', 'Interior Painting', 'Home Repairs'],
    serviceAreas: ['San Francisco', 'Oakland', 'San Jose', 'Berkeley', 'Palo Alto'],
    specializations: ['Emergency Services', 'Commercial Properties', 'Green Building'],
    certifications: ['Licensed Plumber', 'Certified Electrician', 'EPA Certified'],
    workingHours: {
      weekdays: { start: '08:00', end: '18:00' },
      weekends: { start: '09:00', end: '17:00' }
    },
    emergencyServices: true,
    
    // Step 4: Financial Information
    bankName: 'Chase Bank',
    accountNumber: '1234567890',
    routingNumber: '021000021',
    paymentTerms: 'Net 30 days',
    insuranceProvider: 'State Farm Insurance',
    insuranceAmount: '1000000',
    
    // Step 5: Documents & Compliance
    businessLicenseFile: null,
    insuranceCertificate: null,
    taxForms: null,
    portfolioImages: [],
    additionalDocuments: [],
    businessLicenseExpiry: '2025-12-31',
    insuranceExpiryDate: '2025-06-30',
    references: [
      { name: 'Sarah Johnson', company: 'ABC Property Management', phone: '(555) 987-6543', email: 'sarah.j@abcproperties.com' },
      { name: 'Mike Chen', company: 'Golden Gate Realty', phone: '(555) 456-7890', email: 'mike.chen@goldengate.com' },
      { name: 'Lisa Rodriguez', company: 'Bay Area Construction', phone: '(555) 321-0987', email: 'lisa.r@bayareaconstruction.com' }
    ]
  });
  
  const [formData, setFormData] = useState(getDefaultFormData());
  const [formResetKey, setFormResetKey] = useState(0);

  const totalSteps = 5;

  const services = [
    'House Cleaning', 'Deep Cleaning', 'Office Cleaning',
    'Plumbing Repairs', 'Pipe Installation', 'Drain Cleaning',
    'Electrical Repairs', 'Wiring Installation', 'Lighting Setup',
    'AC Installation', 'AC Repair', 'HVAC Maintenance',
    'Interior Painting', 'Exterior Painting', 'Wall Preparation',
    'Furniture Assembly', 'Cabinet Installation', 'Home Repairs',
    'Garden Maintenance', 'Landscaping', 'Tree Trimming',
    'Appliance Repair', 'Appliance Installation'
  ];

  const businessTypes = [
    'Sole Proprietorship',
    'Partnership',
    'LLC (Limited Liability Company)',
    'Corporation',
    'S Corporation',
    'Non-Profit Organization'
  ];

  const paymentTermsOptions = [
    'Net 15 days',
    'Net 30 days', 
    'Net 45 days',
    'Net 60 days',
    'Immediate payment',
    'Custom terms'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedInputChange = (parent, child, value) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [child]: value
      }
    }));
  };

  const handleArrayInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value) 
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const handleReferenceChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      references: prev.references.map((ref, i) => 
        i === index ? { ...ref, [field]: value } : ref
      )
    }));
  };

  const handleFileUpload = async (field, files) => {
    if (!files || files.length === 0) return;
    
    // Prevent multiple simultaneous uploads
    if (isUploading) return;
    setIsUploading(true);
    
    try {
      const fileList = Array.from(files);
      
      // Validate file types and sizes with better performance
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const maxSize = 25 * 1024 * 1024; // 25MB
      
      const validFiles = [];
      const invalidFiles = [];
      
      // Process files in batches to prevent UI blocking
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        
        if (!allowedTypes.includes(file.type)) {
          invalidFiles.push(`${file.name} - Invalid file type`);
          continue;
        }
        
        if (file.size > maxSize) {
          invalidFiles.push(`${file.name} - File too large (max 25MB)`);
          continue;
        }
        
        validFiles.push(file);
        
        // Yield control every 5 files to prevent blocking
        if (i % 5 === 0 && i > 0) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
      
      // Show validation errors if any
      if (invalidFiles.length > 0) {
        alert(`Some files were rejected:\n${invalidFiles.join('\n')}`);
      }
      
      if (validFiles.length === 0) {
        setIsUploading(false);
        return;
      }
      
      // Update state with valid files immediately
      if (field === 'portfolioImages' || field === 'additionalDocuments') {
        setFormData(prev => ({
          ...prev,
          [field]: [...prev[field], ...validFiles]
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [field]: validFiles[0]
        }));
      }
      
      console.log(`File uploaded successfully for ${field}:`, validFiles[0]?.name);
      console.log(`File size: ${validFiles[0]?.size} bytes`);
      console.log(`File type: ${validFiles[0]?.type}`);
      console.log(`File last modified: ${new Date(validFiles[0]?.lastModified)}`);
      
    } catch (error) {
      console.error('Error processing files:', error);
      alert('Error processing files. Please try again.');
    } finally {
      // Reset uploading state
      setIsUploading(false);
    }
  };

  const removeFile = (field, index) => {
    if (field === 'portfolioImages' || field === 'additionalDocuments') {
      setFormData(prev => ({
        ...prev,
        [field]: prev[field].filter((_, i) => i !== index)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const goToStep = (step) => {
    setCurrentStep(step);
  };

  const isStepValid = (step) => {
    switch (step) {
      case 1:
        return formData.companyName && formData.businessType && formData.taxId && formData.businessLicense;
      case 2:
        return formData.contactPersonName && formData.primaryPhone && formData.primaryEmail && formData.businessAddress;
      case 3:
        return formData.servicesOffered.length > 0 && formData.serviceAreas.length > 0;
      case 4:
        return formData.bankName && formData.accountNumber && formData.routingNumber && formData.paymentTerms;
      case 5:
        return formData.businessLicenseFile && formData.insuranceCertificate;
      default:
        return false;
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitStatus(null);
    setSubmitError(null);

    try {
      // Prepare files object
      const files = {
        businessLicenseFile: formData.businessLicenseFile,
        insuranceCertificate: formData.insuranceCertificate,
        taxForms: formData.taxForms,
        portfolioImages: formData.portfolioImages,
        additionalDocuments: formData.additionalDocuments
      };

      // Debug: Log file information
      console.log('🔍 Files being submitted:');
      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          if (Array.isArray(file)) {
            console.log(`${key}: ${file.length} files`);
            file.forEach((f, i) => {
              console.log(`  ${i}: ${f.name} (${f.size} bytes, ${f.type})`);
            });
          } else {
            console.log(`${key}: ${file.name} (${file.size} bytes, ${file.type})`);
          }
        } else {
          console.log(`${key}: null`);
        }
      });

      // Validate required fields before submission
      if (!formData.companyName || !formData.businessType || !formData.taxId || 
          !formData.businessLicense || !formData.contactPersonName || 
          !formData.primaryPhone || !formData.primaryEmail || !formData.businessAddress ||
          !formData.servicesOffered.length || !formData.serviceAreas.length ||
          !formData.bankName || !formData.accountNumber || !formData.routingNumber || 
          !formData.paymentTerms || !formData.businessLicenseFile || !formData.insuranceCertificate) {
        throw new Error('Please fill in all required fields and upload required documents.');
      }

      const result = await VendorApplicationService.submitApplication(formData, files);

      if (result.success) {
        setSubmitStatus('success');
        // Reset form after successful submission with default data for testing
        setFormData(getDefaultFormData());
        setCurrentStep(1);
        
        // Reset all file input elements to clear old file references
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => {
          input.value = '';
          // Force input to lose focus and reset
          input.blur();
        });
        
        // Clear any cached file data
        setFormData(prev => ({
          ...prev,
          businessLicenseFile: null,
          insuranceCertificate: null,
          taxForms: null,
          portfolioImages: [],
          additionalDocuments: []
        }));
        
        // Force re-render of file inputs by updating the reset key
        setFormResetKey(prev => prev + 1);
      } else {
        setSubmitStatus('error');
        setSubmitError(result.message || 'Submission failed');
        console.error('Submission failed:', result.message);
      }
    } catch (error) {
      setSubmitStatus('error');
      setSubmitError(error.message || 'An unexpected error occurred');
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepIcons = [
    { icon: Building2, title: 'Business Info', description: 'Company details' },
    { icon: User, title: 'Contact Details', description: 'Your information' },
    { icon: Briefcase, title: 'Services', description: 'What you offer' },
    { icon: CreditCard, title: 'Financial', description: 'Payment details' },
    { icon: FileCheck, title: 'Documents', description: 'Final verification' }
  ];

  const renderProgressIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        {stepIcons.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep || (stepNumber === currentStep && isStepValid(stepNumber));
          const isClickable = stepNumber <= currentStep || stepNumber === currentStep + 1;
          const IconComponent = step.icon;

          return (
            <React.Fragment key={stepNumber}>
              <motion.div
                className={`flex flex-col items-center cursor-pointer group ${
                  isClickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                }`}
                onClick={() => isClickable && goToStep(stepNumber)}
                whileHover={isClickable ? { scale: 1.05 } : {}}
                whileTap={isClickable ? { scale: 0.95 } : {}}
              >
                <div className={`relative w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-primary text-white shadow-lg' 
                    : isActive 
                      ? 'bg-primary/20 text-primary border-2 border-primary' 
                      : 'bg-gray-200 text-gray-500'
                }`}>
                  {isCompleted && stepNumber < currentStep ? (
                    <CheckCircle size={20} />
                  ) : (
                    <IconComponent size={20} />
                  )}
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-primary"
                      initial={{ scale: 1, opacity: 1 }}
                      animate={{ scale: 1.2, opacity: 0 }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  )}
                </div>
                <div className="text-center">
                  <p className={`text-sm font-semibold ${
                    isActive ? 'text-primary' : isCompleted ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </p>
                  <p className="text-xs text-gray-500 hidden md:block">
                    {step.description}
                  </p>
                </div>
              </motion.div>
              
              {index < stepIcons.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 transition-all duration-300 ${
                  stepNumber < currentStep ? 'bg-primary' : 'bg-gray-200'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <motion.div
          className="bg-gradient-to-r from-primary to-primary-dark h-2 rounded-full"
          initial={{ width: '20%' }}
          animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </div>
      
      <div className="text-center mt-2">
        <span className="text-sm text-gray-600">
          Step {currentStep} of {totalSteps}
        </span>
      </div>
    </div>
  );

  const renderStep1 = () => (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Business Information</h2>
        <p className="text-gray-600">Tell us about your business</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Company Name *
          </label>
          <input
            type="text"
            value={formData.companyName}
            onChange={(e) => handleInputChange('companyName', e.target.value)}
            placeholder="Enter your company name"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Business Type *
          </label>
          <select
            value={formData.businessType}
            onChange={(e) => handleInputChange('businessType', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
          >
            <option value="">Select business type</option>
            {businessTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Tax ID Number *
          </label>
          <input
            type="text"
            value={formData.taxId}
            onChange={(e) => handleInputChange('taxId', e.target.value)}
            placeholder="Enter your tax ID"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Business License Number *
          </label>
          <input
            type="text"
            value={formData.businessLicense}
            onChange={(e) => handleInputChange('businessLicense', e.target.value)}
            placeholder="Enter license number"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Years in Business
          </label>
          <select
            value={formData.yearsInBusiness}
            onChange={(e) => handleInputChange('yearsInBusiness', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
          >
            <option value="">Select years</option>
            <option value="less-than-1">Less than 1 year</option>
            <option value="1-3">1-3 years</option>
            <option value="3-5">3-5 years</option>
            <option value="5-10">5-10 years</option>
            <option value="more-than-10">More than 10 years</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Company Description
        </label>
        <textarea
          rows="4"
          value={formData.companyDescription}
          onChange={(e) => handleInputChange('companyDescription', e.target.value)}
          placeholder="Tell us about your company, its mission, and what makes you unique..."
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
        />
      </div>
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Contact & Location</h2>
        <p className="text-gray-600">How can we reach you?</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Contact Person Name *
          </label>
          <input
            type="text"
            value={formData.contactPersonName}
            onChange={(e) => handleInputChange('contactPersonName', e.target.value)}
            placeholder="Enter full name"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Job Title
          </label>
          <input
            type="text"
            value={formData.jobTitle}
            onChange={(e) => handleInputChange('jobTitle', e.target.value)}
            placeholder="e.g., Owner, Manager, Director"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Primary Phone *
          </label>
          <input
            type="tel"
            value={formData.primaryPhone}
            onChange={(e) => handleInputChange('primaryPhone', e.target.value)}
            placeholder="Enter phone number"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Primary Email *
          </label>
          <input
            type="email"
            value={formData.primaryEmail}
            onChange={(e) => handleInputChange('primaryEmail', e.target.value)}
            placeholder="Enter email address"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Website
          </label>
          <input
            type="url"
            value={formData.website}
            onChange={(e) => handleInputChange('website', e.target.value)}
            placeholder="https://your-website.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Business Address *
        </label>
        <input
          type="text"
          value={formData.businessAddress}
          onChange={(e) => handleInputChange('businessAddress', e.target.value)}
          placeholder="Enter street address"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            City
          </label>
          <input
            type="text"
            value={formData.city}
            onChange={(e) => handleInputChange('city', e.target.value)}
            placeholder="Enter city"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            State
          </label>
          <input
            type="text"
            value={formData.state}
            onChange={(e) => handleInputChange('state', e.target.value)}
            placeholder="Enter state"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            ZIP Code
          </label>
          <input
            type="text"
            value={formData.zipCode}
            onChange={(e) => handleInputChange('zipCode', e.target.value)}
            placeholder="Enter ZIP code"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      key="step3"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Services & Expertise</h2>
        <p className="text-gray-600">What services do you provide?</p>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Services Offered * <span className="text-gray-500 font-normal">(Select all that apply)</span>
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-48 overflow-y-auto border border-gray-200 rounded-xl p-4">
          {services.map((service) => (
            <motion.label
              key={service}
              className={`flex items-center space-x-2 cursor-pointer p-2 rounded-lg transition-all duration-200 ${
                formData.servicesOffered.includes(service)
                  ? 'bg-primary/10 border border-primary/20'
                  : 'hover:bg-gray-50'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <input
                type="checkbox"
                checked={formData.servicesOffered.includes(service)}
                onChange={() => handleArrayInputChange('servicesOffered', service)}
                className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">{service}</span>
            </motion.label>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Selected: {formData.servicesOffered.length} services
        </p>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Service Areas * <span className="text-gray-500 font-normal">(Enter cities/regions you serve)</span>
        </label>
        <input
          type="text"
          value={formData.serviceAreas.join(', ')}
          onChange={(e) => handleInputChange('serviceAreas', e.target.value.split(', ').filter(area => area.trim()))}
          placeholder="e.g., New York City, Brooklyn, Manhattan"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        />
        <p className="text-xs text-gray-500 mt-1">
          Separate multiple areas with commas
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Weekday Hours
          </label>
          <div className="flex space-x-2">
            <input
              type="time"
              value={formData.workingHours.weekdays.start}
              onChange={(e) => handleNestedInputChange('workingHours', 'weekdays', {
                ...formData.workingHours.weekdays,
                start: e.target.value
              })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <span className="flex items-center text-gray-500">to</span>
            <input
              type="time"
              value={formData.workingHours.weekdays.end}
              onChange={(e) => handleNestedInputChange('workingHours', 'weekdays', {
                ...formData.workingHours.weekdays,
                end: e.target.value
              })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Weekend Hours
          </label>
          <div className="flex space-x-2">
            <input
              type="time"
              value={formData.workingHours.weekends.start}
              onChange={(e) => handleNestedInputChange('workingHours', 'weekends', {
                ...formData.workingHours.weekends,
                start: e.target.value
              })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <span className="flex items-center text-gray-500">to</span>
            <input
              type="time"
              value={formData.workingHours.weekends.end}
              onChange={(e) => handleNestedInputChange('workingHours', 'weekends', {
                ...formData.workingHours.weekends,
                end: e.target.value
              })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.emergencyServices}
            onChange={(e) => handleInputChange('emergencyServices', e.target.checked)}
            className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
          />
          <span className="text-sm text-gray-700">
            I provide 24/7 emergency services
          </span>
        </label>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Certifications & Specializations
        </label>
        <textarea
          rows="3"
          value={formData.certifications.join(', ')}
          onChange={(e) => handleInputChange('certifications', e.target.value.split(', ').filter(cert => cert.trim()))}
          placeholder="e.g., Licensed Electrician, HVAC Certified, EPA Certified, etc."
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
        />
        <p className="text-xs text-gray-500 mt-1">
          List your professional certifications, licenses, and specializations (separate with commas)
        </p>
      </div>
    </motion.div>
  );

  const renderStep4 = () => (
    <motion.div
      key="step4"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Financial Information</h2>
        <p className="text-gray-600">Payment and banking details</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <div className="flex items-start space-x-3">
          <Shield className="text-blue-600 mt-1" size={20} />
          <div>
            <h3 className="font-semibold text-blue-900">Secure Information</h3>
            <p className="text-sm text-blue-700">
              Your financial information is encrypted and secure. We use this only for payment processing.
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Bank Name *
          </label>
          <input
            type="text"
            value={formData.bankName}
            onChange={(e) => handleInputChange('bankName', e.target.value)}
            placeholder="Enter your bank name"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Payment Terms *
          </label>
          <select
            value={formData.paymentTerms}
            onChange={(e) => handleInputChange('paymentTerms', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
          >
            <option value="">Select payment terms</option>
            {paymentTermsOptions.map((term) => (
              <option key={term} value={term}>{term}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Account Number *
          </label>
          <input
            type="text"
            value={formData.accountNumber}
            onChange={(e) => handleInputChange('accountNumber', e.target.value)}
            placeholder="Enter account number"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Routing Number *
          </label>
          <input
            type="text"
            value={formData.routingNumber}
            onChange={(e) => handleInputChange('routingNumber', e.target.value)}
            placeholder="Enter routing number"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Insurance Provider
          </label>
          <input
            type="text"
            value={formData.insuranceProvider}
            onChange={(e) => handleInputChange('insuranceProvider', e.target.value)}
            placeholder="Enter insurance company name"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Insurance Coverage Amount
          </label>
          <input
            type="text"
            value={formData.insuranceAmount}
            onChange={(e) => handleInputChange('insuranceAmount', e.target.value)}
            placeholder="e.g., $1,000,000"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>
    </motion.div>
  );

  const renderStep5 = () => (
    <motion.div
      key="step5"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Documents & References</h2>
        <p className="text-gray-600">Upload required documents and provide references</p>
      </div>

      {/* Document Uploads */}
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Business License * <span className="text-red-500">Required</span>
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary transition-colors duration-200">
            <Upload className="mx-auto text-gray-400 mb-2" size={24} />
            <p className="text-sm text-gray-600 mb-2">
              Click to upload or drag and drop (PDF, JPG, PNG, WebP, DOC, DOCX)
            </p>
            <p className="text-xs text-gray-500 mb-3">Maximum file size: 25MB</p>
            {isUploading && (
              <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                  <span className="text-sm text-blue-700">Processing file...</span>
                </div>
              </div>
            )}
            <input
              key={`business-license-${formResetKey}`}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
              disabled={isUploading}
              onChange={(e) => {
                e.preventDefault();
                if (e.target.files && e.target.files.length > 0) {
                  handleFileUpload('businessLicenseFile', e.target.files);
                }
                // Reset the input to allow selecting the same file again
                e.target.value = '';
              }}
              className="hidden"
              id="business-license"
            />
            <label
              htmlFor="business-license"
              className={`inline-block px-4 py-2 rounded-lg transition-colors duration-200 ${
                isUploading 
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                  : 'bg-primary text-white hover:bg-primary-dark cursor-pointer'
              }`}
            >
              {isUploading ? 'Processing...' : 'Choose File'}
            </label>
            {formData.businessLicenseFile && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CheckCircle className="text-green-600 mr-2" size={16} />
                    <span className="text-sm text-green-800 font-medium">
                      {formData.businessLicenseFile.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile('businessLicenseFile')}
                    className="text-red-600 hover:text-red-800"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Size: {(formData.businessLicenseFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            )}
          </div>
          
          {/* Business License Expiry Date */}
          {formData.businessLicenseFile && (
            <div className="mt-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Business License Expiry Date
              </label>
              <input
                type="date"
                value={formData.businessLicenseExpiry}
                onChange={(e) => handleInputChange('businessLicenseExpiry', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Insurance Certificate * <span className="text-red-500">Required</span>
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary transition-colors duration-200">
            <Upload className="mx-auto text-gray-400 mb-2" size={24} />
            <p className="text-sm text-gray-600 mb-2">
              Upload proof of insurance (PDF, JPG, PNG, WebP, DOC, DOCX)
            </p>
            <p className="text-xs text-gray-500 mb-3">Maximum file size: 25MB</p>
            <input
              key={`insurance-certificate-${formResetKey}`}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
              disabled={isUploading}
              onChange={(e) => {
                e.preventDefault();
                if (e.target.files && e.target.files.length > 0) {
                  handleFileUpload('insuranceCertificate', e.target.files);
                }
                e.target.value = '';
              }}
              className="hidden"
              id="insurance-cert"
            />
            <label
              htmlFor="insurance-cert"
              className={`inline-block px-4 py-2 rounded-lg transition-colors duration-200 ${
                isUploading 
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                  : 'bg-primary text-white hover:bg-primary-dark cursor-pointer'
              }`}
            >
              {isUploading ? 'Processing...' : 'Choose File'}
            </label>
            {formData.insuranceCertificate && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CheckCircle className="text-green-600 mr-2" size={16} />
                    <span className="text-sm text-green-800 font-medium">
                      {formData.insuranceCertificate.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile('insuranceCertificate')}
                    className="text-red-600 hover:text-red-800"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Size: {(formData.insuranceCertificate.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            )}
          </div>
          
          {/* Insurance Expiry Date */}
          {formData.insuranceCertificate && (
            <div className="mt-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Insurance Expiry Date
              </label>
              <input
                type="date"
                value={formData.insuranceExpiryDate}
                onChange={(e) => handleInputChange('insuranceExpiryDate', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Tax Forms (W-9, etc.)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary transition-colors duration-200">
            <Upload className="mx-auto text-gray-400 mb-2" size={24} />
            <p className="text-sm text-gray-600 mb-2">
              Upload relevant tax documents
            </p>
            <input
              key={`tax-forms-${formResetKey}`}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                e.preventDefault();
                if (e.target.files && e.target.files.length > 0) {
                  handleFileUpload('taxForms', e.target.files);
                }
                e.target.value = '';
              }}
              className="hidden"
              id="tax-forms"
            />
            <label
              htmlFor="tax-forms"
              className="inline-block px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary-dark transition-colors duration-200"
            >
              Choose File
            </label>
            {formData.taxForms && (
              <p className="text-sm text-green-600 mt-2">
                ✓ {formData.taxForms.name}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Portfolio Images <span className="text-gray-500 font-normal">(Optional - showcase your work)</span>
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary transition-colors duration-200">
            <Camera className="mx-auto text-gray-400 mb-2" size={24} />
            <p className="text-sm text-gray-600 mb-2">
              Upload images of your previous work (JPG, PNG, WebP)
            </p>
            <p className="text-xs text-gray-500 mb-3">Maximum 15 images, 25MB each</p>
            <input
              key={`portfolio-images-${formResetKey}`}
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              multiple
              onChange={(e) => {
                e.preventDefault();
                if (e.target.files && e.target.files.length > 0) {
                  handleFileUpload('portfolioImages', e.target.files);
                }
                e.target.value = '';
              }}
              className="hidden"
              id="portfolio-images"
            />
            <label
              htmlFor="portfolio-images"
              className="inline-block px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary-dark transition-colors duration-200"
            >
              Choose Files
            </label>
            {formData.portfolioImages.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-sm text-green-600 font-medium">
                  ✓ {formData.portfolioImages.length} images uploaded
                </p>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {formData.portfolioImages.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded">
                      <div className="flex items-center">
                        <CheckCircle className="text-green-600 mr-2" size={14} />
                        <span className="text-xs text-green-800">{file.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile('portfolioImages', index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Additional Documents <span className="text-gray-500 font-normal">(Optional - certifications, W-9, etc.)</span>
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary transition-colors duration-200">
            <FileText className="mx-auto text-gray-400 mb-2" size={24} />
            <p className="text-sm text-gray-600 mb-2">
              Upload additional supporting documents (PDF, JPG, PNG, WebP, DOC, DOCX)
            </p>
            <p className="text-xs text-gray-500 mb-3">Maximum 5 files, 25MB each</p>
            <input
              key={`additional-documents-${formResetKey}`}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
              multiple
              onChange={(e) => {
                e.preventDefault();
                if (e.target.files && e.target.files.length > 0) {
                  handleFileUpload('additionalDocuments', e.target.files);
                }
                e.target.value = '';
              }}
              className="hidden"
              id="additional-documents"
            />
            <label
              htmlFor="additional-documents"
              className="inline-block px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-primary-dark transition-colors duration-200"
            >
              Choose Files
            </label>
            {formData.additionalDocuments.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-sm text-green-600 font-medium">
                  ✓ {formData.additionalDocuments.length} documents uploaded
                </p>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {formData.additionalDocuments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-green-50 border border-green-200 rounded">
                      <div className="flex items-center">
                        <CheckCircle className="text-green-600 mr-2" size={14} />
                        <span className="text-xs text-green-800">{file.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile('additionalDocuments', index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* References */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Professional References</h3>
        <p className="text-sm text-gray-600">
          Provide at least 2 professional references who can vouch for your work quality
        </p>
        
        {formData.references.map((reference, index) => (
          <div key={index} className="bg-gray-50 rounded-xl p-4 space-y-4">
            <h4 className="font-semibold text-gray-700">Reference {index + 1}</h4>
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                value={reference.name}
                onChange={(e) => handleReferenceChange(index, 'name', e.target.value)}
                placeholder="Contact name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <input
                type="text"
                value={reference.company}
                onChange={(e) => handleReferenceChange(index, 'company', e.target.value)}
                placeholder="Company name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <input
                type="tel"
                value={reference.phone}
                onChange={(e) => handleReferenceChange(index, 'phone', e.target.value)}
                placeholder="Phone number"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <input
                type="email"
                value={reference.email}
                onChange={(e) => handleReferenceChange(index, 'email', e.target.value)}
                placeholder="Email address"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderStep5();
      default: return renderStep1();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-primary/20 shadow-sm mb-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <Sparkles size={16} className="text-primary" />
            <span className="text-sm font-medium text-gray-700">
              Join Our Network
            </span>
          </motion.div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Become a <span className="text-primary">FixMate</span> Vendor
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Join thousands of professionals providing quality home services. 
            Complete our simple registration process and start growing your business with us.
          </p>
        </motion.div>

        {/* Main Form Card */}
        <motion.div
          className="bg-white rounded-3xl shadow-2xl overflow-hidden"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <div className="p-8 md:p-12">
            {renderProgressIndicator()}

            <AnimatePresence mode="wait">
              {renderCurrentStep()}
            </AnimatePresence>

            {/* Status Messages */}
            {submitStatus === 'success' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6"
              >
                <div className="flex items-center space-x-3">
                  <CheckCircle className="text-green-600" size={24} />
                  <div>
                    <h3 className="font-semibold text-green-900">Application Submitted Successfully!</h3>
                    <p className="text-green-700 mt-1">
                      Thank you for your interest in joining FixMate. We'll review your application and get back to you within 2-3 business days.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {submitStatus === 'error' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">!</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-red-900">Submission Failed</h3>
                    <p className="text-red-700 mt-1">
                      {submitError || 'There was an error submitting your application. Please try again or contact support if the problem persists.'}
                    </p>
                    {submitError && submitError.includes('already exists') && (
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-blue-800 text-sm mb-3">
                          <strong>💡 Tip:</strong> If you need to update your existing application, please contact our support team or try using a different email address.
                        </p>
                        <button
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              primaryEmail: generateUniqueEmail()
                            }));
                            setSubmitStatus(null);
                            setSubmitError(null);
                          }}
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                        >
                          Try Different Email
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Navigation Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4 mt-8 pt-8 border-t border-gray-200"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              {currentStep > 1 && (
                <motion.button
                  onClick={prevStep}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl transition-all duration-300"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ArrowLeft size={20} />
                  Previous
                </motion.button>
              )}

              <div className="flex-1" />

              {currentStep < totalSteps ? (
                <motion.button
                  onClick={nextStep}
                  disabled={!isStepValid(currentStep)}
                  className={`flex items-center justify-center gap-2 px-8 py-3 font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl ${
                    isStepValid(currentStep)
                      ? 'bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                  whileHover={isStepValid(currentStep) ? { scale: 1.02 } : {}}
                  whileTap={isStepValid(currentStep) ? { scale: 0.98 } : {}}
                >
                  Next Step
                  <ArrowRight size={20} />
                </motion.button>
              ) : (
                <motion.button
                  onClick={handleSubmit}
                  disabled={!isStepValid(currentStep) || isSubmitting}
                  className={`flex items-center justify-center gap-2 px-8 py-3 font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl ${
                    isStepValid(currentStep) && !isSubmitting
                      ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                  whileHover={isStepValid(currentStep) && !isSubmitting ? { scale: 1.02 } : {}}
                  whileTap={isStepValid(currentStep) && !isSubmitting ? { scale: 0.98 } : {}}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={20} />
                      Submit Application
                    </>
                  )}
                </motion.button>
              )}
            </motion.div>
          </div>
        </motion.div>

        {/* Help Section */}
        <motion.div
          className="text-center mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          <p className="text-gray-600">
            Need help with your application?{' '}
            <a href="#contact" className="text-primary hover:text-primary-dark font-semibold underline">
              Contact our support team
            </a>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default VendorRegistrationPage;

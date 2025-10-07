import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  MapPin, 
  Star, 
  ArrowRight, 
  Sparkles, 
  Wrench, 
  Package, 
  Zap, 
  Hammer, 
  Droplets,
  CheckCircle,
  Shield
} from 'lucide-react';

const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [currentServiceIndex, setCurrentServiceIndex] = useState(0);
  const [activeBookingType, setActiveBookingType] = useState('quick');
  const [selectedService, setSelectedService] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    contractDuration: '',
    frequency: ''
  });

  const heroServices = useMemo(() => [
    'Home Cleaning',
    'Plumbing Repairs',
    'AC Maintenance',
    'Electrical Work',
    'Painting Services',
    'Appliance Repair'
  ], []);

  const popularServices = [
    'House Cleaning',
    'Plumber',
    'Electrician',
    'AC Repair',
    'Painter',
    'Carpenter'
  ];

  const bookingServices = [
    'House Cleaning',
    'Plumbing Services',
    'Electrical Repairs',
    'AC Maintenance',
    'Painting Services',
    'Appliance Repair',
    'Carpentry Work',
    'Garden Maintenance'
  ];

  const featuredStats = [
    { number: '50K+', label: 'Happy Customers' },
    { number: '2K+', label: 'Verified Experts' },
    { number: '24/7', label: 'Support Available' },
    { number: '98%', label: 'Satisfaction Rate' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentServiceIndex((prev) => (prev + 1) % heroServices.length);
    }, 3000); // 3 seconds for snappy timing
    return () => clearInterval(interval);
  }, [heroServices]);

  const handleSearch = (e) => {
    e.preventDefault();
    // TODO: Implement search functionality
    if (searchQuery.trim() || location.trim()) {
      // Search logic will be implemented here
    }
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      // Validate first step
      const isQuickBookingValid = activeBookingType === 'quick' && selectedService && selectedDate && selectedTime;
      const isContractBookingValid = activeBookingType === 'contract' && selectedService && selectedDate && formData.contractDuration;
      
      if (isQuickBookingValid || isContractBookingValid) {
        setCurrentStep(2);
      }
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(1);
    }
  };

  const handleBookingTypeChange = (type) => {
    setActiveBookingType(type);
    setCurrentStep(1); // Reset to first step when switching booking types
  };

  const handleFormDataChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <section id="home" className="relative min-h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50">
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
          className="absolute bottom-20 right-10 w-96 h-96 bg-secondary-color/10 rounded-full blur-3xl"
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

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-start min-h-screen pt-24 pb-16">
          {/* Left Content */}
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Badge */}
            <motion.div
              className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-primary/20 shadow-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <Sparkles size={16} className="text-primary" />
              <span className="text-sm font-medium text-gray-700">
                #1 Home Service Platform
              </span>
            </motion.div>

            {/* Main Heading */}
            <div className="space-y-4">
              <motion.h1
                className="heading-xl text-gray-900"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
              >
                Home Experts at{' '}
                <span className="text-primary">Your Door</span>
              </motion.h1>
              
              <motion.div
                className="flex items-center gap-2 text-2xl md:text-3xl font-semibold text-gray-700"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                <span>Need</span>
                <div className="relative inline-block h-12 min-w-[280px] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`service-${currentServiceIndex}`}
                      className="absolute top-0 left-0 flex items-center text-primary font-bold whitespace-nowrap h-full"
                      initial={{ y: 48, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -48, opacity: 0 }}
                      transition={{ 
                        duration: 0.6,
                        ease: [0.25, 0.46, 0.45, 0.94],
                        type: "tween"
                      }}
                    >
                      {heroServices[currentServiceIndex]}?
                    </motion.span>
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>

            {/* Description */}
            <motion.p
              className="text-lg text-gray-600 leading-relaxed max-w-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              Expert home services, delivered to your doorstep - get reliable handyman
              solutions with ease. Fast, professional, and tailored to your needs.
            </motion.p>

            {/* Search Form */}
            <motion.form
              onSubmit={handleSearch}
              className="bg-white rounded-2xl shadow-xl p-2 max-w-2xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <div className="flex flex-col md:flex-row gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="What services are you looking for?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 text-gray-700 bg-gray-50 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all duration-200"
                  />
                </div>
                <div className="flex-1 relative">
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Enter your location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 text-gray-700 bg-gray-50 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all duration-200"
                  />
                </div>
                <motion.button
                  type="submit"
                  className="btn btn-primary px-8 py-4 rounded-xl"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Search size={20} />
                  <span className="hidden md:inline">Search</span>
                </motion.button>
              </div>
            </motion.form>

            {/* Popular Services */}
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <p className="text-sm text-gray-700 font-semibold">Popular services:</p>
              <div className="flex flex-wrap gap-2">
                {popularServices.map((service, index) => (
                  <motion.button
                    key={service}
                    className="px-4 py-2 bg-white/90 backdrop-blur-sm hover:bg-white border border-gray-300 hover:border-primary rounded-full text-sm font-semibold text-gray-800 hover:text-primary hover:shadow-md transition-all duration-200"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.9 + index * 0.1, duration: 0.4 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {service}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
            >
              {featuredStats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 + index * 0.1, duration: 0.4 }}
                >
                  <div className="text-2xl md:text-3xl font-bold text-primary mb-1">
                    {stat.number}
                  </div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Content - Hero Illustration */}
          <motion.div
            className="relative flex flex-col h-full"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          >
            {/* Main Hero Card */}
            <div className="bg-white rounded-3xl shadow-2xl p-8 relative overflow-hidden flex-1">
              {/* Gradient Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary-color/5" />
              
              <div className="relative z-10 space-y-6">
                {/* Booking Interface Header */}
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Book your <span className="text-primary">Service</span>
                  </h3>
                </div>

                {/* Booking Type Selector */}
                <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
                  <button
                    onClick={() => handleBookingTypeChange('quick')}
                    className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${
                      activeBookingType === 'quick'
                        ? 'bg-white text-primary shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Quick Booking
                  </button>
                  <button
                    onClick={() => handleBookingTypeChange('contract')}
                    className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${
                      activeBookingType === 'contract'
                        ? 'bg-white text-primary shadow-md'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Contract Booking
                  </button>
                </div>

                {/* Step Progress Indicator */}
                <div className="flex items-center justify-center mb-6">
                  <div className="flex items-center space-x-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      currentStep >= 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      1
                    </div>
                    <div className={`w-12 h-0.5 ${currentStep >= 2 ? 'bg-primary' : 'bg-gray-200'}`}></div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      currentStep >= 2 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      2
                    </div>
                  </div>
                </div>

                {/* Booking Form */}
                <motion.div
                  key={`${activeBookingType}-${currentStep}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {currentStep === 1 && (
                    <>
                      {/* Step 1: Service and Date/Time Selection */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          {activeBookingType === 'quick' ? 'Service' : 'Service Type'}
                        </label>
                        <select
                          value={selectedService}
                          onChange={(e) => setSelectedService(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
                        >
                          <option value="">Select a service</option>
                          {bookingServices.map((service) => (
                            <option key={service} value={service}>
                              {service}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Date and Time Selection */}
                      {activeBookingType === 'quick' ? (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
                            <input
                              type="date"
                              value={selectedDate}
                              onChange={(e) => setSelectedDate(e.target.value)}
                              min={new Date().toISOString().split('T')[0]}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Time</label>
                            <select 
                              value={selectedTime}
                              onChange={(e) => setSelectedTime(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
                            >
                              <option value="">Select time</option>
                              <option value="09:00">09:00 AM</option>
                              <option value="10:00">10:00 AM</option>
                              <option value="11:00">11:00 AM</option>
                              <option value="12:00">12:00 PM</option>
                              <option value="13:00">01:00 PM</option>
                              <option value="14:00">02:00 PM</option>
                              <option value="15:00">03:00 PM</option>
                              <option value="16:00">04:00 PM</option>
                              <option value="17:00">05:00 PM</option>
                            </select>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
                          <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        </div>
                      )}

                      {/* Contract Booking Additional Fields for Step 1 */}
                      {activeBookingType === 'contract' && (
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Contract Duration</label>
                          <select 
                            value={formData.contractDuration}
                            onChange={(e) => handleFormDataChange('contractDuration', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
                          >
                            <option value="">Select duration</option>
                            <option value="1-month">1 Month</option>
                            <option value="3-months">3 Months</option>
                            <option value="6-months">6 Months</option>
                            <option value="1-year">1 Year</option>
                          </select>
                        </div>
                      )}

                      {/* Service Showcase Icons */}
                      <div className="bg-gray-50 rounded-xl p-4">
                        <div className="grid grid-cols-4 gap-3">
                          {[
                            { name: 'Electrical', icon: Zap, color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
                            { name: 'Plumbing', icon: Droplets, color: 'text-blue-600', bgColor: 'bg-blue-50' },
                            { name: 'Carpentry', icon: Hammer, color: 'text-orange-600', bgColor: 'bg-orange-50' },
                            { name: 'Repairs', icon: Wrench, color: 'text-gray-600', bgColor: 'bg-gray-50' }
                          ].map((service, index) => {
                            const IconComponent = service.icon;
                            return (
                              <motion.div
                                key={service.name}
                                className={`${service.bgColor} rounded-lg p-3 text-center cursor-pointer hover:shadow-md transition-shadow duration-200`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1, duration: 0.3 }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  // Find matching service in bookingServices array
                                  const matchingService = bookingServices.find(s => 
                                    s.toLowerCase().includes(service.name.toLowerCase()) ||
                                    (service.name === 'Electrical' && s.includes('Electrical')) ||
                                    (service.name === 'Plumbing' && s.includes('Plumbing')) ||
                                    (service.name === 'Carpentry' && s.includes('Carpentry')) ||
                                    (service.name === 'Repairs' && s.includes('Repair'))
                                  );
                                  if (matchingService) {
                                    setSelectedService(matchingService);
                                  }
                                }}
                              >
                                <div className="flex items-center justify-center mb-1">
                                  <IconComponent className={service.color} size={20} />
                                </div>
                                <p className="text-xs font-medium text-gray-700">{service.name}</p>
                              </motion.div>
                            );
                          })}
                    </div>
                        <p className="text-xs text-gray-500 text-center mt-2">Click on a service to select it quickly</p>
                      </div>

                      {/* Next Button */}
                      <motion.button
                        onClick={handleNextStep}
                        disabled={
                          !selectedService || !selectedDate || 
                          (activeBookingType === 'quick' && !selectedTime) ||
                          (activeBookingType === 'contract' && !formData.contractDuration)
                        }
                        className={`w-full font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl ${
                          selectedService && selectedDate && 
                          (activeBookingType === 'quick' ? selectedTime : formData.contractDuration)
                            ? 'bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        whileHover={
                          selectedService && selectedDate && 
                          (activeBookingType === 'quick' ? selectedTime : formData.contractDuration)
                            ? { scale: 1.02, y: -2 } : {}
                        }
                        whileTap={
                          selectedService && selectedDate && 
                          (activeBookingType === 'quick' ? selectedTime : formData.contractDuration)
                            ? { scale: 0.98 } : {}
                        }
                      >
                        Continue
                      </motion.button>
                    </>
                  )}

                  {currentStep === 2 && (
                    <>
                      {/* Step 2: Personal Information */}
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
                          <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleFormDataChange('name', e.target.value)}
                            placeholder="Enter your full name"
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                    </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                          <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => handleFormDataChange('phone', e.target.value)}
                            placeholder="Enter your phone number"
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                  </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Address</label>
                          <textarea
                            rows="2"
                            value={formData.address}
                            onChange={(e) => handleFormDataChange('address', e.target.value)}
                            placeholder="Enter your complete address"
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                          />
                  </div>
                      </div>

                      {/* Form Navigation */}
                      <div className="flex gap-4">
                        <motion.button
                          onClick={handlePrevStep}
                          className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-4 px-6 rounded-xl transition-all duration-300"
                          whileHover={{ scale: 1.02, y: -2 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          Back
                        </motion.button>
                        <motion.button
                          disabled={!formData.name || !formData.phone || !formData.address}
                          className={`flex-1 font-bold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl ${
                            formData.name && formData.phone && formData.address
                              ? 'bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                          whileHover={formData.name && formData.phone && formData.address ? { scale: 1.02, y: -2 } : {}}
                          whileTap={formData.name && formData.phone && formData.address ? { scale: 0.98 } : {}}
                        >
                          {activeBookingType === 'quick' ? 'Book Now' : 'Get Quote'}
                        </motion.button>
                      </div>
                    </>
                  )}

                  {/* Calculator Link for Contract Booking */}
                  {activeBookingType === 'contract' && currentStep === 1 && (
                    <div className="text-center">
                      <motion.button
                        className="text-sm text-primary hover:text-primary-dark underline hover:no-underline transition-all duration-200"
                        onClick={() => {
                          const calculatorSection = document.getElementById('custom-estimate');
                          if (calculatorSection) {
                            calculatorSection.scrollIntoView({ behavior: 'smooth' });
                          }
                        }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Use our service calculator for detailed estimate →
                      </motion.button>
                    </div>
                  )}
                </motion.div>

              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

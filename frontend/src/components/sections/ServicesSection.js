import React, { useState, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { 
  Wrench, 
  Droplet, 
  Zap, 
  Wind, 
  Paintbrush, 
  Hammer, 
  Leaf, 
  Settings,
  ArrowRight,
  Star,
  Clock,
  Shield,
  CheckCircle,
  X,
  Calendar
} from 'lucide-react';

const ServicesSection = () => {
  const [selectedService, setSelectedService] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    address: '',
    serviceName: '',
    preferredDate: '',
    additionalNotes: ''
  });
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.customerName.trim() && formData.phoneNumber.trim() && formData.address.trim() && formData.serviceName.trim() && formData.preferredDate) {
      setIsSubmitted(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setIsSubmitted(false);
        setFormData({ customerName: '', phoneNumber: '', address: '', serviceName: '', preferredDate: '', additionalNotes: '' });
      }, 3000);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsSubmitted(false);
    setFormData({ customerName: '', phoneNumber: '', address: '', serviceName: '', preferredDate: '', additionalNotes: '' });
  };

  const services = [
    {
      id: 1,
      name: 'Shelving Solutions',
      icon: Hammer,
      color: 'from-purple-600 to-purple-800',
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
      description: 'Transform your home with custom shelving solutions tailored for your needs.',
      features: ['Custom Design', 'Professional Installation', 'Quality Materials'],
      rating: 4.9,
      jobs: '2.5K+ jobs',
      price: 'Starting from $99'
    },
    {
      id: 2,
      name: 'Thermostat Installation',
      icon: Settings,
      color: 'from-blue-600 to-blue-800',
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      description: 'Stay smart & save energy with expert smart thermostat installation!',
      features: ['Smart Integration', 'Energy Efficient', 'Remote Control'],
      rating: 4.8,
      jobs: '1.8K+ jobs',
      price: 'Starting from $149'
    },
    {
      id: 3,
      name: 'Leak Detection',
      icon: Droplet,
      color: 'from-indigo-600 to-indigo-800',
      bgColor: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      description: 'Promptly address and fix leaks with expert leak detection and repair services!',
      features: ['Advanced Detection', 'Quick Response', '24/7 Emergency'],
      rating: 4.9,
      jobs: '3.2K+ jobs',
      price: 'Starting from $79'
    },
    {
      id: 4,
      name: 'Lighting Retrofit',
      icon: Zap,
      color: 'from-green-600 to-green-800',
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600',
      description: 'Upgrade to energy efficiency with our LED lighting retrofit services!',
      features: ['LED Conversion', 'Energy Savings', 'Modern Design'],
      rating: 4.7,
      jobs: '2.1K+ jobs',
      price: 'Starting from $129'
    },
    {
      id: 5,
      name: 'AC Maintenance',
      icon: Wind,
      color: 'from-cyan-600 to-cyan-800',
      bgColor: 'bg-cyan-100',
      iconColor: 'text-cyan-600',
      description: 'Keep your home cool with professional AC maintenance and repair services.',
      features: ['Regular Maintenance', 'Emergency Repairs', 'System Optimization'],
      rating: 4.9,
      jobs: '4.1K+ jobs',
      price: 'Starting from $89'
    },
    {
      id: 6,
      name: 'Painting Services',
      icon: Paintbrush,
      color: 'from-orange-600 to-orange-800',
      bgColor: 'bg-orange-100',
      iconColor: 'text-orange-600',
      description: 'Transform your space with professional interior and exterior painting.',
      features: ['Interior & Exterior', 'Premium Paints', 'Clean Finish'],
      rating: 4.8,
      jobs: '3.8K+ jobs',
      price: 'Starting from $199'
    },
    {
      id: 7,
      name: 'Plumbing Services',
      icon: Wrench,
      color: 'from-red-600 to-red-800',
      bgColor: 'bg-red-100',
      iconColor: 'text-red-600',
      description: 'Expert plumbing solutions for all your residential and commercial needs.',
      features: ['24/7 Emergency', 'Licensed Plumbers', 'Quality Parts'],
      rating: 4.9,
      jobs: '5.2K+ jobs',
      price: 'Starting from $69'
    },
    {
      id: 8,
      name: 'Garden Maintenance',
      icon: Leaf,
      color: 'from-emerald-600 to-emerald-800',
      bgColor: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      description: 'Keep your garden beautiful with professional landscaping and maintenance.',
      features: ['Landscape Design', 'Regular Maintenance', 'Seasonal Care'],
      rating: 4.7,
      jobs: '1.9K+ jobs',
      price: 'Starting from $119'
    }
  ];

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
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  return (
    <section ref={ref} className="py-20 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <Star className="text-primary" size={16} />
            <span className="text-primary font-semibold text-sm">Top-Rated Services</span>
          </motion.div>
          
          <h2 className="heading-lg text-gray-900 mb-4">
            Check out our top{' '}
            <span className="text-primary">services for you.</span>
          </h2>
          
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Discover top on-demand services: custom shelving, leak repair, LED retrofits, and smart thermostat installation.
          </p>

          <motion.button
            className="btn btn-primary inline-flex items-center gap-2 font-semibold shadow-lg hover:shadow-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Explore Now
            <ArrowRight size={18} />
          </motion.button>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <motion.div
                key={service.id}
                className={`group relative card cursor-pointer h-full ${
                  selectedService === index ? 'ring-2 ring-primary ring-opacity-50 shadow-xl' : ''
                }`}
                variants={itemVariants}
                whileHover={{ 
                  y: -8,
                  transition: { type: "spring", stiffness: 300, damping: 30 }
                }}
                onClick={() => setSelectedService(index)}
              >
                <div className="card-body h-full flex flex-col">
                {/* Service Icon */}
                <motion.div
                  className={`w-16 h-16 ${service.bgColor} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                  whileHover={{ rotate: 5 }}
                >
                  <IconComponent className={`${service.iconColor}`} size={32} />
                </motion.div>

                {/* Service Content */}
                <div className="flex flex-col h-full">
                  <div className="flex-grow space-y-4">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors duration-300">
                      {service.name}
                    </h3>
                    
                    <p className="text-gray-600 text-sm leading-relaxed h-10 overflow-hidden">
                      {service.description.length > 60 ? service.description.substring(0, 60) + '...' : service.description}
                    </p>

                    {/* Features */}
                    <div className="space-y-1 h-16">
                      {service.features.map((feature, featureIndex) => (
                        <motion.div
                          key={featureIndex}
                          className="flex items-center gap-2 text-sm text-gray-600"
                          initial={{ opacity: 0, x: -10 }}
                          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                          transition={{ delay: 0.6 + index * 0.1 + featureIndex * 0.05 }}
                        >
                          <CheckCircle size={14} className="text-primary flex-shrink-0" />
                          <span>{feature}</span>
                        </motion.div>
                      ))}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Star size={14} className="fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-semibold text-gray-900">{service.rating}</span>
                        </div>
                        <span className="text-xs text-gray-500">({service.jobs})</span>
                      </div>
                      <div className="text-sm font-semibold text-primary">
                        {service.price}
                      </div>
                    </div>
                  </div>

                  {/* CTA Button - Always at bottom */}
                  <motion.button
                    className="w-full btn btn-primary btn-sm mt-4 font-semibold shadow-md hover:shadow-lg text-white"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Book Now
                  </motion.button>
                </div>

                {/* Hover Gradient Overlay */}
                <div className={`absolute inset-0 bg-gradient-to-r ${service.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300 pointer-events-none`} />
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 1, duration: 0.8 }}
        >
          <div className="bg-gradient-to-r from-primary to-primary-dark rounded-2xl p-8 text-white">
            <div className="max-w-3xl mx-auto">
              <h3 className="text-2xl md:text-3xl font-bold mb-4">
                Can't find what you're looking for?
              </h3>
              <p className="text-lg mb-6 opacity-90">
                We have hundreds of verified professionals ready to help with any home service need.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  onClick={() => setIsModalOpen(true)}
                  className="btn bg-white text-primary hover:bg-gray-100 font-semibold shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Wrench size={18} />
                  Request Custom Service
                </motion.button>
                <motion.button
                  className="btn border-2 border-white text-white hover:bg-white hover:text-primary font-semibold shadow-lg hover:shadow-xl"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Clock size={18} />
                  24/7 Support
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          className="flex flex-wrap justify-center items-center gap-8 mt-16 pt-16 border-t border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          {[
            { icon: Shield, text: 'Insured & Bonded' },
            { icon: Star, text: '4.9/5 Rating' },
            { icon: Clock, text: '24/7 Support' },
            { icon: CheckCircle, text: 'Background Checked' }
          ].map((badge, index) => (
            <motion.div
              key={badge.text}
              className="flex items-center gap-2 text-gray-800"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              transition={{ delay: 1.3 + index * 0.1, duration: 0.4 }}
            >
              <badge.icon className="text-primary" size={20} />
              <span className="font-semibold">{badge.text}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Custom Service Request Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className="bg-white rounded-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {!isSubmitted ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Request Custom Service</h2>
                    <button
                      onClick={closeModal}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <X size={20} className="text-gray-500" />
                    </button>
                  </div>
                  
                  <div className="mb-6">
                    <p className="text-gray-600">
                      Can't find what you're looking for?
                    </p>
                    <p className="text-gray-600 mb-4">
                      We have hundreds of verified professionals ready to help with any home service need.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-2">
                        Customer Name *
                      </label>
                      <input
                        type="text"
                        id="customerName"
                        name="customerName"
                        value={formData.customerName}
                        onChange={handleInputChange}
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        id="phoneNumber"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        placeholder="Enter your phone number"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                        Address *
                      </label>
                      <textarea
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        rows="2"
                        placeholder="Enter your complete address"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="serviceName" className="block text-sm font-medium text-gray-700 mb-2">
                        Service/Services Needed *
                      </label>
                      <input
                        type="text"
                        id="serviceName"
                        name="serviceName"
                        value={formData.serviceName}
                        onChange={handleInputChange}
                        placeholder="e.g., Kitchen renovation, Garden landscaping, etc."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="preferredDate" className="block text-sm font-medium text-gray-700 mb-2">
                        When do you need it? *
                      </label>
                      <input
                        type="date"
                        id="preferredDate"
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="additionalNotes" className="block text-sm font-medium text-gray-700 mb-2">
                        Additional Details (Optional)
                      </label>
                      <textarea
                        id="additionalNotes"
                        name="additionalNotes"
                        value={formData.additionalNotes}
                        onChange={handleInputChange}
                        rows="3"
                        placeholder="Any specific requirements or details..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                      />
                    </div>

                    <motion.button
                      type="submit"
                      className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Calendar size={18} />
                      Submit Request
                    </motion.button>
                  </form>
                </>
              ) : (
                <motion.div
                  className="text-center py-8"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <motion.div
                    className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.3 }}
                  >
                    <CheckCircle size={32} className="text-green-600" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Request Received!</h3>
                  <p className="text-gray-600 mb-4">
                    We have received your request, an executive from our end will reach you soon!
                  </p>
                  <div className="text-sm text-gray-500">
                    This window will close automatically in a few seconds...
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default ServicesSection;

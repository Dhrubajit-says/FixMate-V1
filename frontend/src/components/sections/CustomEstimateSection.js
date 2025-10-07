import React, { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { 
  Calculator, 
  Users, 
  Clock, 
  DollarSign, 
  ArrowRight,
  Zap,
  CheckCircle,
  Star,
  Wrench,
  Droplet,
  Wind,
  Paintbrush,
  Hammer,
  Leaf,
  Settings,
  Sparkles
} from 'lucide-react';

const CustomEstimateSection = () => {
  const [selectedService, setSelectedService] = useState('');
  const [workerCount, setWorkerCount] = useState(1);
  const [duration, setDuration] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [costBreakdown, setCostBreakdown] = useState(null);
  
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const services = [
    { id: 'plumbing', name: 'Plumbing Services', icon: Wrench, baseRate: 75 },
    { id: 'cleaning', name: 'House Cleaning', icon: Sparkles, baseRate: 45 },
    { id: 'electrical', name: 'Electrical Work', icon: Zap, baseRate: 85 },
    { id: 'ac', name: 'AC Maintenance', icon: Wind, baseRate: 95 },
    { id: 'painting', name: 'Painting Services', icon: Paintbrush, baseRate: 55 },
    { id: 'carpentry', name: 'Carpentry Work', icon: Hammer, baseRate: 65 },
    { id: 'gardening', name: 'Garden Maintenance', icon: Leaf, baseRate: 40 },
    { id: 'appliance', name: 'Appliance Repair', icon: Settings, baseRate: 80 }
  ];

  const durations = [
    { id: '2-4', label: '2-4 hours', multiplier: 1 },
    { id: '4-8', label: '4-8 hours', multiplier: 1.8 },
    { id: '1-day', label: '1 day', multiplier: 3.5 },
    { id: '2-3-days', label: '2-3 days', multiplier: 6.8 },
    { id: '1-week', label: '1 week', multiplier: 15 },
    { id: '2-weeks', label: '2 weeks', multiplier: 28 },
    { id: '1-month', label: '1 month', multiplier: 55 }
  ];

  const calculateEstimate = () => {
    if (!selectedService || !duration) return;
    
    setIsCalculating(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const service = services.find(s => s.id === selectedService);
      const durationData = durations.find(d => d.id === duration);
      
      if (service && durationData) {
        const basePrice = service.baseRate * workerCount * durationData.multiplier;
        const variationFactor = (0.9 + Math.random() * 0.2);
        const finalPrice = Math.round(basePrice * variationFactor);
        
        // Generate detailed cost breakdown
        const laborCost = service.baseRate * workerCount * durationData.multiplier;
        const materialsCost = Math.round(laborCost * 0.15); // 15% of labor
        const equipmentCost = Math.round(laborCost * 0.08); // 8% of labor
        const serviceFee = Math.round(laborCost * 0.12); // 12% service fee
        const discount = Math.round((laborCost + materialsCost + equipmentCost + serviceFee) * (1 - variationFactor));
        
        const breakdown = {
          service: service.name,
          duration: durationData.label,
          workers: workerCount,
          details: [
            {
              item: 'Labor Cost',
              description: `${workerCount} worker${workerCount > 1 ? 's' : ''} × $${service.baseRate}/hr × ${durationData.multiplier} hrs`,
              amount: laborCost,
              type: 'base'
            },
            {
              item: 'Materials & Supplies',
              description: 'Quality materials and supplies for the job',
              amount: materialsCost,
              type: 'addition'
            },
            {
              item: 'Equipment & Tools',
              description: 'Professional tools and equipment usage',
              amount: equipmentCost,
              type: 'addition'
            },
            {
              item: 'Service Fee',
              description: 'Platform fee and customer support',
              amount: serviceFee,
              type: 'addition'
            }
          ],
          subtotal: laborCost + materialsCost + equipmentCost + serviceFee,
          discount: discount,
          total: finalPrice
        };
        
        if (discount > 0) {
          breakdown.details.push({
            item: 'First-time Customer Discount',
            description: 'Special discount for new customers',
            amount: -discount,
            type: 'discount'
          });
        }
        
        setEstimatedPrice(finalPrice);
        setCostBreakdown(breakdown);
      }
      setIsCalculating(false);
    }, 1500);
  };

  const resetForm = () => {
    setSelectedService('');
    setWorkerCount(1);
    setDuration('');
    setEstimatedPrice(null);
    setCostBreakdown(null);
    setShowBreakdown(false);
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
    <section id="custom-estimate" ref={ref} className="py-12 bg-gray-800 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl"
          animate={{
            x: [0, -30, 0],
            y: [0, 40, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-20 left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
          animate={{
            x: [0, 50, 0],
            y: [0, -30, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 w-64 h-64 bg-secondary/10 rounded-full blur-3xl"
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
        {/* Section Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30 shadow-sm mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <Calculator className="text-primary" size={16} />
            <span className="text-white font-semibold text-sm">Get Custom Estimate</span>
          </motion.div>
          
          <h2 className="heading-lg text-white mb-4">
            <span className="text-white">Get Your</span>{' '}
            <span className="text-primary">Custom Quote</span>{' '}
            <span className="text-white">in Seconds</span>
          </h2>
          
          <p className="text-lg text-gray-300 max-w-3xl mx-auto">
            Choose your service, select the number of workers, set your timeline, and get an instant price estimate. 
            Perfect for both quick fixes and long-term contracts.
          </p>
        </motion.div>

        {/* Calculator Form - Side by Side Layout */}
        <motion.div
          className="max-w-5xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          <div className="grid lg:grid-cols-2 gap-6 items-stretch">
            {/* Left Side - Calculator */}
            <motion.div
              className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20 h-full flex flex-col"
              variants={itemVariants}
            >
            {/* Calculator Header */}
            <div className="text-center mb-4">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                  <Calculator className="text-primary" size={16} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Service Calculator</h3>
              </div>
              <p className="text-gray-600 text-sm">Fill in the details to get your instant quote</p>
            </div>

            {/* Step 1: Service Selection */}
            <motion.div className="mb-4" variants={itemVariants}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xs">1</div>
                <h4 className="text-base font-bold text-gray-900">Choose Your Service</h4>
              </div>
              
              <div className="relative">
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none transition-colors duration-200 bg-white text-gray-700 font-semibold shadow-sm appearance-none cursor-pointer"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.75rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.5em 1.5em',
                    paddingRight: '2.5rem'
                  }}
                >
                  <option value="">Select a service</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
                
                {/* Selected Service Display */}
                {selectedService && (
                  <motion.div
                    className="mt-3 p-3 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-3"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                      {(() => {
                        const service = services.find(s => s.id === selectedService);
                        const IconComponent = service?.icon;
                        return IconComponent ? <IconComponent className="text-white" size={16} /> : null;
                      })()}
                    </div>
                    <div className="flex-1">
                      <span className="text-primary font-semibold">
                        {services.find(s => s.id === selectedService)?.name}
                      </span>
                      <p className="text-xs text-gray-600 mt-1">
                        Starting from ${services.find(s => s.id === selectedService)?.baseRate}/hour
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>

            {/* Step 2: Workers & Duration */}
            <motion.div className="mb-4" variants={itemVariants}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xs">2</div>
                <h4 className="text-base font-bold text-gray-900">Configure Your Requirements</h4>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Worker Count */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Users className="text-blue-600" size={16} />
                    </div>
                    <div>
                      <h5 className="text-base font-bold text-gray-900">Workers</h5>
                      <p className="text-xs text-gray-600">How many?</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-center space-x-4">
                    <motion.button
                      className="w-10 h-10 bg-white hover:bg-primary hover:text-white rounded-lg flex items-center justify-center font-bold text-lg transition-colors duration-200 shadow-sm"
                      onClick={() => setWorkerCount(Math.max(1, workerCount - 1))}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      -
                    </motion.button>
                    <div className="text-2xl font-bold text-primary w-12 text-center">
                      {workerCount}
                    </div>
                    <motion.button
                      className="w-10 h-10 bg-white hover:bg-primary hover:text-white rounded-lg flex items-center justify-center font-bold text-lg transition-colors duration-200 shadow-sm"
                      onClick={() => setWorkerCount(Math.min(10, workerCount + 1))}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      +
                    </motion.button>
                  </div>
                </div>

                {/* Duration */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Clock className="text-orange-600" size={16} />
                    </div>
                    <div>
                      <h5 className="text-base font-bold text-gray-900">Duration</h5>
                      <p className="text-xs text-gray-600">How long?</p>
                    </div>
                  </div>

                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors duration-200 bg-white text-gray-700 font-medium shadow-sm text-sm"
                  >
                    <option value="">Select duration</option>
                    {durations.map((dur) => (
                      <option key={dur.id} value={dur.id}>
                        {dur.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>

            {/* Calculate Button */}
            <motion.div className="text-center mt-auto" variants={itemVariants}>
              <motion.button
                className={`w-full btn btn-primary px-6 py-3 text-base flex items-center justify-center gap-2 font-semibold shadow-lg hover:shadow-xl ${
                  !selectedService || !duration ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={calculateEstimate}
                disabled={!selectedService || !duration || isCalculating}
                whileHover={selectedService && duration ? { scale: 1.02 } : {}}
                whileTap={selectedService && duration ? { scale: 0.98 } : {}}
              >
                {isCalculating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Calculating...
                  </>
                ) : (
                  <>
                    <Calculator size={18} />
                    Calculate My Quote
                  </>
                )}
              </motion.button>
            </motion.div>
            </motion.div>

            {/* Right Side - Price Result */}
            <motion.div
              className="h-full flex flex-col"
              variants={itemVariants}
            >
              {(estimatedPrice || isCalculating) ? (
                <motion.div
                  className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden h-full flex flex-col"
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                >
              {/* Background Texture - Same as "Need a service not listed here?" section */}
              <div className="absolute inset-0">
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='white' fill-opacity='1'%3E%3Cpath d='M30 30l15-15v30l-15-15z'/%3E%3Cpath d='M30 30l-15-15v30l15-15z'/%3E%3C/g%3E%3C/svg%3E")`,
                    backgroundSize: '60px 60px'
                  }} />
                </div>
              </div>

              <div className="relative z-10">
                {estimatedPrice ? (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.2 }}
                    className="text-center"
                  >
                    {/* Quote Header with Icon */}
                    <motion.div
                      className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg border border-white/20"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                      <DollarSign className="text-white drop-shadow-lg" size={20} />
                    </motion.div>

                    <h3 className="text-xl font-bold mb-3 text-white drop-shadow-lg">
                      Your Custom Quote
                    </h3>
                    
                    {/* Price Display */}
                    <div className="text-3xl font-bold mb-3 text-white drop-shadow-lg">
                      ${estimatedPrice}
                    </div>
                    
                    {/* Service Details */}
                    <div className="text-sm mb-4 text-white/90 leading-relaxed">
                      For {workerCount} worker{workerCount > 1 ? 's' : ''} • {durations.find(d => d.id === duration)?.label}
                      <br />
                      <span className="text-xs opacity-80">{services.find(s => s.id === selectedService)?.name}</span>
                    </div>
                    
                    {/* Enhanced Action Buttons */}
                    <div className="flex flex-col gap-2 justify-center mb-4">
                      <motion.button
                        className="btn bg-gradient-to-r from-primary to-primary-dark text-white hover:from-primary-dark hover:to-primary font-semibold shadow-lg hover:shadow-xl px-6 py-3 rounded-lg text-sm border-2 border-transparent hover:border-white/20 relative overflow-hidden group"
                        whileHover={{ scale: 1.02, y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="relative flex items-center gap-2">
                          <Zap size={16} />
                          Quick Booking
                        </div>
                      </motion.button>
                      
                      <motion.button
                        className="btn border-2 border-white/70 text-white hover:bg-white hover:text-slate-900 font-semibold shadow-lg hover:shadow-xl px-6 py-3 rounded-lg text-sm backdrop-blur-sm bg-white/10 relative overflow-hidden group"
                        whileHover={{ scale: 1.02, y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="relative flex items-center gap-2">
                          <Clock size={16} />
                          Contract Booking
                        </div>
                      </motion.button>
                    </div>

                    {/* Cost Breakdown Button */}
                    <motion.button
                      className="w-full mb-4 btn border-2 border-white/30 text-white hover:bg-white/10 font-medium py-2 rounded-lg backdrop-blur-sm transition-all duration-300 flex items-center justify-center gap-2 text-sm"
                      onClick={() => setShowBreakdown(true)}
                      whileHover={{ scale: 1.01, y: -1 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <Calculator size={14} />
                      View Cost Breakdown
                    </motion.button>

                    {/* Additional Features */}
                    <div className="flex flex-wrap justify-center items-center gap-3 mb-4 text-white/80">
                      <div className="flex items-center gap-1">
                        <CheckCircle size={12} className="text-primary" />
                        <span className="text-xs font-medium">No Hidden Fees</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-yellow-400" />
                        <span className="text-xs font-medium">Quality Guaranteed</span>
                      </div>
                    </div>

                    <motion.button
                      className="text-white/70 hover:text-white font-medium underline transition-colors duration-200 text-sm"
                      onClick={resetForm}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Calculate New Quote
                    </motion.button>
                  </motion.div>
                ) : (
                  <div className="text-center py-12 relative z-10">
                    <motion.div
                      className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg border border-white/20"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <Calculator className="text-white drop-shadow-lg" size={36} />
                    </motion.div>
                    <h3 className="text-2xl font-bold text-white drop-shadow-lg mb-4">
                      Calculating Your Quote
                    </h3>
                    <p className="text-xl text-white/90">
                      Getting the best price for your needs...
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-white shadow-lg border border-white/20 h-full flex items-center justify-center"
              variants={itemVariants}
            >
              <div className="text-center">
                <motion.div
                  className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg border border-white/20"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Calculator className="text-white drop-shadow-lg" size={20} />
                </motion.div>
                <h3 className="text-lg font-bold text-white drop-shadow-lg mb-2">
                  Ready to Calculate
                </h3>
                <p className="text-white/70 text-sm">
                  Fill in the calculator to see your custom quote appear here
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>
          </div>
        </motion.div>

        {/* Bottom Trust Section */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 1, duration: 0.8 }}
        >
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-lg">
            <h3 className="text-2xl font-bold text-white mb-4">
              Trusted by 50,000+ Happy Customers
            </h3>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Our transparent pricing and quality service have earned us a 4.9/5 rating. 
              Join thousands who trust FixMate for their home service needs.
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8">
              {[
                { icon: Star, text: '4.9/5 Rating', color: 'text-yellow-400' },
                { icon: CheckCircle, text: '50K+ Jobs', color: 'text-green-400' },
                { icon: Users, text: '2K+ Experts', color: 'text-blue-400' },
                { icon: Clock, text: '24/7 Support', color: 'text-purple-400' }
              ].map((stat, index) => (
                <motion.div
                  key={stat.text}
                  className="flex items-center gap-2"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                  transition={{ delay: 1.2 + index * 0.1, duration: 0.4 }}
                >
                  <stat.icon className={stat.color} size={20} />
                  <span className="font-semibold text-white">{stat.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Cost Breakdown Modal */}
        {showBreakdown && costBreakdown && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 pt-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowBreakdown(false)}
          >
            <motion.div
              className="bg-white rounded-xl max-w-md w-full max-h-[70vh] overflow-y-auto shadow-2xl"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-primary to-primary-dark p-3 text-white rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-white/20 rounded flex items-center justify-center">
                      <Calculator className="text-white" size={12} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold">Cost Breakdown</h3>
                      <p className="text-white/80 text-xs">{costBreakdown.service} - {costBreakdown.duration}</p>
                    </div>
                  </div>
                  <motion.button
                    className="w-6 h-6 bg-white/20 hover:bg-white/30 rounded flex items-center justify-center transition-colors duration-200"
                    onClick={() => setShowBreakdown(false)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="text-xs">✕</span>
                  </motion.button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-3">
                {/* Service Summary */}
                <div className="bg-gray-50 rounded-lg p-2 mb-3">
                  <h4 className="font-medium text-gray-900 mb-2 text-xs">Service Summary</h4>
                  <div className="grid grid-cols-3 gap-1 text-center">
                    <div>
                      <div className="text-base font-bold text-primary">{costBreakdown.workers}</div>
                      <div className="text-xs text-gray-600">Worker{costBreakdown.workers > 1 ? 's' : ''}</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-primary">{costBreakdown.duration}</div>
                      <div className="text-xs text-gray-600">Duration</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-primary text-center">{costBreakdown.service}</div>
                      <div className="text-xs text-gray-600">Service</div>
                    </div>
                  </div>
                </div>

                {/* Detailed Breakdown */}
                <div className="space-y-1 mb-3">
                  <h4 className="font-medium text-gray-900 mb-2 text-xs">Detailed Breakdown</h4>
                  {costBreakdown.details.map((item, index) => (
                    <motion.div
                      key={index}
                      className={`flex items-center justify-between p-2 rounded border ${
                        item.type === 'base' ? 'bg-primary/5 border-primary/20' :
                        item.type === 'discount' ? 'bg-green-50 border-green-200' :
                        'bg-gray-50 border-gray-200'
                      }`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-1">
                          <div className={`w-1.5 h-1.5 rounded-full ${
                            item.type === 'base' ? 'bg-primary' :
                            item.type === 'discount' ? 'bg-green-500' :
                            'bg-gray-400'
                          }`} />
                          <span className="font-medium text-gray-900 text-xs">{item.item}</span>
                        </div>
                        <p className="text-xs text-gray-600 mt-0.5 ml-2.5">{item.description}</p>
                      </div>
                      <div className={`text-xs font-bold ${
                        item.type === 'discount' ? 'text-green-600' : 'text-gray-900'
                      }`}>
                        {item.amount < 0 ? '-' : ''}${Math.abs(item.amount)}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Total Section */}
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-700">Subtotal</span>
                    <span className="text-xs font-semibold text-gray-900">${costBreakdown.subtotal}</span>
                  </div>
                  {costBreakdown.discount > 0 && (
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-green-600">Total Discount</span>
                      <span className="text-xs font-semibold text-green-600">-${costBreakdown.discount}</span>
                    </div>
                  )}
                  <div className="bg-gradient-to-r from-primary to-primary-dark rounded-lg p-3 text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">Total Amount</span>
                      <span className="text-xl font-bold">${costBreakdown.total}</span>
                    </div>
                    <p className="text-white/80 mt-0.5 text-xs">All taxes and fees included</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-3">
                  <motion.button
                    className="flex-1 btn bg-gradient-to-r from-primary to-primary-dark text-white font-medium py-2 rounded-lg shadow-lg hover:shadow-xl text-xs"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setShowBreakdown(false)}
                  >
                    <Zap size={12} />
                    Book Service
                  </motion.button>
                  <motion.button
                    className="flex-1 btn border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium py-2 rounded-lg text-xs"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setShowBreakdown(false)}
                  >
                    Close
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default CustomEstimateSection;

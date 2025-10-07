import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { 
  Users, 
  Star, 
  Clock, 
  Shield, 
  TrendingUp, 
  Award,
  CheckCircle,
  Heart,
  Zap,
  Globe
} from 'lucide-react';

const StatsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [counters, setCounters] = useState({
    customers: 0,
    professionals: 0,
    satisfaction: 0,
    cities: 0
  });

  // Animated counter effect
  useEffect(() => {
    if (!isInView) return;

    const targets = {
      customers: 48000,
      professionals: 2000,
      satisfaction: 98,
      cities: 48
    };

    const duration = 2000; // 2 seconds
    const frameRate = 60;
    const totalFrames = (duration / 1000) * frameRate;
    
    let frame = 0;
    const timer = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);

      setCounters({
        customers: Math.floor(targets.customers * easeOutQuart),
        professionals: Math.floor(targets.professionals * easeOutQuart),
        satisfaction: Math.floor(targets.satisfaction * easeOutQuart),
        cities: Math.floor(targets.cities * easeOutQuart)
      });

      if (frame >= totalFrames) {
        clearInterval(timer);
        setCounters(targets);
      }
    }, 1000 / frameRate);

    return () => clearInterval(timer);
  }, [isInView]);

  const mainStats = [
    {
      id: 'customers',
      value: counters.customers,
      label: 'Happy Customers',
      suffix: '+',
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      description: 'Trusted by thousands'
    },
    {
      id: 'professionals',
      value: counters.professionals,
      label: 'Verified Experts',
      suffix: '+',
      icon: Award,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      description: 'Background checked pros'
    },
    {
      id: 'satisfaction',
      value: counters.satisfaction,
      label: 'Satisfaction Rate',
      suffix: '%',
      icon: Star,
      color: 'from-yellow-500 to-yellow-600',
      bgColor: 'bg-yellow-50',
      description: 'Customer satisfaction guaranteed'
    },
    {
      id: 'cities',
      value: counters.cities,
      label: 'Cities Served',
      suffix: '+',
      icon: Globe,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      description: 'Nationwide coverage'
    }
  ];

  const trustIndicators = [
    {
      icon: Shield,
      title: 'Insured & Bonded',
      description: 'All our professionals are fully insured and bonded for your peace of mind',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: CheckCircle,
      title: 'Background Verified',
      description: 'Every professional undergoes thorough background checks and verification',
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      icon: Clock,
      title: '24/7 Support',
      description: 'Round-the-clock customer support for any questions or emergencies',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      icon: Heart,
      title: 'Money-Back Guarantee',
      description: 'Not satisfied? We offer a 100% money-back guarantee on all services',
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ];


  return (
    <section ref={ref} className="py-20 relative overflow-hidden">
      {/* Background with animated patterns */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-secondary-color/10" />
        
        {/* Animated background elements */}
        <motion.div
          className="absolute top-20 left-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-20 right-20 w-96 h-96 bg-secondary-color/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.5, 0.2],
            x: [0, -40, 0],
            y: [0, 40, 0]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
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
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/20"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <TrendingUp className="text-primary" size={16} />
            <span className="text-white font-semibold text-sm">Growing Every Day</span>
          </motion.div>
          
          <h2 className="heading-lg text-white mb-4" style={{ color: 'white' }}>
            The secret to happy customers?{' '}
            <span className="text-primary">Speed and reliability.</span>
          </h2>
          
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Instant service every time
          </p>
        </motion.div>

        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {mainStats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <motion.div
                key={stat.id}
                className="relative group"
                initial={{ opacity: 0, y: 50 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
              >
                <div className="bg-white/15 backdrop-blur-sm border border-white/30 rounded-2xl p-8 text-center hover:bg-white/20 transition-all duration-300 group-hover:scale-105 shadow-lg hover:shadow-xl h-full flex flex-col justify-center">
                  {/* Icon */}
                  <motion.div
                    className={`w-16 h-16 mx-auto mb-6 ${stat.bgColor} rounded-2xl flex items-center justify-center shadow-md`}
                    whileHover={{ rotate: 5, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    <IconComponent className={`text-${stat.id === 'customers' ? 'blue' : stat.id === 'professionals' ? 'green' : stat.id === 'satisfaction' ? 'yellow' : 'purple'}-600`} size={32} />
                  </motion.div>

                  {/* Number */}
                  <motion.div
                    className="text-4xl md:text-5xl font-bold text-white mb-2"
                    initial={{ scale: 0 }}
                    animate={isInView ? { scale: 1 } : { scale: 0 }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.6, type: "spring" }}
                  >
                    {stat.value.toLocaleString()}{stat.suffix}
                  </motion.div>

                  {/* Label */}
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {stat.label}
                  </h3>

                  {/* Description */}
                  <p className="text-gray-300 text-sm">
                    {stat.description}
                  </p>

                  {/* Gradient overlay on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`} />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Trust Indicators */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 0.8, duration: 0.8 }}
        >
          <div className="text-center mb-12">
            <h3 className="heading-md text-white mb-4">
              <span className="text-white">Why customers</span> <span className="text-primary">trust us</span>
            </h3>
            <p className="text-gray-300 max-w-2xl mx-auto">
              We go above and beyond to ensure your safety, satisfaction, and peace of mind
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustIndicators.map((indicator, index) => {
              const IconComponent = indicator.icon;
              return (
                <motion.div
                  key={indicator.title}
                  className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 text-center hover:bg-white/15 transition-all duration-300 shadow-lg hover:shadow-xl"
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                  transition={{ delay: 1 + index * 0.1, duration: 0.6 }}
                  whileHover={{ y: -5 }}
                >
                  <div className={`w-12 h-12 mx-auto mb-4 ${indicator.bgColor} rounded-xl flex items-center justify-center`}>
                    <IconComponent className={indicator.color} size={24} />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2">
                    {indicator.title}
                  </h4>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {indicator.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>


        {/* Bottom CTA */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 1.6, duration: 0.8 }}
        >
          <div className="bg-gradient-to-r from-primary to-primary-dark rounded-2xl p-8 border border-primary/20">
            <div className="max-w-3xl mx-auto">
              <Zap className="w-16 h-16 mx-auto mb-6 text-white" />
              <h3 className="text-2xl md:text-3xl font-bold mb-4 text-white">
                Join thousands of satisfied customers
              </h3>
              <p className="text-lg mb-6 text-white/90">
                Experience the difference of working with verified, professional service providers
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  className="btn bg-white text-primary hover:bg-gray-100 font-bold shadow-lg hover:shadow-xl"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Get Started Today
                </motion.button>
                <motion.button
                  className="btn border-2 border-white text-white hover:bg-white hover:text-primary font-bold shadow-lg hover:shadow-xl"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Learn More
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default StatsSection;

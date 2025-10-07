import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { 
  ArrowRight, 
  Star, 
  Clock, 
  CheckCircle, 
  Users,
  Sparkles,
  TrendingUp,
  Flame,
  Wrench,
  Snowflake,
  Brush,
  Waves,
  ChefHat,
  Droplets
} from 'lucide-react';

const FeaturedServices = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const popularServices = [
    {
      title: 'Burner Services',
      description: 'Professional burner repair and maintenance services',
      rating: 4.9,
      reviews: 1247,
      price: 'From $89',
      icon: Flame,
      color: 'from-red-500 to-orange-500',
      bgColor: 'bg-red-50',
      iconColor: 'text-red-600',
      category: 'Appliance Repair'
    },
    {
      title: 'Plumbing services',
      description: 'Expert plumbing solutions for all your needs',
      rating: 4.8,
      reviews: 2156,
      price: 'From $69',
      icon: Wrench,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      category: 'Home Repair'
    },
    {
      title: 'AC Cleaning',
      description: 'Professional AC cleaning and maintenance',
      rating: 4.9,
      reviews: 1834,
      price: 'From $99',
      icon: Snowflake,
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-50',
      iconColor: 'text-cyan-600',
      category: 'HVAC Services'
    },
    {
      title: 'Carpet Cleaning',
      description: 'Deep carpet cleaning and stain removal',
      rating: 4.7,
      reviews: 987,
      price: 'From $79',
      icon: Brush,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600',
      category: 'Cleaning'
    },
    {
      title: 'Window Cleaning',
      description: 'Crystal clear window cleaning service',
      rating: 4.8,
      reviews: 1423,
      price: 'From $59',
      icon: Waves,
      color: 'from-blue-400 to-indigo-500',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
      category: 'Cleaning'
    },
    {
      title: 'Kitchen Cleaning',
      description: 'Complete kitchen deep cleaning service',
      rating: 4.9,
      reviews: 1678,
      price: 'From $119',
      icon: ChefHat,
      color: 'from-yellow-500 to-orange-500',
      bgColor: 'bg-yellow-50',
      iconColor: 'text-yellow-600',
      category: 'Deep Cleaning'
    },
    {
      title: 'Bathroom Sanitization',
      description: 'Thorough bathroom cleaning and sanitization',
      rating: 4.8,
      reviews: 1245,
      price: 'From $89',
      icon: Droplets,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-50',
      iconColor: 'text-purple-600',
      category: 'Sanitization'
    }
  ];

  const topSkills = [
    'Plumbing',
    'Electrical',
    'HVAC',
    'Cleaning',
    'Painting',
    'Carpentry',
    'Gardening',
    'Appliance Repair'
  ];

  const trendingSkills = [
    'Smart Home Setup',
    'Solar Installation',
    'Home Security',
    'Energy Audit',
    'Pest Control',
    'Pool Maintenance'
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
    <section ref={ref} className="py-20 bg-gradient-to-br from-white via-gray-50 to-blue-50 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-10 right-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 8,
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
            className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <Sparkles className="text-primary" size={16} />
            <span className="text-primary font-semibold text-sm">Most Popular</span>
          </motion.div>
          
          <h2 className="heading-lg text-gray-900 mb-6">
            Popular Services • <span className="text-primary">Top Skills</span> • Trending Skills
          </h2>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16"
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          {popularServices.map((service, index) => (
            <motion.div
              key={service.title}
              className="group card cursor-pointer hover:border-primary/20"
              variants={itemVariants}
              whileHover={{ 
                y: -8,
                transition: { type: "spring", stiffness: 300, damping: 30 }
              }}
            >
              <div className="card-body">
              {/* Service Image/Icon */}
              <div className={`w-16 h-16 ${service.bgColor} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                <service.icon className={service.iconColor} size={32} />
              </div>

              {/* Category Badge */}
              <div className="inline-block bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1 rounded-full mb-3">
                {service.category}
              </div>

              {/* Service Info */}
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors duration-300">
                  {service.title}
                </h3>
                
                <p className="text-gray-600 text-sm leading-relaxed">
                  {service.description}
                </p>

                {/* Rating and Reviews */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Star size={14} className="fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold text-gray-900">{service.rating}</span>
                  </div>
                  <span className="text-xs text-gray-500">({service.reviews.toLocaleString()} reviews)</span>
                </div>

                {/* Price and CTA */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-lg font-bold text-primary">
                    {service.price}
                  </div>
                  <motion.button
                    className="btn btn-primary btn-sm font-semibold shadow-md hover:shadow-lg text-white"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Book Now
                  </motion.button>
                </div>
              </div>

              {/* Hover Gradient Overlay */}
              <div className={`absolute inset-0 bg-gradient-to-r ${service.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300 pointer-events-none`} />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Skills Categories */}
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Top Skills */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Star className="text-blue-600" size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Top Skills</h3>
                <p className="text-gray-600">Most requested services</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {topSkills.map((skill, index) => (
                <motion.div
                  key={skill}
                  className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 hover:border-primary/20 hover:shadow-md transition-all duration-300 cursor-pointer group"
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ delay: 0.8 + index * 0.1, duration: 0.4 }}
                  whileHover={{ x: 4, scale: 1.02 }}
                >
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                    <CheckCircle className="text-primary" size={16} />
                  </div>
                  <span className="font-semibold text-gray-900 group-hover:text-primary transition-colors duration-300">
                    {skill}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Trending Skills */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="text-orange-600" size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Trending Skills</h3>
                <p className="text-gray-600">Hot and emerging services</p>
              </div>
            </div>

            <div className="space-y-4">
              {trendingSkills.map((skill, index) => (
                <motion.div
                  key={skill}
                  className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all duration-300 cursor-pointer group"
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ delay: 1 + index * 0.1, duration: 0.4 }}
                  whileHover={{ x: 4, scale: 1.02 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition-colors duration-300">
                      <TrendingUp className="text-orange-600" size={16} />
                    </div>
                    <span className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors duration-300">
                      {skill}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Users size={14} />
                    <span>High demand</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom CTA */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          <div className="bg-slate-900 rounded-3xl p-12 text-white relative overflow-hidden shadow-2xl">
            {/* Background Texture */}
            <div className="absolute inset-0">
              {/* Geometric Pattern */}
              <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='white' fill-opacity='1'%3E%3Cpath d='M30 30l15-15v30l-15-15z'/%3E%3Cpath d='M30 30l-15-15v30l15-15z'/%3E%3C/g%3E%3C/svg%3E")`,
                  backgroundSize: '60px 60px'
                }} />
              </div>
            </div>
            
            <div className="max-w-3xl mx-auto relative z-10">
              <motion.div
                className="w-20 h-20 mx-auto mb-8 bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg border border-white/20"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                <Clock className="text-white drop-shadow-lg" size={36} />
              </motion.div>
              
              <h3 className="text-3xl md:text-4xl font-bold mb-6 text-white drop-shadow-lg">
                Need a service not listed here?
              </h3>
              <p className="text-xl mb-8 text-white/90 leading-relaxed max-w-2xl mx-auto">
                We have thousands of verified professionals ready to help with any home service need. 
                From emergency repairs to custom projects, we've got you covered.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <motion.button
                  className="btn bg-white text-blue-600 hover:bg-gray-50 font-bold shadow-xl hover:shadow-2xl px-8 py-4 rounded-xl text-lg border-2 border-transparent hover:border-white/20"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <ArrowRight size={20} />
                  Browse All Services
                </motion.button>
                <motion.button
                  className="btn border-2 border-white/70 text-white hover:bg-white hover:text-blue-600 font-bold shadow-xl hover:shadow-2xl px-8 py-4 rounded-xl text-lg backdrop-blur-sm bg-white/10"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  Request Custom Service
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedServices;

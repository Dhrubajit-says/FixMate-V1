import React, { useState, useRef, useEffect } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  Quote, 
  ChevronLeft, 
  ChevronRight, 
  Users,
  Heart,
  ThumbsUp,
  MessageCircle
} from 'lucide-react';

const TestimonialsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const testimonials = [
    {
      id: 1,
      name: 'Priya Sharma',
      location: 'Chicago, IL',
      avatar: 'P',
      rating: 5,
      service: 'Electrical Repair',
      review: 'I needed an electrical fix for my home office, and House Heroes did it in just 1 hour. The process was super easy, and everything works perfectly!',
      date: '2 days ago',
      verified: true,
      color: 'from-blue-500 to-purple-600'
    },
    {
      id: 2,
      name: 'Michael Johnson',
      location: 'Austin, TX',
      avatar: 'M',
      rating: 5,
      service: 'Plumbing Service',
      review: 'Outstanding plumbing service! The technician was professional, arrived on time, and fixed my kitchen leak perfectly. Highly recommend FixMate!',
      date: '1 week ago',
      verified: true,
      color: 'from-green-500 to-teal-600'
    },
    {
      id: 3,
      name: 'Sarah Chen',
      location: 'San Francisco, CA',
      avatar: 'S',
      rating: 5,
      service: 'House Cleaning',
      review: 'Amazing cleaning service! My house has never been cleaner. The team was thorough, professional, and used eco-friendly products. Will book again!',
      date: '3 days ago',
      verified: true,
      color: 'from-pink-500 to-rose-600'
    },
    {
      id: 4,
      name: 'David Rodriguez',
      location: 'Miami, FL',
      avatar: 'D',
      rating: 5,
      service: 'AC Maintenance',
      review: 'Excellent AC maintenance service! The technician was knowledgeable, explained everything clearly, and my AC is running better than ever.',
      date: '5 days ago',
      verified: true,
      color: 'from-cyan-500 to-blue-600'
    },
    {
      id: 5,
      name: 'Emily Watson',
      location: 'Seattle, WA',
      avatar: 'E',
      rating: 5,
      service: 'Painting Service',
      review: 'Professional painting service that exceeded my expectations! The painters were skilled, clean, and completed the job on time. Love the results!',
      date: '1 week ago',
      verified: true,
      color: 'from-orange-500 to-red-600'
    },
    {
      id: 6,
      name: 'James Wilson',
      location: 'Denver, CO',
      avatar: 'J',
      rating: 5,
      service: 'Appliance Repair',
      review: 'Quick and efficient appliance repair! My dishwasher is working like new. The technician was friendly and the pricing was very reasonable.',
      date: '4 days ago',
      verified: true,
      color: 'from-indigo-500 to-purple-600'
    }
  ];

  const stats = [
    { number: '98%', label: 'Customer Satisfaction', icon: ThumbsUp },
    { number: '50K+', label: 'Happy Customers', icon: Users },
    { number: '4.9/5', label: 'Average Rating', icon: Star },
    { number: '24/7', label: 'Support Available', icon: MessageCircle }
  ];

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, testimonials.length]);

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const goToTestimonial = (index) => {
    setCurrentTestimonial(index);
  };

  return (
    <section ref={ref} className="py-20 bg-gradient-to-br from-purple-50 via-white to-blue-50 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-purple-200/30 rounded-full blur-3xl"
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
          className="absolute bottom-20 right-10 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl"
          animate={{
            x: [0, -40, 0],
            y: [0, 40, 0],
            scale: [1, 1.1, 1]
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
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-purple-200"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <Heart className="text-red-500" size={16} />
            <span className="text-purple-600 font-semibold text-sm">People like you trust our service</span>
          </motion.div>
          
          <h2 className="heading-lg text-gray-900 mb-4">
            What our <span className="text-primary">customers say</span>
          </h2>
          
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Real stories from real customers who love our services
          </p>
        </motion.div>

        {/* Main Testimonial Display */}
        <motion.div
          className="max-w-4xl mx-auto mb-16"
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          <div 
            className="relative card shadow-2xl p-8 md:p-12 overflow-hidden"
            onMouseEnter={() => setIsAutoPlaying(false)}
            onMouseLeave={() => setIsAutoPlaying(true)}
          >
            {/* Background Gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${testimonials[currentTestimonial].color} opacity-5`} />
            
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial}
                className="relative z-10"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
              >
                {/* Quote Icon */}
                <motion.div
                  className={`w-16 h-16 bg-gradient-to-r ${testimonials[currentTestimonial].color} rounded-full flex items-center justify-center mb-8`}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, duration: 0.6, type: "spring" }}
                >
                  <Quote className="text-white" size={24} />
                </motion.div>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.1, duration: 0.3 }}
                    >
                      <Star 
                        size={20} 
                        className="fill-yellow-400 text-yellow-400" 
                      />
                    </motion.div>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {testimonials[currentTestimonial].service}
                  </span>
                </div>

                {/* Review Text */}
                <blockquote className="text-xl md:text-2xl text-gray-900 font-medium leading-relaxed mb-8">
                  "{testimonials[currentTestimonial].review}"
                </blockquote>

                {/* Customer Info */}
                <div className="flex items-center gap-4">
                  <motion.div
                    className={`w-16 h-16 bg-gradient-to-r ${testimonials[currentTestimonial].color} rounded-full flex items-center justify-center text-white text-xl font-bold`}
                    whileHover={{ scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    {testimonials[currentTestimonial].avatar}
                  </motion.div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-bold text-gray-900">
                        {testimonials[currentTestimonial].name}
                      </h4>
                      {testimonials[currentTestimonial].verified && (
                        <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <p className="text-gray-600">{testimonials[currentTestimonial].location}</p>
                    <p className="text-sm text-gray-500">{testimonials[currentTestimonial].date}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="absolute top-1/2 left-4 transform -translate-y-1/2">
              <motion.button
                onClick={prevTestimonial}
                className="w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center hover:bg-white hover:shadow-xl transition-all duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronLeft className="text-gray-700" size={20} />
              </motion.button>
            </div>
            <div className="absolute top-1/2 right-4 transform -translate-y-1/2">
              <motion.button
                onClick={nextTestimonial}
                className="w-12 h-12 bg-white/95 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center hover:bg-white hover:shadow-xl transition-all duration-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronRight className="text-gray-700" size={20} />
              </motion.button>
            </div>
          </div>

          {/* Testimonial Indicators */}
          <div className="flex justify-center gap-3 mt-8">
            {testimonials.map((_, index) => (
              <motion.button
                key={index}
                onClick={() => goToTestimonial(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentTestimonial 
                    ? 'bg-primary scale-125 shadow-md' 
                    : 'bg-gray-400 hover:bg-gray-500'
                }`}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
              />
            ))}
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <motion.div
                key={stat.label}
                className="text-center card bg-white/90 backdrop-blur-sm border-white/40 hover:bg-white transition-all duration-300 shadow-lg hover:shadow-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ delay: 0.8 + index * 0.1, duration: 0.6 }}
                whileHover={{ y: -5 }}
              >
                <div className="card-body text-center">
                <motion.div
                  className="w-12 h-12 mx-auto mb-4 bg-primary/10 rounded-xl flex items-center justify-center"
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <IconComponent className="text-primary" size={24} />
                </motion.div>
                <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  {stat.label}
                </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Testimonial Grid Preview */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 1, duration: 0.8 }}
        >
          {testimonials.slice(0, 3).map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              className="card bg-white/95 backdrop-blur-sm border-white/40 hover:bg-white transition-all duration-300 cursor-pointer shadow-lg hover:shadow-xl"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ delay: 1.2 + index * 0.1, duration: 0.6 }}
              whileHover={{ y: -5, scale: 1.02 }}
              onClick={() => goToTestimonial(index)}
            >
              <div className="card-body">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 bg-gradient-to-r ${testimonial.color} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                  {testimonial.avatar}
                </div>
                <div>
                  <h5 className="font-semibold text-gray-900 text-sm">{testimonial.name}</h5>
                  <p className="text-xs text-gray-600">{testimonial.location}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={12} className="fill-yellow-400 text-yellow-400" />
                ))}
                <span className="text-xs text-gray-500 ml-1">{testimonial.service}</span>
              </div>
              
              <p className="text-sm text-gray-700 leading-relaxed line-clamp-3">
                "{testimonial.review}"
              </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TestimonialsSection;

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { 
  ArrowRight, 
  Star, 
  Clock, 
  Shield, 
  Download,
  Smartphone,
  Play,
  CheckCircle,
  Zap,
  Users,
  Award,
  Brush,
  Wrench,
  Snowflake
} from 'lucide-react';

const CTASection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const features = [
    {
      icon: Clock,
      title: 'Book in 60 seconds',
      description: 'Quick and easy booking process'
    },
    {
      icon: Shield,
      title: 'Verified professionals',
      description: 'All experts are background checked'
    },
    {
      icon: Star,
      title: '4.9/5 rating',
      description: 'Trusted by thousands of customers'
    },
    {
      icon: Award,
      title: 'Money-back guarantee',
      description: '100% satisfaction guaranteed'
    }
  ];

  const benefits = [
    'Instant booking confirmation',
    'Real-time tracking',
    'Secure payment processing',
    '24/7 customer support',
    'Quality guarantee',
    'Flexible scheduling'
  ];

  return (
    <section ref={ref} className="py-20 bg-white border border-gray-200">

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="text-gray-900 space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
              <Zap className="text-primary" size={16} />
              <span className="text-primary font-semibold text-sm">Get Started Today</span>
            </div>

            {/* Main Heading */}
            <div className="space-y-4">
              <h2 className="heading-lg text-gray-900">
                Ready to get your home{' '}
                <span className="text-primary">fixed today?</span>
              </h2>
              <p className="text-xl text-gray-600 leading-relaxed">
                Join thousands of satisfied customers who trust FixMate for all their home service needs. 
                Book your first service now and experience the difference.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((feature, index) => {
                const IconComponent = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors duration-300"
                  >
                    <div className="w-10 h-10 bg-primary/25 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                      <IconComponent className="text-primary" size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1">{feature.title}</h4>
                      <p className="text-sm text-gray-600 font-medium">{feature.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Benefits List */}
            <div className="space-y-3">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">What you get:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {benefits.map((benefit, index) => (
                  <div
                    key={benefit}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle className="text-green-500 flex-shrink-0" size={18} />
                    <span className="text-gray-600 font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button className="btn btn-primary btn-lg flex items-center justify-center gap-3 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary font-bold shadow-lg hover:shadow-xl">
                <ArrowRight size={20} />
                Book Service Now
              </button>
              <button className="btn border-2 border-gray-300 text-gray-900 hover:bg-primary hover:text-white hover:border-primary btn-lg flex items-center justify-center gap-3 font-bold shadow-lg hover:shadow-xl">
                <Play size={20} />
                Watch Demo
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center gap-6 pt-8 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <Users className="text-primary" size={20} />
                <span className="text-gray-600 text-sm font-medium">50K+ customers</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="text-yellow-500" size={20} />
                <span className="text-gray-600 text-sm font-medium">4.9/5 rating</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="text-green-500" size={20} />
                <span className="text-gray-600 text-sm font-medium">Fully insured</span>
              </div>
            </div>
          </div>

          {/* Right Content - App Preview */}
          <div className="relative">
            {/* Mobile App Mockup */}
            <div className="relative max-w-md mx-auto">
              {/* Phone Frame */}
              <div className="bg-gray-900 rounded-[3rem] p-2 shadow-2xl">
                <div className="bg-white rounded-[2.5rem] overflow-hidden">
                  {/* Screen Content */}
                  <div className="bg-gradient-to-br from-primary/10 to-secondary-color/10 p-6 min-h-[600px]">
                    {/* Status Bar */}
                    <div className="flex justify-between items-center mb-8 text-xs text-gray-600">
                      <span>9:41 AM</span>
                      <div className="flex gap-1">
                        <div className="w-4 h-2 bg-green-500 rounded-sm"></div>
                        <div className="w-6 h-2 bg-gray-300 rounded-sm"></div>
                      </div>
                    </div>

                    {/* App Header */}
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900">FixMate</h3>
                        <p className="text-gray-600">Home services at your door</p>
                      </div>
                      <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">FM</span>
                      </div>
                    </div>

                    {/* Search Bar */}
                    <div className="bg-white rounded-2xl p-4 mb-6 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                          <span className="text-gray-500">🔍</span>
                        </div>
                        <span className="text-gray-500">What service do you need?</span>
                      </div>
                    </div>

                    {/* Service Categories */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      {[
                        { name: 'Cleaning', icon: Brush, color: 'bg-blue-100', iconColor: 'text-blue-600' },
                        { name: 'Plumbing', icon: Wrench, color: 'bg-red-100', iconColor: 'text-red-600' },
                        { name: 'Electrical', icon: Zap, color: 'bg-yellow-100', iconColor: 'text-yellow-600' },
                        { name: 'AC Repair', icon: Snowflake, color: 'bg-cyan-100', iconColor: 'text-cyan-600' }
                      ].map((service, index) => {
                        const IconComponent = service.icon;
                        return (
                          <motion.div
                            key={service.name}
                            className={`${service.color} rounded-2xl p-4 text-center shadow-sm hover:shadow-md transition-shadow duration-300`}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                            transition={{ delay: 1 + index * 0.1, duration: 0.4 }}
                            whileHover={{ scale: 1.05, y: -2 }}
                          >
                            <div className="flex items-center justify-center mb-2">
                              <IconComponent className={service.iconColor} size={24} />
                            </div>
                            <p className="text-sm font-medium text-gray-800">{service.name}</p>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Recent Booking */}
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="text-green-600" size={20} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">Plumbing Fixed</h4>
                          <p className="text-sm text-gray-600">Completed 2 hours ago</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star size={14} className="fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">4.9</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Static Decorative Elements */}
              <div className="absolute -top-6 -right-6 w-20 h-20 bg-gradient-to-r from-primary to-primary-dark rounded-full flex items-center justify-center shadow-xl opacity-90">
                <Star className="text-white" size={24} />
              </div>

              <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-gradient-to-r from-secondary to-secondary-dark rounded-full flex items-center justify-center shadow-xl opacity-90">
                <Zap className="text-white" size={20} />
              </div>
          </div>

            {/* Download Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4 mt-8 justify-center"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ delay: 1.6, duration: 0.8 }}
            >
              <motion.button
                className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors duration-200 font-semibold shadow-lg hover:shadow-xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Download size={20} />
                <div className="text-left">
                  <div className="text-xs">Download on the</div>
                  <div className="font-semibold">App Store</div>
                </div>
              </motion.button>
              <motion.button
                className="flex items-center gap-3 bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors duration-200 font-semibold shadow-lg hover:shadow-xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Smartphone size={20} />
                <div className="text-left">
                  <div className="text-xs">Get it on</div>
                  <div className="font-semibold">Google Play</div>
                </div>
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;

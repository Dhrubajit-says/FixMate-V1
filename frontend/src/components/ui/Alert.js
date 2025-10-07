/**
 * Reusable Alert Component
 * A customizable alert component with multiple variants and animations
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertCircle, 
  CheckCircle, 
  Info, 
  AlertTriangle, 
  X 
} from 'lucide-react';
import PropTypes from 'prop-types';

/**
 * Alert component with multiple variants and states
 * @param {Object} props - Component props
 * @param {string} props.variant - Alert variant (success, error, warning, info)
 * @param {string} props.size - Alert size (sm, md, lg)
 * @param {React.ReactNode} props.children - Alert content
 * @param {string} props.title - Alert title
 * @param {boolean} props.closable - Whether alert can be closed
 * @param {Function} props.onClose - Close handler
 * @param {boolean} props.showIcon - Whether to show icon
 * @param {React.ReactNode} props.icon - Custom icon
 * @param {string} props.className - Additional CSS classes
 * @param {Object} props...rest - Additional props
 */
const Alert = ({
  variant = 'info',
  size = 'md',
  children,
  title,
  closable = false,
  onClose,
  showIcon = true,
  icon,
  className = '',
  ...rest
}) => {
  // Variant configurations
  const variantConfig = {
    success: {
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800',
      titleColor: 'text-green-900',
      iconColor: 'text-green-500',
      defaultIcon: CheckCircle,
    },
    error: {
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      titleColor: 'text-red-900',
      iconColor: 'text-red-500',
      defaultIcon: AlertCircle,
    },
    warning: {
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-800',
      titleColor: 'text-yellow-900',
      iconColor: 'text-yellow-500',
      defaultIcon: AlertTriangle,
    },
    info: {
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-800',
      titleColor: 'text-blue-900',
      iconColor: 'text-blue-500',
      defaultIcon: Info,
    },
  };

  // Size classes
  const sizeClasses = {
    sm: 'p-3 text-sm',
    md: 'p-4 text-base',
    lg: 'p-6 text-lg',
  };

  const config = variantConfig[variant];
  const IconComponent = icon || config.defaultIcon;

  // Base classes
  const baseClasses = [
    'relative',
    'rounded-lg',
    'border',
    config.bgColor,
    config.borderColor,
    sizeClasses[size],
    className,
  ].join(' ');

  // Animation variants
  const alertVariants = {
    hidden: { 
      opacity: 0, 
      y: -20, 
      scale: 0.95 
    },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: 'spring',
        damping: 20,
        stiffness: 300,
      },
    },
    exit: { 
      opacity: 0, 
      y: -20, 
      scale: 0.95,
      transition: {
        duration: 0.2,
      },
    },
  };

  return (
    <motion.div
      className={baseClasses}
      variants={alertVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      {...rest}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        {showIcon && (
          <div className={`flex-shrink-0 ${config.iconColor}`}>
            <IconComponent className="w-5 h-5" />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Title */}
          {title && (
            <h3 className={`font-semibold ${config.titleColor} mb-1`}>
              {title}
            </h3>
          )}

          {/* Message */}
          <div className={config.textColor}>
            {children}
          </div>
        </div>

        {/* Close Button */}
        {closable && onClose && (
          <button
            onClick={onClose}
            className={`flex-shrink-0 ${config.textColor} hover:opacity-75 transition-opacity duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-current rounded`}
            aria-label="Close alert"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
};

// PropTypes for better development experience
Alert.propTypes = {
  variant: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  children: PropTypes.node.isRequired,
  title: PropTypes.string,
  closable: PropTypes.bool,
  onClose: PropTypes.func,
  showIcon: PropTypes.bool,
  icon: PropTypes.node,
  className: PropTypes.string,
};

export default Alert;

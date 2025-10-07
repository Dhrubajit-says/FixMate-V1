/**
 * Reusable Loading Spinner Component
 * A customizable loading spinner with multiple sizes and variants
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import React from 'react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

/**
 * Loading spinner component with multiple variants
 * @param {Object} props - Component props
 * @param {string} props.size - Spinner size (sm, md, lg, xl)
 * @param {string} props.variant - Spinner variant (primary, secondary, white, gray)
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.text - Loading text to display
 * @param {boolean} props.centered - Whether to center the spinner
 * @param {Object} props...rest - Additional props
 */
const LoadingSpinner = ({
  size = 'md',
  variant = 'primary',
  className = '',
  text,
  centered = false,
  ...rest
}) => {
  // Size classes
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
  };

  // Variant classes
  const variantClasses = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    white: 'text-white',
    gray: 'text-gray-500',
  };

  // Spinner animation variants
  const spinnerVariants = {
    animate: {
      rotate: 360,
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: 'linear',
      },
    },
  };

  // Container classes
  const containerClasses = [
    'flex',
    'items-center',
    'gap-3',
    centered && 'justify-center',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses} {...rest}>
      {/* Spinner */}
      <motion.div
        className={`
          ${sizeClasses[size]}
          ${variantClasses[variant]}
          border-2
          border-current
          border-t-transparent
          rounded-full
        `}
        variants={spinnerVariants}
        animate="animate"
      />

      {/* Loading Text */}
      {text && (
        <span className={`text-sm font-medium ${variantClasses[variant]}`}>
          {text}
        </span>
      )}
    </div>
  );
};

// PropTypes for better development experience
LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  variant: PropTypes.oneOf(['primary', 'secondary', 'white', 'gray']),
  className: PropTypes.string,
  text: PropTypes.string,
  centered: PropTypes.bool,
};

export default LoadingSpinner;

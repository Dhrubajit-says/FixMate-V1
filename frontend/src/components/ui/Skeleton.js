/**
 * Reusable Skeleton Loading Component
 * A customizable skeleton component for loading states
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import React from 'react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

/**
 * Skeleton component for loading states
 * @param {Object} props - Component props
 * @param {string} props.variant - Skeleton variant (text, circular, rectangular, rounded)
 * @param {string} props.size - Skeleton size (sm, md, lg, xl)
 * @param {number} props.width - Custom width
 * @param {number} props.height - Custom height
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.animated - Whether to show animation
 * @param {Object} props...rest - Additional props
 */
const Skeleton = ({
  variant = 'rectangular',
  size = 'md',
  width,
  height,
  className = '',
  animated = true,
  ...rest
}) => {
  // Size classes
  const sizeClasses = {
    sm: { width: 'w-16', height: 'h-4' },
    md: { width: 'w-24', height: 'h-4' },
    lg: { width: 'w-32', height: 'h-6' },
    xl: { width: 'w-48', height: 'h-8' },
  };

  // Variant classes
  const variantClasses = {
    text: 'rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
    rounded: 'rounded-xl',
  };

  // Base classes
  const baseClasses = [
    'bg-gray-200',
    'dark:bg-gray-700',
    variantClasses[variant],
    className,
  ];

  // Size-specific classes
  const sizeConfig = sizeClasses[size];
  const sizeClassesArray = [
    width ? '' : sizeConfig.width,
    height ? '' : sizeConfig.height,
  ];

  // Combine all classes
  const skeletonClasses = [
    ...baseClasses,
    ...sizeClassesArray,
  ].filter(Boolean).join(' ');

  // Animation variants
  const animationVariants = {
    animate: {
      opacity: [0.5, 1, 0.5],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    },
  };

  // Custom styles for width and height
  const customStyles = {
    ...(width && { width: typeof width === 'number' ? `${width}px` : width }),
    ...(height && { height: typeof height === 'number' ? `${height}px` : height }),
  };

  if (animated) {
    return (
      <motion.div
        className={skeletonClasses}
        style={customStyles}
        variants={animationVariants}
        animate="animate"
        {...rest}
      />
    );
  }

  return (
    <div
      className={skeletonClasses}
      style={customStyles}
      {...rest}
    />
  );
};

// PropTypes for better development experience
Skeleton.propTypes = {
  variant: PropTypes.oneOf(['text', 'circular', 'rectangular', 'rounded']),
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string,
  animated: PropTypes.bool,
};

export default Skeleton;

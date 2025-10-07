/**
 * Reusable Button Component
 * A highly customizable button component with multiple variants, sizes, and states
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import PropTypes from 'prop-types';

/**
 * Button component with multiple variants and states
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Button content
 * @param {string} props.variant - Button variant (primary, secondary, outline, ghost, danger)
 * @param {string} props.size - Button size (sm, md, lg, xl)
 * @param {boolean} props.loading - Loading state
 * @param {boolean} props.disabled - Disabled state
 * @param {boolean} props.fullWidth - Full width button
 * @param {string} props.className - Additional CSS classes
 * @param {Function} props.onClick - Click handler
 * @param {Object} props.motionProps - Framer Motion props
 * @param {React.ReactNode} props.leftIcon - Icon to display on the left
 * @param {React.ReactNode} props.rightIcon - Icon to display on the right
 * @param {string} props.type - Button type (button, submit, reset)
 * @param {Object} props...rest - Additional props
 */
const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  onClick,
  motionProps = {},
  leftIcon,
  rightIcon,
  type = 'button',
  ...rest
}, ref) => {
  // Base classes
  const baseClasses = [
    'inline-flex',
    'items-center',
    'justify-center',
    'font-semibold',
    'rounded-lg',
    'transition-all',
    'duration-200',
    'focus:outline-none',
    'focus:ring-2',
    'focus:ring-offset-2',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
    'disabled:pointer-events-none',
    'relative',
    'overflow-hidden',
  ];

  // Variant classes
  const variantClasses = {
    primary: [
      'bg-gradient-to-r',
      'from-primary',
      'to-primary-dark',
      'text-white',
      'hover:from-primary-dark',
      'hover:to-primary',
      'focus:ring-primary/30',
      'shadow-lg',
      'hover:shadow-xl',
    ],
    secondary: [
      'bg-gradient-to-r',
      'from-secondary',
      'to-secondary-dark',
      'text-white',
      'hover:from-secondary-dark',
      'hover:to-secondary',
      'focus:ring-secondary/30',
      'shadow-lg',
      'hover:shadow-xl',
    ],
    outline: [
      'border-2',
      'border-primary',
      'text-primary',
      'bg-transparent',
      'hover:bg-primary',
      'hover:text-white',
      'focus:ring-primary/30',
    ],
    ghost: [
      'text-primary',
      'bg-transparent',
      'hover:bg-primary/10',
      'focus:ring-primary/30',
    ],
    danger: [
      'bg-gradient-to-r',
      'from-red-500',
      'to-red-600',
      'text-white',
      'hover:from-red-600',
      'hover:to-red-700',
      'focus:ring-red-500/30',
      'shadow-lg',
      'hover:shadow-xl',
    ],
    success: [
      'bg-gradient-to-r',
      'from-green-500',
      'to-green-600',
      'text-white',
      'hover:from-green-600',
      'hover:to-green-700',
      'focus:ring-green-500/30',
      'shadow-lg',
      'hover:shadow-xl',
    ],
    warning: [
      'bg-gradient-to-r',
      'from-yellow-500',
      'to-yellow-600',
      'text-white',
      'hover:from-yellow-600',
      'hover:to-yellow-700',
      'focus:ring-yellow-500/30',
      'shadow-lg',
      'hover:shadow-xl',
    ],
  };

  // Size classes
  const sizeClasses = {
    sm: ['px-3', 'py-1.5', 'text-sm', 'gap-1.5'],
    md: ['px-4', 'py-2', 'text-sm', 'gap-2'],
    lg: ['px-6', 'py-3', 'text-base', 'gap-2.5'],
    xl: ['px-8', 'py-4', 'text-lg', 'gap-3'],
  };

  // Combine all classes
  const buttonClasses = [
    ...baseClasses,
    ...variantClasses[variant],
    ...sizeClasses[size],
    fullWidth && 'w-full',
    className,
  ].filter(Boolean).join(' ');

  // Handle click with loading state
  const handleClick = (e) => {
    if (loading || disabled) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  // Default motion props
  const defaultMotionProps = {
    whileHover: { scale: 1.02, y: -1 },
    whileTap: { scale: 0.98 },
    transition: { duration: 0.2 },
    ...motionProps,
  };

  // Loading spinner component
  const LoadingSpinner = () => (
    <Loader2 className="w-4 h-4 animate-spin" />
  );

  return (
    <motion.button
      ref={ref}
      type={type}
      className={buttonClasses}
      onClick={handleClick}
      disabled={disabled || loading}
      {...defaultMotionProps}
      {...rest}
    >
      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-inherit rounded-lg">
          <LoadingSpinner />
        </div>
      )}

      {/* Button content */}
      <div className={`flex items-center gap-2 ${loading ? 'opacity-0' : 'opacity-100'}`}>
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        {children && <span>{children}</span>}
        {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </div>
    </motion.button>
  );
});

Button.displayName = 'Button';

// PropTypes for better development experience
Button.propTypes = {
  children: PropTypes.node,
  variant: PropTypes.oneOf(['primary', 'secondary', 'outline', 'ghost', 'danger', 'success', 'warning']),
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  fullWidth: PropTypes.bool,
  className: PropTypes.string,
  onClick: PropTypes.func,
  motionProps: PropTypes.object,
  leftIcon: PropTypes.node,
  rightIcon: PropTypes.node,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
};

export default Button;

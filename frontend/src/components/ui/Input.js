/**
 * Reusable Input Component
 * A highly customizable input component with validation, icons, and various states
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import React, { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import PropTypes from 'prop-types';

/**
 * Input component with multiple variants and states
 * @param {Object} props - Component props
 * @param {string} props.type - Input type (text, email, password, number, tel, etc.)
 * @param {string} props.variant - Input variant (default, filled, outlined)
 * @param {string} props.size - Input size (sm, md, lg)
 * @param {string} props.label - Input label
 * @param {string} props.placeholder - Input placeholder
 * @param {string} props.value - Input value
 * @param {Function} props.onChange - Change handler
 * @param {Function} props.onBlur - Blur handler
 * @param {Function} props.onFocus - Focus handler
 * @param {boolean} props.required - Required field
 * @param {boolean} props.disabled - Disabled state
 * @param {boolean} props.readOnly - Read-only state
 * @param {string} props.error - Error message
 * @param {string} props.success - Success message
 * @param {string} props.helperText - Helper text
 * @param {React.ReactNode} props.leftIcon - Icon on the left
 * @param {React.ReactNode} props.rightIcon - Icon on the right
 * @param {boolean} props.showPasswordToggle - Show password toggle for password inputs
 * @param {string} props.className - Additional CSS classes
 * @param {Object} props...rest - Additional props
 */
const Input = forwardRef(({
  type = 'text',
  variant = 'default',
  size = 'md',
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  onFocus,
  required = false,
  disabled = false,
  readOnly = false,
  error,
  success,
  helperText,
  leftIcon,
  rightIcon,
  showPasswordToggle = false,
  className = '',
  ...rest
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Determine if this is a password input
  const isPasswordInput = type === 'password';
  const inputType = isPasswordInput && showPassword ? 'text' : type;

  // Base classes
  const baseClasses = [
    'w-full',
    'transition-all',
    'duration-200',
    'focus:outline-none',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
    'read-only:cursor-default',
  ];

  // Variant classes
  const variantClasses = {
    default: [
      'border',
      'border-gray-300',
      'bg-white',
      'focus:border-primary',
      'focus:ring-2',
      'focus:ring-primary/20',
    ],
    filled: [
      'border-0',
      'bg-gray-100',
      'focus:bg-white',
      'focus:ring-2',
      'focus:ring-primary/20',
    ],
    outlined: [
      'border-2',
      'border-gray-300',
      'bg-transparent',
      'focus:border-primary',
      'focus:ring-2',
      'focus:ring-primary/20',
    ],
  };

  // Size classes
  const sizeClasses = {
    sm: ['px-3', 'py-2', 'text-sm'],
    md: ['px-4', 'py-3', 'text-base'],
    lg: ['px-5', 'py-4', 'text-lg'],
  };

  // State classes
  const stateClasses = [];
  if (error) {
    stateClasses.push('border-red-500', 'focus:border-red-500', 'focus:ring-red-500/20');
  } else if (success) {
    stateClasses.push('border-green-500', 'focus:border-green-500', 'focus:ring-green-500/20');
  }

  // Combine input classes
  const inputClasses = [
    ...baseClasses,
    ...variantClasses[variant],
    ...sizeClasses[size],
    ...stateClasses,
    leftIcon && 'pl-10',
    (rightIcon || (isPasswordInput && showPasswordToggle)) && 'pr-10',
    className,
  ].filter(Boolean).join(' ');

  // Handle focus events
  const handleFocus = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Get status icon
  const getStatusIcon = () => {
    if (error) {
      return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
    if (success) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    return null;
  };

  // Get status message
  const getStatusMessage = () => {
    if (error) return error;
    if (success) return success;
    if (helperText) return helperText;
    return null;
  };

  const statusMessage = getStatusMessage();
  const statusIcon = getStatusIcon();

  return (
    <div className="w-full">
      {/* Label */}
      {label && (
        <motion.label
          className={`block text-sm font-semibold mb-2 ${
            error ? 'text-red-700' : success ? 'text-green-700' : 'text-gray-700'
          }`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </motion.label>
      )}

      {/* Input Container */}
      <div className="relative">
        {/* Left Icon */}
        {leftIcon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            {leftIcon}
          </div>
        )}

        {/* Input Field */}
        <motion.input
          ref={ref}
          type={inputType}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          className={inputClasses}
          whileFocus={{ scale: 1.01 }}
          transition={{ duration: 0.2 }}
          {...rest}
        />

        {/* Right Icon or Password Toggle */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
          {/* Status Icon */}
          {statusIcon && !rightIcon && !(isPasswordInput && showPasswordToggle) && (
            <div className="flex-shrink-0">
              {statusIcon}
            </div>
          )}

          {/* Password Toggle */}
          {isPasswordInput && showPasswordToggle && (
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200 focus:outline-none"
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Right Icon */}
          {rightIcon && !(isPasswordInput && showPasswordToggle) && (
            <div className="flex-shrink-0 text-gray-400">
              {rightIcon}
            </div>
          )}
        </div>
      </div>

      {/* Status Message */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            className={`mt-2 text-sm flex items-center gap-2 ${
              error ? 'text-red-600' : success ? 'text-green-600' : 'text-gray-600'
            }`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {statusIcon && (
              <div className="flex-shrink-0">
                {statusIcon}
              </div>
            )}
            <span>{statusMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

Input.displayName = 'Input';

// PropTypes for better development experience
Input.propTypes = {
  type: PropTypes.oneOf(['text', 'email', 'password', 'number', 'tel', 'url', 'search']),
  variant: PropTypes.oneOf(['default', 'filled', 'outlined']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  label: PropTypes.string,
  placeholder: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  error: PropTypes.string,
  success: PropTypes.string,
  helperText: PropTypes.string,
  leftIcon: PropTypes.node,
  rightIcon: PropTypes.node,
  showPasswordToggle: PropTypes.bool,
  className: PropTypes.string,
};

export default Input;

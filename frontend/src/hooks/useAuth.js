/**
 * Custom hook for authentication state management
 * Handles login, logout, token validation, and user session management
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from './useApi';

/**
 * Authentication hook for managing user sessions
 * @param {Object} config - Configuration object
 * @param {string} config.userType - Type of user ('admin', 'user', 'vendor')
 * @param {string} config.redirectPath - Path to redirect after login
 * @param {string} config.loginPath - Path to redirect after logout
 * @returns {Object} Authentication state and methods
 */
export const useAuth = (config = {}) => {
  const {
    userType = 'user',
    redirectPath = '/',
    loginPath = '/login',
  } = config;

  const navigate = useNavigate();
  const api = useApi();

  // State management
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Token management
  const tokenKey = useMemo(() => {
    switch (userType) {
      case 'admin':
        return 'adminToken';
      case 'vendor':
        return 'vendorToken';
      default:
        return 'userToken';
    }
  }, [userType]);

  const userDataKey = useMemo(() => {
    switch (userType) {
      case 'admin':
        return 'adminData';
      case 'vendor':
        return 'vendorData';
      default:
        return 'userData';
    }
  }, [userType]);

  /**
   * Get stored token from localStorage
   */
  const getStoredToken = useCallback(() => {
    try {
      return localStorage.getItem(tokenKey);
    } catch (error) {
      console.error('Error getting stored token:', error);
      return null;
    }
  }, [tokenKey]);

  /**
   * Get stored user data from localStorage
   */
  const getStoredUserData = useCallback(() => {
    try {
      const userData = localStorage.getItem(userDataKey);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting stored user data:', error);
      return null;
    }
  }, [userDataKey]);

  /**
   * Store token and user data in localStorage
   */
  const storeAuthData = useCallback((token, userData) => {
    try {
      localStorage.setItem(tokenKey, token);
      localStorage.setItem(userDataKey, JSON.stringify(userData));
    } catch (error) {
      console.error('Error storing auth data:', error);
      throw new Error('Failed to store authentication data');
    }
  }, [tokenKey, userDataKey]);

  /**
   * Clear stored authentication data
   */
  const clearStoredAuthData = useCallback(() => {
    try {
      localStorage.removeItem(tokenKey);
      localStorage.removeItem(userDataKey);
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  }, [tokenKey, userDataKey]);

  /**
   * Validate token with server
   */
  const validateToken = useCallback(async (token) => {
    try {
      const response = await api.get('/auth/validate', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.status === 'success';
    } catch (error) {
      console.error('Token validation failed:', error);
      return false;
    }
  }, [api]);

  /**
   * Initialize authentication state
   */
  const initializeAuth = useCallback(async (skipValidation = false) => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getStoredToken();
      const userData = getStoredUserData();

      if (!token || !userData) {
        setIsAuthenticated(false);
        setUser(null);
        return;
      }

      // Skip validation if we just logged in (token is fresh) or if explicitly requested
      if (skipValidation) {
        setUser(userData);
        setIsAuthenticated(true);
        return;
      }

      // For initial page load, just set the user without validation
      // Token validation will happen on the first API call that requires it
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Auth initialization error:', error);
      setError('Failed to initialize authentication');
      clearStoredAuthData();
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [getStoredToken, getStoredUserData, clearStoredAuthData]);

  /**
   * Login function
   */
  const login = useCallback(async (credentials) => {
    setIsLoading(true);
    setError(null);

    try {
      // For admin login, use the admin OTP verification endpoint
      let response;
      if (userType === 'admin' && credentials.otp) {
        response = await api.post('/admin/verify-otp', {
          email: credentials.email,
          otp: credentials.otp,
          sessionId: credentials.sessionId
        });
      } else {
        response = await api.post('/auth/login', credentials);
      }
      
      if (response.status === 'success') {
        // Handle different response structures for different user types
        let token, userData;
        
        if (userType === 'admin' && response.data.admin) {
          token = response.data.token;
          userData = response.data.admin;
        } else {
          token = response.data.token;
          userData = response.data.user;
        }
        
        // Store authentication data
        storeAuthData(token, userData);
        
        // Update state (skip validation since we just got a fresh token)
        setUser(userData);
        setIsAuthenticated(true);
        
        // Navigate to appropriate page
        navigate(redirectPath);
        
        return { success: true, user: userData };
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error) {
      const errorMessage = error.message || 'Login failed. Please try again.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [api, storeAuthData, navigate, redirectPath, userType]);

  /**
   * Logout function
   */
  const logout = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Call logout endpoint if authenticated
      if (isAuthenticated) {
        await api.post('/auth/logout');
      }
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with logout even if API call fails
    } finally {
      // Clear stored data and state
      clearStoredAuthData();
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
      
      // Navigate to login page
      navigate(loginPath);
    }
  }, [api, isAuthenticated, clearStoredAuthData, navigate, loginPath]);

  /**
   * Update user data
   */
  const updateUser = useCallback((updatedUserData) => {
    try {
      setUser(updatedUserData);
      storeAuthData(getStoredToken(), updatedUserData);
    } catch (error) {
      console.error('Error updating user data:', error);
      setError('Failed to update user data');
    }
  }, [storeAuthData, getStoredToken]);

  /**
   * Refresh authentication state
   */
  const refresh = useCallback(async () => {
    await initializeAuth(false);
  }, [initializeAuth]);

  /**
   * Check if user has specific permission
   */
  const hasPermission = useCallback((permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions.includes(permission);
  }, [user]);

  /**
   * Check if user has specific role
   */
  const hasRole = useCallback((role) => {
    if (!user) return false;
    return user.role === role;
  }, [user]);

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Initialize authentication on mount
  useEffect(() => {
    initializeAuth(false);
  }, [initializeAuth]);

  // Auto-refresh token periodically - disabled to prevent unnecessary API calls
  // Token validation will happen on API calls that require authentication
  // useEffect(() => {
  //   if (!isAuthenticated) return;

  //   const refreshInterval = setInterval(async () => {
  //     const token = getStoredToken();
  //     if (token) {
  //       const isValid = await validateToken(token);
  //       if (!isValid) {
  //         await logout();
  //       }
  //     }
  //   }, 5 * 60 * 1000); // Check every 5 minutes

  //   return () => clearInterval(refreshInterval);
  // }, [isAuthenticated, getStoredToken, validateToken, logout]);

  return {
    // State
    user,
    isAuthenticated,
    isLoading,
    error,
    
    // Methods
    login,
    logout,
    updateUser,
    refresh,
    clearError,
    
    // Utilities
    hasPermission,
    hasRole,
    
    // Computed values
    token: getStoredToken(),
    isAdmin: hasRole('admin'),
    isVendor: hasRole('vendor'),
    isUser: hasRole('user'),
  };
};

/**
 * Hook for admin authentication
 */
export const useAdminAuth = () => {
  return useAuth({
    userType: 'admin',
    redirectPath: '/admin/dashboard',
    loginPath: '/adminlogin',
  });
};

/**
 * Hook for vendor authentication
 */
export const useVendorAuth = () => {
  return useAuth({
    userType: 'vendor',
    redirectPath: '/vendor/dashboard',
    loginPath: '/vendor-login',
  });
};

/**
 * Hook for user authentication
 */
export const useUserAuth = () => {
  return useAuth({
    userType: 'user',
    redirectPath: '/dashboard',
    loginPath: '/login',
  });
};

export default useAuth;

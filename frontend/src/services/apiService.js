/**
 * API Service Layer
 * Centralized service for all API calls with proper error handling and response formatting
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import { useApi, useAuthenticatedApi } from '../hooks/useApi';

/**
 * Base API service class
 */
class ApiService {
  constructor() {
    // In production, use empty string to call redirects directly
    // In development, use localhost backend
    this.baseURL = process.env.REACT_APP_ENVIRONMENT === 'production' 
      ? '' 
      : (process.env.REACT_APP_API_URL || 'http://localhost:5001/api');
  }

  /**
   * Get authentication headers
   */
  getAuthHeaders() {
    const token = localStorage.getItem('adminToken') || 
                  localStorage.getItem('userToken') || 
                  localStorage.getItem('vendorToken');
    
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  /**
   * Make authenticated request
   */
  async makeRequest(url, options = {}) {
    const authHeaders = this.getAuthHeaders();
    
    // Check if we're in development mode (using local backend)
    const isDevelopment = this.baseURL.includes('localhost') || this.baseURL.includes('127.0.0.1');
    
    let fullUrl;
    if (isDevelopment) {
      // For local development, use the original URL format
      if (url.startsWith('/')) {
        fullUrl = `${this.baseURL}${url}`;
      } else {
        fullUrl = `${this.baseURL}/${url}`;
      }
    } else {
      // For production (Netlify), use redirects directly
      if (url.startsWith('/')) {
        fullUrl = url;
      } else {
        fullUrl = `/${url}`;
      }
    }
    
    console.log('Making request to:', fullUrl); // Debug log
    console.log('Base URL:', this.baseURL); // Debug log
    console.log('Original URL:', url); // Debug log
    
    const response = await fetch(fullUrl, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * GET request
   */
  async get(url, options = {}) {
    return this.makeRequest(url, { ...options, method: 'GET' });
  }

  /**
   * POST request
   */
  async post(url, data, options = {}) {
    return this.makeRequest(url, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * PUT request
   */
  async put(url, data, options = {}) {
    return this.makeRequest(url, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * PATCH request
   */
  async patch(url, data, options = {}) {
    return this.makeRequest(url, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  /**
   * DELETE request
   */
  async delete(url, options = {}) {
    return this.makeRequest(url, { ...options, method: 'DELETE' });
  }
}

// Create singleton instance
const apiService = new ApiService();

/**
 * Authentication Service
 */
export const authService = {
  /**
   * Admin OTP request
   */
  async requestAdminOTP(email) {
    return apiService.post('/admin/request-otp', { email });
  },

  /**
   * Admin OTP verification
   */
  async verifyAdminOTP(email, otp, sessionId) {
    return apiService.post('/admin/verify-otp', { email, otp, sessionId });
  },

  /**
   * Admin logout
   */
  async adminLogout() {
    return apiService.post('/admin/logout');
  },

  /**
   * Get admin profile
   */
  async getAdminProfile() {
    return apiService.get('/admin/profile');
  },

  /**
   * User login
   */
  async userLogin(credentials) {
    return apiService.post('/auth/login', credentials);
  },

  /**
   * User registration
   */
  async userRegister(userData) {
    return apiService.post('/auth/register', userData);
  },

  /**
   * Vendor login
   */
  async vendorLogin(credentials) {
    return apiService.post('/vendors/login', credentials);
  },

  /**
   * Vendor registration
   */
  async vendorRegister(vendorData) {
    return apiService.post('/vendors/register', vendorData);
  },

  /**
   * Validate token
   */
  async validateToken() {
    return apiService.get('/auth/validate');
  },
};

/**
 * Admin Service
 */
export const adminService = {
  /**
   * Get dashboard stats
   */
  async getDashboardStats() {
    return apiService.get('/admin/dashboard/stats');
  },

  /**
   * Get all users
   */
  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/admin/users${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get all vendors
   */
  async getVendors(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/admin/vendors${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Update vendor status
   */
  async updateVendorStatus(vendorId, status) {
    return apiService.patch(`/admin/vendors/${vendorId}/status`, { status });
  },

  /**
   * Get system health
   */
  async getSystemHealth() {
    return apiService.get('/admin/system/health');
  },

  /**
   * Test email configuration
   */
  async testEmail(testEmail) {
    return apiService.post('/admin/test-email', { testEmail });
  },
};

/**
 * User Service
 */
export const userService = {
  /**
   * Get user profile
   */
  async getProfile() {
    return apiService.get('/users/profile');
  },

  /**
   * Update user profile
   */
  async updateProfile(userData) {
    return apiService.put('/users/profile', userData);
  },

  /**
   * Get user bookings
   */
  async getBookings(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/users/bookings${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Create booking
   */
  async createBooking(bookingData) {
    return apiService.post('/users/bookings', bookingData);
  },

  /**
   * Cancel booking
   */
  async cancelBooking(bookingId) {
    return apiService.patch(`/users/bookings/${bookingId}/cancel`);
  },
};

/**
 * Vendor Service
 */
export const vendorService = {
  /**
   * Get vendor profile
   */
  async getProfile() {
    return apiService.get('/vendors/profile');
  },

  /**
   * Update vendor profile
   */
  async updateProfile(vendorData) {
    return apiService.put('/vendors/profile', vendorData);
  },

  /**
   * Get vendor bookings
   */
  async getBookings(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/vendors/bookings${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Update booking status
   */
  async updateBookingStatus(bookingId, status) {
    return apiService.patch(`/vendors/bookings/${bookingId}/status`, { status });
  },
};

/**
 * Service Service (for service categories)
 */
export const serviceService = {
  /**
   * Get all services
   */
  async getServices(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return apiService.get(`/services${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get service by ID
   */
  async getServiceById(serviceId) {
    return apiService.get(`/services/${serviceId}`);
  },

  /**
   * Search services
   */
  async searchServices(query, location) {
    return apiService.get('/services/search', {
      params: { query, location },
    });
  },
};

/**
 * Utility functions
 */
export const apiUtils = {
  /**
   * Handle API errors consistently
   */
  handleError(error) {
    console.error('API Error:', error);
    
    if (error.message.includes('401')) {
      // Unauthorized - redirect to login
      localStorage.clear();
      window.location.href = '/login';
    } else if (error.message.includes('403')) {
      // Forbidden
      throw new Error('You do not have permission to perform this action');
    } else if (error.message.includes('404')) {
      // Not found
      throw new Error('The requested resource was not found');
    } else if (error.message.includes('500')) {
      // Server error
      throw new Error('Server error. Please try again later');
    } else {
      // Generic error
      throw new Error(error.message || 'An unexpected error occurred');
    }
  },

  /**
   * Format API response
   */
  formatResponse(response) {
    if (response.status === 'success') {
      return response.data;
    } else {
      throw new Error(response.message || 'Request failed');
    }
  },

  /**
   * Create query string from object
   */
  createQueryString(params) {
    const filteredParams = Object.entries(params)
      .filter(([_, value]) => value !== null && value !== undefined && value !== '')
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
    
    return new URLSearchParams(filteredParams).toString();
  },
};

// Export default API service instance
export default apiService;

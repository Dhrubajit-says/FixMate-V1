/**
 * Custom hook for API calls with loading states, error handling, and caching
 * Provides a consistent interface for all API operations
 * 
 * @author FixMate Team
 * @version 1.0.0
 */

import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Custom hook for handling API calls with built-in loading states and error handling
 * @param {Object} config - Configuration object
 * @param {string} config.baseURL - Base URL for API calls
 * @param {Object} config.defaultHeaders - Default headers for all requests
 * @param {number} config.timeout - Request timeout in milliseconds
 * @param {boolean} config.enableCache - Whether to enable response caching
 * @param {number} config.cacheTimeout - Cache timeout in milliseconds
 * @returns {Object} API utilities and state
 */
export const useApi = (config = {}) => {
  const {
    baseURL = process.env.REACT_APP_ENVIRONMENT === 'production' 
      ? '' 
      : (process.env.REACT_APP_API_URL || 'http://localhost:5001/api'),
    defaultHeaders = {
      'Content-Type': 'application/json',
    },
    timeout = 30000,
    enableCache = false,
    cacheTimeout = 300000, // 5 minutes
  } = config;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const cacheRef = useRef(new Map());
  const abortControllerRef = useRef(null);

  /**
   * Clear cache entries that have expired
   */
  const clearExpiredCache = useCallback(() => {
    const now = Date.now();
    for (const [key, value] of cacheRef.current.entries()) {
      if (now - value.timestamp > cacheTimeout) {
        cacheRef.current.delete(key);
      }
    }
  }, [cacheTimeout]);

  /**
   * Generate cache key from URL and options
   */
  const generateCacheKey = useCallback((url, options) => {
    const method = options?.method || 'GET';
    const body = options?.body ? JSON.stringify(options.body) : '';
    return `${method}:${url}:${body}`;
  }, []);

  /**
   * Make HTTP request with timeout and abort controller
   */
  const makeRequest = useCallback(async (url, options = {}) => {
    // Clear expired cache entries
    if (enableCache) {
      clearExpiredCache();
    }

    // Create abort controller for this request
    abortControllerRef.current = new AbortController();
    const timeoutId = setTimeout(() => {
      abortControllerRef.current?.abort();
    }, timeout);

    try {
      // Check if we're in development mode (using local backend)
      const isDevelopment = baseURL.includes('localhost') || baseURL.includes('127.0.0.1');
      
      let fullUrl;
      if (isDevelopment) {
        // For local development, use the original URL format
        fullUrl = url.startsWith('http') ? url : `${baseURL}${url}`;
      } else {
        // For production (Netlify), use redirects directly
        if (url.startsWith('/')) {
          fullUrl = url;
        } else {
          fullUrl = `/${url}`;
        }
      }
      
      const requestOptions = {
        ...options,
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
        signal: abortControllerRef.current.signal,
      };

      // Check cache for GET requests
      if (enableCache && options.method === 'GET') {
        const cacheKey = generateCacheKey(url, options);
        const cachedResponse = cacheRef.current.get(cacheKey);
        
        if (cachedResponse && Date.now() - cachedResponse.timestamp < cacheTimeout) {
          clearTimeout(timeoutId);
          return cachedResponse.data;
        }
      }

      const response = await fetch(fullUrl, requestOptions);
      clearTimeout(timeoutId);

      // Handle non-2xx responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Cache successful GET responses
      if (enableCache && options.method === 'GET') {
        const cacheKey = generateCacheKey(url, options);
        cacheRef.current.set(cacheKey, {
          data,
          timestamp: Date.now(),
        });
      }

      return data;
    } catch (err) {
      clearTimeout(timeoutId);
      
      if (err.name === 'AbortError') {
        throw new Error('Request timeout - please try again');
      }
      
      throw err;
    }
  }, [baseURL, defaultHeaders, timeout, enableCache, clearExpiredCache, generateCacheKey, cacheTimeout]);

  /**
   * Generic API call function
   */
  const apiCall = useCallback(async (url, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      const result = await makeRequest(url, options);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'An unexpected error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [makeRequest]);

  /**
   * GET request
   */
  const get = useCallback((url, options = {}) => {
    return apiCall(url, { ...options, method: 'GET' });
  }, [apiCall]);

  /**
   * POST request
   */
  const post = useCallback((url, data, options = {}) => {
    return apiCall(url, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }, [apiCall]);

  /**
   * PUT request
   */
  const put = useCallback((url, data, options = {}) => {
    return apiCall(url, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }, [apiCall]);

  /**
   * PATCH request
   */
  const patch = useCallback((url, data, options = {}) => {
    return apiCall(url, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }, [apiCall]);

  /**
   * DELETE request
   */
  const del = useCallback((url, options = {}) => {
    return apiCall(url, { ...options, method: 'DELETE' });
  }, [apiCall]);

  /**
   * Clear all cached data
   */
  const clearCache = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  /**
   * Abort current request
   */
  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  /**
   * Reset error state
   */
  const resetError = useCallback(() => {
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    // State
    loading,
    error,
    
    // Methods
    get,
    post,
    put,
    patch,
    delete: del,
    
    // Utilities
    clearCache,
    abort,
    resetError,
  };
};

/**
 * Hook for authenticated API calls
 * Automatically includes authorization headers
 */
export const useAuthenticatedApi = (config = {}) => {
  const api = useApi(config);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('userToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const authenticatedApiCall = useCallback(async (url, options = {}) => {
    const authHeaders = getAuthHeaders();
    return api.apiCall(url, {
      ...options,
      headers: {
        ...options.headers,
        ...authHeaders,
      },
    });
  }, [api, getAuthHeaders]);

  return {
    ...api,
    apiCall: authenticatedApiCall,
    get: (url, options = {}) => authenticatedApiCall(url, { ...options, method: 'GET' }),
    post: (url, data, options = {}) => authenticatedApiCall(url, { ...options, method: 'POST', body: JSON.stringify(data) }),
    put: (url, data, options = {}) => authenticatedApiCall(url, { ...options, method: 'PUT', body: JSON.stringify(data) }),
    patch: (url, data, options = {}) => authenticatedApiCall(url, { ...options, method: 'PATCH', body: JSON.stringify(data) }),
    delete: (url, options = {}) => authenticatedApiCall(url, { ...options, method: 'DELETE' }),
  };
};

export default useApi;

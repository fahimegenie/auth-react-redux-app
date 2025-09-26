import axiosInstance from './axiosConfig';
import { getErrorMessage, showErrorNotification } from './errorHandler';
import API_ENDPOINTS from './apiEndpoints';

// Store instance to be set from outside (from your Redux store)
let reduxStore = null;

// Initialize the Redux store reference
export const setReduxStore = (store) => {
  reduxStore = store;
};

// Token management utilities with Redux priority
const tokenManager = {
  getToken: () => {
    try {
      // First try to get token from Redux store
      if (reduxStore) {
        const state = reduxStore.getState();
        // Adjust this path according to your Redux state structure
        const tokenFromRedux = state?.auth?.token || 
                              state?.user?.token || 
                              state?.authToken;
        
        if (tokenFromRedux) {
          return tokenFromRedux;
        }
      }
      
      // Fallback to localStorage if Redux doesn't have token
      const tokenFromStorage = localStorage.getItem('auth_token');
      return tokenFromStorage && tokenFromStorage !== "undefined" ? tokenFromStorage : null;
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  },

  getRefreshToken: () => {
    try {
      // First try Redux store
      if (reduxStore) {
        const state = reduxStore.getState();
        const refreshTokenFromRedux = state?.auth?.refreshToken || 
                                     state?.user?.refreshToken || 
                                     state?.refreshToken;
        
        if (refreshTokenFromRedux) {
          return refreshTokenFromRedux;
        }
      }
      
      // Fallback to localStorage
      const refreshTokenFromStorage = localStorage.getItem('refresh_token');
      return refreshTokenFromStorage && refreshTokenFromStorage !== "undefined" ? refreshTokenFromStorage : null;
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  },

  // Optional: Sync function to update both Redux and localStorage
  setToken: (token) => {
    try {
      // Update localStorage
      localStorage.setItem('auth_token', token);
      
      // If you have a Redux action to update token, dispatch it here
      if (reduxStore && token) {
        // You'll need to import your auth actions or define this dispatch
        // reduxStore.dispatch({ type: 'SET_AUTH_TOKEN', payload: token });
      }
    } catch (error) {
      console.error('Error setting auth token:', error);
    }
  },

  clearTokens: () => {
    try {
      // Clear localStorage
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      
      // Clear Redux state if needed
      if (reduxStore) {
        // reduxStore.dispatch({ type: 'CLEAR_AUTH_TOKEN' });
      }
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }
};

// Check if user is authenticated (using Redux first)
export const isAuthenticated = () => {
  return !!tokenManager.getToken();
};

// Generic API call function with auth support
export const apiCall = async (method, url, data = null, config = {}, requiresAuth = false) => {
  try {
    // Ensure headers are always initialized
    const requestConfig = {
      ...config,
      headers: {
        ...config.headers,
      }
    };

    // Add authorization header if required
    if (requiresAuth) {
      let token = tokenManager.getToken();
      if (token) {
        token = token.replace(/^"(.*)"$/, '$1'); // Clean the token
        requestConfig.headers['Authorization'] = `Bearer ${token}`;
      } else {
        return {
          success: false,
          error: 'Authentication token not found',
          status: 401,
          data: null
        };
      }
    }

    // Make the request
    const response = await axiosInstance({
      method,
      url,
      data,
      ...requestConfig,
    });

    return {
      success: true,
      data: response.data,
      status: response.status,
    };
  } catch (error) {
    const errorMessage = error.response ? getErrorMessage(error) : 'Unknown error occurred';

    // Handle 401 Unauthorized and auto-logout
    if (error.response?.status === 401 && requiresAuth) {
      tokenManager.clearTokens();
      if (reduxStore) {
        reduxStore.dispatch({ type: 'AUTH_LOGOUT' });
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('unauthorized'));
      }
    }

    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
    };
  }
};
// Authenticated API call with automatic token handling
export const authenticatedApiCall = async (method, url, data = null, config = {}) => {
  let token = tokenManager.getToken();
  
  if (!token) {
    return {
      success: false,
      error: 'Authentication required',
      status: 401,
      data: null
    };
  }

  // if (typeof token === 'string') {
    token = token.replace(/^"(.*)"$/, '$1');
  // }

  console.log('`Bearer ${token}` ========= ', `Bearer ${token}`);

  return await apiCall(method, url, data, {
    ...config,
    headers: {
      ...config.headers,
      'Authorization': `Bearer ${token}`
    }
  }, false); // Don't use requiresAuth flag since we're handling auth manually
};

// Auth service
export const authService = {
  // Login with actual API
  login: async (credentials) => {
    const result = await apiCall('post', API_ENDPOINTS.AUTH.LOGIN, credentials);
    
    if (result.success && result.data) {
      // Extract user and token from the response data
      const { user, token, refresh_token, expires_at } = result.data.data;
      
      if (token) {
        tokenManager.setToken(token);
        
        // Store refresh token if provided
        if (refresh_token) {
          localStorage.setItem('refresh_token', refresh_token);
        }
        
        // Store expiration if needed
        if (expires_at) {
          localStorage.setItem('token_expires_at', expires_at);
        }
        
        // Dispatch login success to Redux if store is available
        if (reduxStore && user) {
          reduxStore.dispatch({ 
            type: 'LOGIN_SUCCESS', 
            payload: { 
              user: user, 
              token: token,
              refreshToken: refresh_token,
              expiresAt: expires_at
            } 
          });
        }
      }
    }
    
    return result.data;
  },

  // Register with actual API
  register: async (userData) => {
    const result = await apiCall('post', API_ENDPOINTS.AUTH.REGISTER, userData);
    
    // Auto-login after successful registration if token is provided
    if (result.success && result.data.token) {
      tokenManager.setToken(result.data.token);
      
      if (result.data.refresh_token) {
        localStorage.setItem('refresh_token', result.data.refresh_token);
      }
      
      if (reduxStore && result.data.user) {
        reduxStore.dispatch({ 
          type: 'REGISTER_SUCCESS', 
          payload: { 
            user: result.data.user, 
            token: result.data.token,
            refreshToken: result.data.refresh_token 
          } 
        });
      }
    }
    
    return result;
  },

  // Social login
  socialLogin: async (provider, socialData) => {
    const result = await apiCall('post', API_ENDPOINTS.AUTH.SOCIAL_LOGIN(provider), socialData);
    
    if (result.success && result.data.token) {
      tokenManager.setToken(result.data.token);
      
      if (result.data.refresh_token) {
        localStorage.setItem('refresh_token', result.data.refresh_token);
      }
      
      if (reduxStore && result.data.user) {
        reduxStore.dispatch({ 
          type: 'SOCIAL_LOGIN_SUCCESS', 
          payload: { 
            user: result.data.user, 
            token: result.data.token,
            refreshToken: result.data.refresh_token 
          } 
        });
      }
    }
    
    return result;
  },

  // Forgot password - Send OTP
  sendOtp: async (email) => {
    return await apiCall('post', API_ENDPOINTS.AUTH.FORGOT_PASSWORD.SEND_OTP, { email });
  },

  // Forgot password - Verify OTP
  verifyOtp: async (email, otp) => {
    return await apiCall('post', API_ENDPOINTS.AUTH.FORGOT_PASSWORD.VERIFY_OTP, { email, otp });
  },

  // Forgot password - Reset password
  resetPassword: async (resetData) => {
    return await apiCall('post', API_ENDPOINTS.AUTH.FORGOT_PASSWORD.RESET_PASSWORD, resetData);
  },

  // Forgot password - Resend OTP
  resendOtp: async (email) => {
    return await apiCall('post', API_ENDPOINTS.AUTH.FORGOT_PASSWORD.RESEND_OTP, { email });
  },

  // Logout (requires authentication)
  logout: async () => {
    const result = await authenticatedApiCall('post', API_ENDPOINTS.AUTH.LOGOUT);
    
    // Clear tokens regardless of API call success
    tokenManager.clearTokens();
    
    // Dispatch logout action to Redux
    if (reduxStore) {
      reduxStore.dispatch({ type: 'LOGOUT' });
    }
    
    return result;
  },

  // Get user profile (requires authentication)
  getProfile: async () => {
    const result = await authenticatedApiCall('get', API_ENDPOINTS.AUTH.PROFILE);
    
    // Update Redux store with fresh user data
    if (result.success && result.data.user && reduxStore) {
      reduxStore.dispatch({ 
        type: 'UPDATE_USER_PROFILE', 
        payload: result.data.user 
      });
    }
    
    return result;
  },

  // Update user profile (requires authentication)
  updateProfile: async (profileData) => {
    const result = await authenticatedApiCall('post', API_ENDPOINTS.AUTH.PROFILE, profileData);
    // Update Redux store with updated user data
    if (result.success && result.data.user && reduxStore) {
      reduxStore.dispatch({ 
        type: 'UPDATE_USER_PROFILE', 
        payload: result.data.user 
      });
    }
    
    return result;
  },

  // Check if user is authenticated (using Redux first)
  isAuthenticated: () => {
    return isAuthenticated();
  },

  // Get current token (from Redux first, then localStorage)
  getToken: () => {
    return tokenManager.getToken();
  },

  // Clear authentication data
  clearAuth: () => {
    tokenManager.clearTokens();
    if (reduxStore) {
      reduxStore.dispatch({ type: 'CLEAR_AUTH' });
    }
  }
};

// Payment service (requires authentication)
export const paymentService = {
  // Create Stripe checkout session
  createCheckoutSession: async (checkoutData) => {
    return await authenticatedApiCall('post', API_ENDPOINTS.PAYMENTS.CREATE_CHECKOUT_SESSION, checkoutData);
  },
};

// Ebooks service
export const ebookService = {
  // Submit ebook form (public endpoint)
  submitForm: async (formData) => {
    return await apiCall('post', API_ENDPOINTS.EBOOKS.SUBMIT_FORM, formData);
  },

  // Get ebook contacts (requires authentication)
  getContacts: async () => {
    return await authenticatedApiCall('get', API_ENDPOINTS.EBOOKS.GET_CONTACTS);
  },
};

// Mock auth service for demo (optional - fallback)
export const mockAuthService = {
  login: async (credentials) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (credentials.email === 'demo@example.com' && credentials.password === 'password') {
      const mockResponse = {
        user: { id: 1, name: 'Demo User', email: credentials.email },
        token: 'mock-jwt-token-here',
        refresh_token: 'mock-refresh-token-here'
      };
      
      // Store token
      tokenManager.setToken(mockResponse.token);
      localStorage.setItem('refresh_token', mockResponse.refresh_token);
      
      // Update Redux store if available
      if (reduxStore) {
        reduxStore.dispatch({ 
          type: 'LOGIN_SUCCESS', 
          payload: mockResponse 
        });
      }
      
      return {
        success: true,
        data: mockResponse,
        status: 200,
      };
    } else {
      return {
        success: false,
        error: 'Invalid credentials',
        status: 401,
      };
    }
  },
  
  register: async (userData) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockResponse = { 
      user: userData, 
      token: 'mock-jwt-token',
      refresh_token: 'mock-refresh-token'
    };
    
    tokenManager.setToken(mockResponse.token);
    localStorage.setItem('refresh_token', mockResponse.refresh_token);
    
    if (reduxStore) {
      reduxStore.dispatch({ 
        type: 'REGISTER_SUCCESS', 
        payload: mockResponse 
      });
    }
    
    return {
      success: true,
      data: mockResponse,
      status: 201,
    };
  },

  logout: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    tokenManager.clearTokens();
    
    if (reduxStore) {
      reduxStore.dispatch({ type: 'LOGOUT' });
    }
    
    return {
      success: true,
      data: { message: 'Logged out successfully' },
      status: 200,
    };
  },

  getProfile: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if user is authenticated using Redux-first approach
    if (!isAuthenticated()) {
      return {
        success: false,
        error: 'Authentication required',
        status: 401,
      };
    }
    
    const profileData = { 
      user: { 
        id: 1, 
        name: 'Demo User', 
        email: 'demo@example.com',
        avatar: null,
        created_at: '2023-01-01T00:00:00.000Z'
      } 
    };
    
    // Update Redux store with profile data
    if (reduxStore) {
      reduxStore.dispatch({ 
        type: 'UPDATE_USER_PROFILE', 
        payload: profileData.user 
      });
    }
    
    return {
      success: true,
      data: profileData,
      status: 200,
    };
  },
};

// Post service using JSONPlaceholder
export const postService = {
  getPosts: async (params = {}) => {
    return await apiCall('get', API_ENDPOINTS.POSTS.GET_POSTS, null, { params });
  },
  
  getPost: async (id) => {
    return await apiCall('get', API_ENDPOINTS.POSTS.GET_POST(id));
  },
  
  createPost: async (postData) => {
    return await authenticatedApiCall('post', API_ENDPOINTS.POSTS.CREATE_POST, postData);
  },
  
  updatePost: async (id, postData) => {
    return await authenticatedApiCall('put', API_ENDPOINTS.POSTS.UPDATE_POST(id), postData);
  },
  
  deletePost: async (id) => {
    return await authenticatedApiCall('delete', API_ENDPOINTS.POSTS.DELETE_POST(id));
  },
};

// User service
export const userService = {
  getUsers: async () => {
    return await authenticatedApiCall('get', API_ENDPOINTS.USERS.GET_USERS);
  },
  
  getUser: async (id) => {
    return await authenticatedApiCall('get', API_ENDPOINTS.USERS.GET_USER(id));
  },
};

// Export all services
export default {
  apiCall,
  authenticatedApiCall,
  authService,
  paymentService,
  ebookService,
  mockAuthService,
  postService,
  userService,
  setReduxStore,
  isAuthenticated,
  tokenManager,
};
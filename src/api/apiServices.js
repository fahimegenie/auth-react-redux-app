import axiosInstance from './axiosConfig';
import { getErrorMessage, showErrorNotification } from './errorHandler';
import API_ENDPOINTS from './apiEndpoints';

// Generic API call function
export const apiCall = async (method, url, data = null, config = {}) => {
  try {
    const response = await axiosInstance({
      method,
      url,
      data,
      ...config,
    });
    
    return {
      success: true,
      data: response.data,
      status: response.status,
    };
  } catch (error) {
    const errorMessage = getErrorMessage(error);
    
    return {
      success: false,
      error: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
    };
  }
};

// Mock auth service for demo
export const authService = {
  login: async (credentials) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock validation
    if (credentials.email === 'demo@example.com' && credentials.password === 'password') {
      const mockResponse = {
        user: { id: 1, name: 'Demo User', email: credentials.email },
        token: 'mock-jwt-token-here',
      };
      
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
    return {
      success: true,
      data: { user: userData, token: 'mock-jwt-token' },
      status: 201,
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
    return await apiCall('post', API_ENDPOINTS.POSTS.CREATE_POST, postData);
  },
  
  updatePost: async (id, postData) => {
    return await apiCall('put', API_ENDPOINTS.POSTS.UPDATE_POST(id), postData);
  },
  
  deletePost: async (id) => {
    return await apiCall('delete', API_ENDPOINTS.POSTS.DELETE_POST(id));
  },
};

// User service
export const userService = {
  getUsers: async () => {
    return await apiCall('get', API_ENDPOINTS.USERS.GET_USERS);
  },
  
  getUser: async (id) => {
    return await apiCall('get', API_ENDPOINTS.USERS.GET_USER(id));
  },
};

export default {
  apiCall,
  authService,
  postService,
  userService,
};
import { toast } from 'react-hot-toast';

// Error types
export const ERROR_TYPES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  CLIENT_ERROR: 'CLIENT_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

// Error messages mapping
export const ERROR_MESSAGES = {
  [ERROR_TYPES.NETWORK_ERROR]: 'Network error. Please check your internet connection.',
  [ERROR_TYPES.TIMEOUT_ERROR]: 'Request timeout. Please try again.',
  [ERROR_TYPES.SERVER_ERROR]: 'Server error. Please try again later.',
  [ERROR_TYPES.CLIENT_ERROR]: 'Client error. Please check your request.',
  [ERROR_TYPES.UNAUTHORIZED]: 'Unauthorized access. Please login again.',
  [ERROR_TYPES.FORBIDDEN]: 'Access forbidden. You don\'t have permission.',
  [ERROR_TYPES.NOT_FOUND]: 'Resource not found.',
  [ERROR_TYPES.VALIDATION_ERROR]: 'Validation failed. Please check your input.',
  [ERROR_TYPES.UNKNOWN_ERROR]: 'An unknown error occurred.',
};

// Extract error message from axios error
export const getErrorMessage = (error) => {
  if (!error) return ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];
  
  if (error.response) {
    // Server responded with error status
    const status = error.response.status;
    const data = error.response.data;
    
    switch (status) {
      case 400:
        return data.message || ERROR_MESSAGES[ERROR_TYPES.VALIDATION_ERROR];
      case 401:
        return data.message || ERROR_MESSAGES[ERROR_TYPES.UNAUTHORIZED];
      case 403:
        return data.message || ERROR_MESSAGES[ERROR_TYPES.FORBIDDEN];
      case 404:
        return data.message || ERROR_MESSAGES[ERROR_TYPES.NOT_FOUND];
      case 500:
        return data.message || ERROR_MESSAGES[ERROR_TYPES.SERVER_ERROR];
      default:
        return data.message || ERROR_MESSAGES[ERROR_TYPES.SERVER_ERROR];
    }
  } else if (error.request) {
    // Request made but no response received
    if (error.code === 'ECONNABORTED') {
      return ERROR_MESSAGES[ERROR_TYPES.TIMEOUT_ERROR];
    }
    return ERROR_MESSAGES[ERROR_TYPES.NETWORK_ERROR];
  } else {
    // Something happened in setting up the request
    return error.message || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];
  }
};

// Show error notification
export const showErrorNotification = (message) => {
  toast.error(message || 'Something went wrong!');
};

// Show success notification
export const showSuccessNotification = (message) => {
  toast.success(message || 'Operation successful!');
};

export default {
  getErrorMessage,
  showErrorNotification,
  showSuccessNotification,
  ERROR_TYPES,
  ERROR_MESSAGES,
};
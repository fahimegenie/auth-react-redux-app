import { toast } from 'react-hot-toast';

// Error types
export const ERROR_TYPES = {
  // Network related errors
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  CONNECTION_ABORTED: 'CONNECTION_ABORTED',
  
  // HTTP Client Errors (4xx)
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  PAYMENT_REQUIRED: 'PAYMENT_REQUIRED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  METHOD_NOT_ALLOWED: 'METHOD_NOT_ALLOWED',
  NOT_ACCEPTABLE: 'NOT_ACCEPTABLE',
  CONFLICT: 'CONFLICT',
  GONE: 'GONE',
  UNPROCESSABLE_ENTITY: 'UNPROCESSABLE_ENTITY',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  
  // HTTP Server Errors (5xx)
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  NOT_IMPLEMENTED: 'NOT_IMPLEMENTED',
  BAD_GATEWAY: 'BAD_GATEWAY',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  GATEWAY_TIMEOUT: 'GATEWAY_TIMEOUT',
  
  // Application specific errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  MAINTENANCE_MODE: 'MAINTENANCE_MODE',
  
  // Client side errors
  CLIENT_ERROR: 'CLIENT_ERROR',
  REQUEST_ERROR: 'REQUEST_ERROR',
  
  // Unknown errors
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

// Error messages mapping
export const ERROR_MESSAGES = {
  // Network errors
  [ERROR_TYPES.NETWORK_ERROR]: 'Network error. Please check your internet connection.',
  [ERROR_TYPES.TIMEOUT_ERROR]: 'Request timeout. Please try again.',
  [ERROR_TYPES.CONNECTION_ABORTED]: 'Connection aborted. Please try again.',
  
  // 4xx Client Errors
  [ERROR_TYPES.BAD_REQUEST]: 'Bad request. Please check your input.',
  [ERROR_TYPES.UNAUTHORIZED]: 'Unauthorized access. Please login again.',
  [ERROR_TYPES.PAYMENT_REQUIRED]: 'Payment required to access this resource.',
  [ERROR_TYPES.FORBIDDEN]: 'Access forbidden. You don\'t have permission.',
  [ERROR_TYPES.NOT_FOUND]: 'Resource not found.',
  [ERROR_TYPES.METHOD_NOT_ALLOWED]: 'Method not allowed for this resource.',
  [ERROR_TYPES.NOT_ACCEPTABLE]: 'Request not acceptable.',
  [ERROR_TYPES.CONFLICT]: 'Resource conflict occurred.',
  [ERROR_TYPES.GONE]: 'Resource is no longer available.',
  [ERROR_TYPES.UNPROCESSABLE_ENTITY]: 'Unprocessable entity. Please check your data.',
  [ERROR_TYPES.TOO_MANY_REQUESTS]: 'Too many requests. Please try again later.',
  
  // 5xx Server Errors
  [ERROR_TYPES.INTERNAL_SERVER_ERROR]: 'Internal server error. Please try again later.',
  [ERROR_TYPES.NOT_IMPLEMENTED]: 'Feature not implemented yet.',
  [ERROR_TYPES.BAD_GATEWAY]: 'Bad gateway error. Please try again.',
  [ERROR_TYPES.SERVICE_UNAVAILABLE]: 'Service temporarily unavailable.',
  [ERROR_TYPES.GATEWAY_TIMEOUT]: 'Gateway timeout. Please try again.',
  
  // Application errors
  [ERROR_TYPES.VALIDATION_ERROR]: 'Validation failed. Please check your input.',
  [ERROR_TYPES.AUTHENTICATION_ERROR]: 'Authentication failed. Please login again.',
  [ERROR_TYPES.AUTHORIZATION_ERROR]: 'Authorization failed. Insufficient permissions.',
  [ERROR_TYPES.RATE_LIMIT_EXCEEDED]: 'Rate limit exceeded. Please slow down.',
  [ERROR_TYPES.MAINTENANCE_MODE]: 'System under maintenance. Please try again later.',
  
  // Client errors
  [ERROR_TYPES.CLIENT_ERROR]: 'Client error. Please check your request.',
  [ERROR_TYPES.REQUEST_ERROR]: 'Request setup error. Please try again.',
  
  // Unknown error
  [ERROR_TYPES.UNKNOWN_ERROR]: 'An unknown error occurred. Please try again.',
};

// HTTP Status Code to Error Type mapping
export const STATUS_CODE_TO_ERROR_TYPE = {
  // 4xx Client Errors
  400: ERROR_TYPES.BAD_REQUEST,
  401: ERROR_TYPES.UNAUTHORIZED,
  402: ERROR_TYPES.PAYMENT_REQUIRED,
  403: ERROR_TYPES.FORBIDDEN,
  404: ERROR_TYPES.NOT_FOUND,
  405: ERROR_TYPES.METHOD_NOT_ALLOWED,
  406: ERROR_TYPES.NOT_ACCEPTABLE,
  409: ERROR_TYPES.CONFLICT,
  410: ERROR_TYPES.GONE,
  422: ERROR_TYPES.UNPROCESSABLE_ENTITY,
  429: ERROR_TYPES.TOO_MANY_REQUESTS,
  
  // 5xx Server Errors
  500: ERROR_TYPES.INTERNAL_SERVER_ERROR,
  501: ERROR_TYPES.NOT_IMPLEMENTED,
  502: ERROR_TYPES.BAD_GATEWAY,
  503: ERROR_TYPES.SERVICE_UNAVAILABLE,
  504: ERROR_TYPES.GATEWAY_TIMEOUT,
};

// Extract error message from axios error with detailed handling
export const getErrorMessage = (error, customMessages = {}) => {
  if (!error) {
    return customMessages[ERROR_TYPES.UNKNOWN_ERROR] || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];
  }
  
  // Check if it's an axios error with response
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;
    
    // Get the error type based on status code
    const errorType = STATUS_CODE_TO_ERROR_TYPE[status] || ERROR_TYPES.UNKNOWN_ERROR;
    
    // Priority: custom message > server message > default message
    if (customMessages[errorType]) {
      return customMessages[errorType];
    }
    
    // Try to extract message from server response
    if (data) {
      if (typeof data === 'string') {
        return data;
      }
      if (data.message) {
        return data.message;
      }
      if (data.error) {
        return data.error;
      }
      if (data.errors && Array.isArray(data.errors)) {
        return data.errors.map(err => err.message || err).join(', ');
      }
      if (typeof data === 'object') {
        // Try to get first error message from object
        const firstKey = Object.keys(data)[0];
        if (data[firstKey] && Array.isArray(data[firstKey])) {
          return data[firstKey][0];
        }
      }
    }
    
    return customMessages[errorType] || ERROR_MESSAGES[errorType] || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];
  }
  
  // Handle request errors (no response received)
  if (error.request) {
    if (error.code === 'ECONNABORTED') {
      return customMessages[ERROR_TYPES.TIMEOUT_ERROR] || ERROR_MESSAGES[ERROR_TYPES.TIMEOUT_ERROR];
    }
    if (error.code === 'NETWORK_ERROR') {
      return customMessages[ERROR_TYPES.NETWORK_ERROR] || ERROR_MESSAGES[ERROR_TYPES.NETWORK_ERROR];
    }
    return customMessages[ERROR_TYPES.NETWORK_ERROR] || ERROR_MESSAGES[ERROR_TYPES.NETWORK_ERROR];
  }
  
  // Handle client-side errors
  if (error.message) {
    if (error.message.includes('Network Error')) {
      return customMessages[ERROR_TYPES.NETWORK_ERROR] || ERROR_MESSAGES[ERROR_TYPES.NETWORK_ERROR];
    }
    if (error.message.includes('timeout')) {
      return customMessages[ERROR_TYPES.TIMEOUT_ERROR] || ERROR_MESSAGES[ERROR_TYPES.TIMEOUT_ERROR];
    }
    return error.message;
  }
  
  return customMessages[ERROR_TYPES.UNKNOWN_ERROR] || ERROR_MESSAGES[ERROR_TYPES.UNKNOWN_ERROR];
};

// Get error type from error object
export const getErrorType = (error) => {
  if (!error) return ERROR_TYPES.UNKNOWN_ERROR;
  
  if (error.response) {
    const status = error.response.status;
    return STATUS_CODE_TO_ERROR_TYPE[status] || ERROR_TYPES.UNKNOWN_ERROR;
  }
  
  if (error.request) {
    if (error.code === 'ECONNABORTED') {
      return ERROR_TYPES.TIMEOUT_ERROR;
    }
    return ERROR_TYPES.NETWORK_ERROR;
  }
  
  return ERROR_TYPES.CLIENT_ERROR;
};

// Check if error is a specific type
export const isErrorType = (error, errorType) => {
  return getErrorType(error) === errorType;
};

// Check if error is a client error (4xx)
export const isClientError = (error) => {
  const errorType = getErrorType(error);
  return [
    ERROR_TYPES.BAD_REQUEST,
    ERROR_TYPES.UNAUTHORIZED,
    ERROR_TYPES.FORBIDDEN,
    ERROR_TYPES.NOT_FOUND,
    ERROR_TYPES.VALIDATION_ERROR,
    ERROR_TYPES.CONFLICT,
  ].includes(errorType);
};

// Check if error is a server error (5xx)
export const isServerError = (error) => {
  const errorType = getErrorType(error);
  return [
    ERROR_TYPES.INTERNAL_SERVER_ERROR,
    ERROR_TYPES.BAD_GATEWAY,
    ERROR_TYPES.SERVICE_UNAVAILABLE,
    ERROR_TYPES.GATEWAY_TIMEOUT,
  ].includes(errorType);
};

// Check if error is an authentication error
export const isAuthenticationError = (error) => {
  const errorType = getErrorType(error);
  return [
    ERROR_TYPES.UNAUTHORIZED,
    ERROR_TYPES.AUTHENTICATION_ERROR,
  ].includes(errorType);
};

// Check if error is an authorization error
export const isAuthorizationError = (error) => {
  const errorType = getErrorType(error);
  return [
    ERROR_TYPES.FORBIDDEN,
    ERROR_TYPES.AUTHORIZATION_ERROR,
  ].includes(errorType);
};

// Show error notification with type-based styling
export const showErrorNotification = (error, customMessages = {}) => {
  const message = typeof error === 'string' ? error : getErrorMessage(error, customMessages);
  const errorType = typeof error === 'string' ? ERROR_TYPES.UNKNOWN_ERROR : getErrorType(error);
  
  // Custom styling based on error type
  const toastOptions = {
    duration: 4000,
    style: {
      background: '#fef2f2',
      color: '#dc2626',
      border: '1px solid #fecaca',
    },
  };
  
  // Special handling for specific error types
  if (isAuthenticationError(error)) {
    toastOptions.duration = 3000;
  } else if (isServerError(error)) {
    toastOptions.duration = 5000;
  }
  
  toast.error(message, toastOptions);
};

// Show success notification
export const showSuccessNotification = (message = 'Operation completed successfully!') => {
  toast.success(message, {
    duration: 3000,
    style: {
      background: '#f0fdf4',
      color: '#16a34a',
      border: '1px solid #bbf7d0',
    },
  });
};

// Show warning notification
export const showWarningNotification = (message = 'Please check your input.') => {
  toast(message, {
    duration: 4000,
    icon: '⚠️',
    style: {
      background: '#fffbeb',
      color: '#d97706',
      border: '1px solid #fde68a',
    },
  });
};

// Show info notification
export const showInfoNotification = (message = 'Information') => {
  toast(message, {
    duration: 3000,
    icon: 'ℹ️',
    style: {
      background: '#eff6ff',
      color: '#2563eb',
      border: '1px solid #dbeafe',
    },
  });
};

export default {
  getErrorMessage,
  getErrorType,
  isErrorType,
  isClientError,
  isServerError,
  isAuthenticationError,
  isAuthorizationError,
  showErrorNotification,
  showSuccessNotification,
  showWarningNotification,
  showInfoNotification,
  ERROR_TYPES,
  ERROR_MESSAGES,
  STATUS_CODE_TO_ERROR_TYPE,
};
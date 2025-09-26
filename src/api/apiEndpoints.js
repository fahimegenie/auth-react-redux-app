export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    SOCIAL_LOGIN: (provider) => `/auth/social-login/${provider}`,
    FORGOT_PASSWORD: {
      SEND_OTP: '/auth/forgot-password/send',
      VERIFY_OTP: '/auth/forgot-password/verify',
      RESET_PASSWORD: '/auth/forgot-password/reset',
      RESEND_OTP: '/auth/forgot-password/resend',
    },
    LOGOUT: '/logout',
    PROFILE: '/profile',
  },

  // Stripe payment endpoints
  PAYMENTS: {
    CREATE_CHECKOUT_SESSION: '/create-checkout-session',
  },

  // Ebooks endpoints
  EBOOKS: {
    SUBMIT_FORM: '/ebooks',
    GET_CONTACTS: '/ebooks/contacts',
  },

  // JSONPlaceholder endpoints for demo (optional - you can keep or remove these)
  POSTS: {
    GET_POSTS: '/posts',
    GET_POST: (id) => `/posts/${id}`,
    CREATE_POST: '/posts',
    UPDATE_POST: (id) => `/posts/${id}`,
    DELETE_POST: (id) => `/posts/${id}`,
  },
  
  USERS: {
    GET_USERS: '/users',
    GET_USER: (id) => `/users/${id}`,
  },
};


export default API_ENDPOINTS;
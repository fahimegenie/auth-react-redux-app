export const API_ENDPOINTS = {
  // JSONPlaceholder endpoints for demo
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
  // Auth endpoints (mock for demo)
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
  },
};

export default API_ENDPOINTS;
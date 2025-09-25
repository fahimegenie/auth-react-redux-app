import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../api/apiServices';
import { showErrorNotification, showSuccessNotification } from '../../api/errorHandler';
import { storage } from '../../utils/helpers';
import { APP_CONSTANTS } from '../../utils/constants';

// Async thunks
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    const response = await authService.login(credentials);
    
    if (response.success) {
      // Store tokens
      storage.set(APP_CONSTANTS.AUTH_TOKEN, response.data.token);
      storage.set(APP_CONSTANTS.USER_DATA, response.data.user);
      
      showSuccessNotification('Login successful!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    const response = await authService.register(userData);
    
    if (response.success) {
      showSuccessNotification('Registration successful!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    // Clear storage
    storage.remove(APP_CONSTANTS.AUTH_TOKEN);
    storage.remove(APP_CONSTANTS.USER_DATA);
    
    showSuccessNotification('Logout successful!');
    return;
  }
);

const initialState = {
  user: storage.get(APP_CONSTANTS.USER_DATA),
  token: storage.get(APP_CONSTANTS.AUTH_TOKEN),
  isAuthenticated: !!storage.get(APP_CONSTANTS.AUTH_TOKEN),
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearError, setCredentials } = authSlice.actions;
export default authSlice.reducer;
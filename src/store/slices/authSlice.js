import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../api/apiServices';
import { showErrorNotification, showSuccessNotification, showWarningNotification } from '../../api/errorHandler';
import { storage } from '../../utils/helpers';
import { APP_CONSTANTS } from '../../utils/constants';

// Async thunks
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    const response = await authService.login(credentials);
    
    if (response.success) {
      // Store tokens and user data
      storage.set(APP_CONSTANTS.AUTH_TOKEN, response.data.token);
      storage.set(APP_CONSTANTS.USER_DATA, response.data.user);
      storage.set(APP_CONSTANTS.REFRESH_TOKEN, response.data.refresh_token);
      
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
      // Auto-login after registration if tokens are returned
      if (response.data.token) {
        storage.set(APP_CONSTANTS.AUTH_TOKEN, response.data.token);
        storage.set(APP_CONSTANTS.USER_DATA, response.data.user);
        storage.set(APP_CONSTANTS.REFRESH_TOKEN, response.data.refresh_token);
      }
      
      showSuccessNotification('Registration successful!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const socialLogin = createAsyncThunk(
  'auth/socialLogin',
  async ({ provider, socialData }, { rejectWithValue }) => {
    const response = await authService.socialLogin(provider, socialData);
    
    if (response.success) {
      storage.set(APP_CONSTANTS.AUTH_TOKEN, response.data.token);
      storage.set(APP_CONSTANTS.USER_DATA, response.data.user);
      storage.set(APP_CONSTANTS.REFRESH_TOKEN, response.data.refresh_token);
      
      showSuccessNotification('Social login successful!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const token = state.auth.token;
      
      // Only call logout API if user is authenticated
      if (token) {
        const response = await authService.logout();
        if (!response.success) {
          showWarningNotification('Logout completed locally but server error occurred');
        }
      }
      
      // Clear storage regardless of API call result
      storage.remove(APP_CONSTANTS.AUTH_TOKEN);
      storage.remove(APP_CONSTANTS.USER_DATA);
      storage.remove(APP_CONSTANTS.REFRESH_TOKEN);
      
      showSuccessNotification('Logout successful!');
      return;
    } catch (error) {
      // Even if API fails, clear local storage
      storage.remove(APP_CONSTANTS.AUTH_TOKEN);
      storage.remove(APP_CONSTANTS.USER_DATA);
      storage.remove(APP_CONSTANTS.REFRESH_TOKEN);
      
      showWarningNotification('Logged out locally but server communication failed');
      return rejectWithValue(error.message);
    }
  }
);

export const getProfile = createAsyncThunk(
  'auth/getProfile',
  async (_, { rejectWithValue }) => {
    const response = await authService.getProfile();
    
    if (response.success) {
      // Update user data in storage
      storage.set(APP_CONSTANTS.USER_DATA, response.data.user);
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    const response = await authService.updateProfile(profileData);
    
    if (response.success) {
      // Update user data in storage
      storage.set(APP_CONSTANTS.USER_DATA, response.data.user);
      showSuccessNotification('Profile updated successfully!');
      return response.data;
    } else {
      console.log('response.error ========= ', response.error);
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const sendOtp = createAsyncThunk(
  'auth/sendOtp',
  async (email, { rejectWithValue }) => {
    const response = await authService.sendOtp(email);
    
    if (response.success) {
      showSuccessNotification('OTP sent successfully!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async ({ email, otp }, { rejectWithValue }) => {
    const response = await authService.verifyOtp(email, otp);
    
    if (response.success) {
      showSuccessNotification('OTP verified successfully!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async (resetData, { rejectWithValue }) => {
    const response = await authService.resetPassword(resetData);
    
    if (response.success) {
      showSuccessNotification('Password reset successfully!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

export const resendOtp = createAsyncThunk(
  'auth/resendOtp',
  async (email, { rejectWithValue }) => {
    const response = await authService.resendOtp(email);
    
    if (response.success) {
      showSuccessNotification('OTP resent successfully!');
      return response.data;
    } else {
      showErrorNotification(response.error);
      return rejectWithValue(response.error);
    }
  }
);

// Initial state with additional fields for password reset flow
const initialState = {
  user: storage.get(APP_CONSTANTS.USER_DATA),
  token: storage.get(APP_CONSTANTS.AUTH_TOKEN),
  refreshToken: storage.get(APP_CONSTANTS.REFRESH_TOKEN),
  isAuthenticated: !!storage.get(APP_CONSTANTS.AUTH_TOKEN),
  isLoading: false,
  isProfileLoading: false,
  isPasswordResetLoading: false,
  error: null,
  // Password reset flow states
  otpSent: false,
  otpVerified: false,
  passwordReset: false,
  // Social login state
  socialLoginLoading: false,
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
      state.refreshToken = action.payload.refresh_token;
      state.isAuthenticated = true;
      
      // Update storage
      storage.set(APP_CONSTANTS.AUTH_TOKEN, action.payload.token);
      storage.set(APP_CONSTANTS.USER_DATA, action.payload.user);
      if (action.payload.refresh_token) {
        storage.set(APP_CONSTANTS.REFRESH_TOKEN, action.payload.refresh_token);
      }
    },
    clearAuth: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.error = null;
      
      // Clear storage
      storage.remove(APP_CONSTANTS.AUTH_TOKEN);
      storage.remove(APP_CONSTANTS.USER_DATA);
      storage.remove(APP_CONSTANTS.REFRESH_TOKEN);
    },
    resetPasswordFlow: (state) => {
      state.otpSent = false;
      state.otpVerified = false;
      state.passwordReset = false;
      state.error = null;
    },
    updateUserData: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      storage.set(APP_CONSTANTS.USER_DATA, state.user);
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
        state.refreshToken = action.payload.refresh_token;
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
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        // Only set auth state if tokens are returned (auto-login)
        if (action.payload.token) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.refreshToken = action.payload.refresh_token;
          state.isAuthenticated = true;
        }
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Social Login
      .addCase(socialLogin.pending, (state) => {
        state.socialLoginLoading = true;
        state.error = null;
      })
      .addCase(socialLogin.fulfilled, (state, action) => {
        state.socialLoginLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refresh_token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(socialLogin.rejected, (state, action) => {
        state.socialLoginLoading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        state.error = null;
        state.otpSent = false;
        state.otpVerified = false;
        state.passwordReset = false;
      })
      // Get Profile
      .addCase(getProfile.pending, (state) => {
        state.isProfileLoading = true;
        state.error = null;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.isProfileLoading = false;
        state.user = action.payload.user;
        state.error = null;
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.isProfileLoading = false;
        state.error = action.payload;
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.isProfileLoading = true;  // Set loading to true while waiting for the response
        state.error = null; // Reset previous errors
      })
      // When the updateProfile action is fulfilled (successful response)
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isProfileLoading = false;  // Set loading to false after receiving the response
        state.user = action.payload.user;  // Store the updated user data in the state
        state.error = null; // Reset previous errors
      })
      // When the updateProfile action is rejected (error response)
      .addCase(updateProfile.rejected, (state, action) => {
        state.isProfileLoading = false;  // Set loading to false when an error occurs
        state.error = action.payload || 'An error occurred while updating the profile';  // Store the error message
      })
      // Send OTP
      .addCase(sendOtp.pending, (state) => {
        state.isPasswordResetLoading = true;
        state.error = null;
      })
      .addCase(sendOtp.fulfilled, (state) => {
        state.isPasswordResetLoading = false;
        state.otpSent = true;
        state.otpVerified = false;
        state.passwordReset = false;
        state.error = null;
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.isPasswordResetLoading = false;
        state.otpSent = false;
        state.error = action.payload;
      })
      // Verify OTP
      .addCase(verifyOtp.pending, (state) => {
        state.isPasswordResetLoading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state) => {
        state.isPasswordResetLoading = false;
        state.otpVerified = true;
        state.error = null;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.isPasswordResetLoading = false;
        state.otpVerified = false;
        state.error = action.payload;
      })
      // Reset Password
      .addCase(resetPassword.pending, (state) => {
        state.isPasswordResetLoading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.isPasswordResetLoading = false;
        state.passwordReset = true;
        state.otpSent = false;
        state.otpVerified = false;
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isPasswordResetLoading = false;
        state.passwordReset = false;
        state.error = action.payload;
      })
      // Resend OTP
      .addCase(resendOtp.pending, (state) => {
        state.isPasswordResetLoading = true;
        state.error = null;
      })
      .addCase(resendOtp.fulfilled, (state) => {
        state.isPasswordResetLoading = false;
        state.error = null;
      })
      .addCase(resendOtp.rejected, (state, action) => {
        state.isPasswordResetLoading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  clearError, 
  setCredentials, 
  clearAuth, 
  resetPasswordFlow, 
  updateUserData 
} = authSlice.actions;

// Selectors
export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsLoading = (state) => state.auth.isLoading;
export const selectIsProfileLoading = (state) => state.auth.isProfileLoading;
export const selectError = (state) => state.auth.error;
export const selectPasswordResetState = (state) => ({
  otpSent: state.auth.otpSent,
  otpVerified: state.auth.otpVerified,
  passwordReset: state.auth.passwordReset,
  isLoading: state.auth.isPasswordResetLoading,
});

export default authSlice.reducer;
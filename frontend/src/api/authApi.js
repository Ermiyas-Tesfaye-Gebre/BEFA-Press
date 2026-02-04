import api from './axios';

export const authApi = {
  // Register a new intellectual user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Verify OTP code
  // Verify OTP code
  verifyOtp: async (data) => {
    // data: { email, phoneNumber, otpCode }
    const response = await api.post('/auth/verify-otp', data);
    return response.data;
  },

  // Resend OTP code
  resendOtp: async (data) => {
    // data: { email, phoneNumber }
    const response = await api.post('/auth/resend-otp', data);
    return response.data;
  },

  // Login user
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  // Refresh access token
  refreshToken: async (refreshToken) => {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data;
  },

  // Request password reset
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', null, {
      params: { email }
    });
    return response.data;
  },

  // Reset password with OTP
  resetPassword: async (email, otpCode, newPassword) => {
    const response = await api.post('/auth/reset-password', null, {
      params: {
        email,
        otpCode,
        newPassword,
      }
    });
    return response.data;
  },

  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  },
};

export default authApi;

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

  // Upload National ID privately (JPG, PNG, WEBP, or PDF up to 10MB)
  uploadNationalId: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/upload/national-id', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Get current contributor verification status & rejection feedback
  getVerificationStatus: async () => {
    const response = await api.get('/auth/verification-status');
    return response.data;
  },

  // Fetch authenticated contributor's own National ID document securely as a Blob
  fetchOwnNationalIdBlob: async () => {
    const response = await api.get('/auth/national-id', {
      responseType: 'blob',
    });
    return response.data;
  },

  // Update contributor details and re-upload National ID after rejection
  resubmitVerification: async (payload) => {
    const response = await api.put('/auth/resubmit-verification', payload);
    return response.data;
  },
};

export default authApi;

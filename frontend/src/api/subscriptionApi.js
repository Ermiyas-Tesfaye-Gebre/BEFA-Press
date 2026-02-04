import api from './axios';

export const subscriptionApi = {
  // Subscribe to newsletter
  subscribe: async (email) => {
    const response = await api.post('/subscriptions/subscribe', { email });
    return response.data;
  },

  // Check subscription status
  checkStatus: async (email) => {
    const response = await api.get('/subscriptions/status', { params: { email } });
    return response.data;
  },

  // Unsubscribe
  unsubscribe: async (email) => {
    const response = await api.post('/newsletter/unsubscribe', null, { params: { email } });
    return response.data;
  },
};

export default subscriptionApi;

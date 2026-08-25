import api from './axios';

const cloudinaryApi = {
    getConfig: async () => {
        const response = await api.get('/cloudinary/config');
        return response.data;
    },

    updateConfig: async (configData) => {
        const response = await api.put('/cloudinary/config', configData);
        return response.data;
    },

    testConnection: async () => {
        const response = await api.post('/cloudinary/test');
        return response.data;
    },

    getUsage: async () => {
        const response = await api.get('/cloudinary/usage');
        return response.data;
    },

    getStatus: async () => {
        const response = await api.get('/cloudinary/status');
        return response.data;
    }
};

export default cloudinaryApi;

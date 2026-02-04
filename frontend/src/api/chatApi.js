import api from './axios';

export const chatApi = {
  getOpinionChat: async (opinionId) => {
    try {
      const response = await api.get(`/chat/opinion/${opinionId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching chat room:', error);
      throw error;
    }
  },

  getMyChats: async () => {
    try {
      const response = await api.get('/chat/rooms');
      return response.data;
    } catch (error) {
      console.error('Error fetching my chats:', error);
      throw error;
    }
  },

  getMessages: async (roomId, page = 0) => {
    try {
      const response = await api.get(`/chat/rooms/${roomId}/messages?page=${page}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw error;
    }
  },

  sendMessage: async (content, roomId, opinionId = null, fileData = null) => {
    try {
      const payload = {
        content,
        roomId,
        opinionId,
        type: fileData ? (fileData.isImage ? 'IMAGE' : 'FILE') : 'TEXT',
        ...(fileData && {
          fileUrl: fileData.url,
          fileName: fileData.fileName,
          fileSize: fileData.fileSize,
          fileMimeType: fileData.mimeType
        })
      };
      const response = await api.post('/chat/messages', payload);
      return response.data;
    } catch (error) {
      console.error('API: Error sending message:', error);
      throw error;
    }
  },
  
  uploadFile: async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/chat/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },
  
  markAsRead: async (roomId) => {
    try {
      const response = await api.post(`/chat/rooms/${roomId}/read`);
      return response.data;
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  },
  
  getUnreadCount: async () => {
    try {
      const response = await api.get('/chat/unread/count');
      return response.data;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      throw error;
    }
  }
};

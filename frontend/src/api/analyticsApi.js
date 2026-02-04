import api from './axios';

/**
 * Analytics API - All endpoints for analytics dashboard
 */
export const analyticsApi = {
  // ========== Dashboard Overview ==========
  getOverview: (period = '7d') => 
    api.get('/analytics/overview', { params: { period } }),
  
  getViewsMetric: (period = '7d') => 
    api.get('/analytics/metrics/views', { params: { period } }),
  
  getSessionDuration: () => 
    api.get('/analytics/metrics/session-duration'),
  
  getBounceRate: () => 
    api.get('/analytics/metrics/bounce-rate'),
  
  getSubscribersMetric: () => 
    api.get('/analytics/metrics/subscribers'),

  // ========== Traffic & Trends ==========
  getDailyTraffic: (from, to) => 
    api.get('/analytics/traffic/daily', { params: { from, to } }),
  
  getMonthlyTraffic: (year) => 
    api.get('/analytics/traffic/monthly', { params: { year } }),
  
  getTrafficSources: (period = '7d') => 
    api.get('/analytics/traffic/sources', { params: { period } }),
  
  getRealtimeUsers: () => 
    api.get('/analytics/traffic/realtime'),

  // ========== Content Performance ==========
  getTopArticles: (limit = 10, period = '7d') => 
    api.get('/analytics/top-articles', { params: { limit, period } }),
  
  getTopAuthors: (limit = 10, period = '30d') => 
    api.get('/analytics/top-authors', { params: { limit, period } }),
  
  getCategoryStats: () => 
    api.get('/analytics/categories'),
  
  getArticleStats: (id) => 
    api.get(`/analytics/article/${id}/stats`),
  
  getTrending: (limit = 5) => 
    api.get('/analytics/trending', { params: { limit } }),

  // ========== User Engagement ==========
  getUserGrowth: (period = '30d') => 
    api.get('/analytics/users/growth', { params: { period } }),
  
  getRetention: () => 
    api.get('/analytics/users/retention'),
  
  getCommentActivity: () => 
    api.get('/analytics/comments/activity'),
  
  getTopCommenters: () => 
    api.get('/analytics/comments/top-users'),
  
  getShareStats: (period = '7d') => 
    api.get('/analytics/shares', { params: { period } }),

  // ========== Audience Demographics ==========
  getDeviceBreakdown: (period = '7d') => 
    api.get('/analytics/audience/devices', { params: { period } }),
  
  getGeoDistribution: (period = '7d') => 
    api.get('/analytics/audience/geo', { params: { period } }),
  
  getLanguageStats: (period = '7d') => 
    api.get('/analytics/audience/languages', { params: { period } }),
  
  getRoleDistribution: () => 
    api.get('/analytics/audience/roles'),

  // ========== Ads & Technical ==========
  getAdPerformance: () => 
    api.get('/analytics/ads/performance'),
  
  getAdCTR: () => 
    api.get('/analytics/ads/ctr'),
  
  getPageLoadTime: () => 
    api.get('/analytics/technical/page-load'),
  
  getErrorStats: () => 
    api.get('/analytics/technical/errors'),

  // ========== Content Performance Reports ==========
  getContentStats: () => 
    api.get('/analytics/content/stats'),
  
  getMostSharedArticles: (period = '7d') => 
    api.get('/analytics/content/most-shared', { params: { period } }),

  // ========== Editorial Reports ==========
  getEditorialStats: () => 
    api.get('/analytics/editorial/stats'),
  
  getIntellectualStats: (limit = 10) => 
    api.get('/analytics/editorial/intellectuals', { params: { limit } }),

  // ========== Tracking (Public) ==========
  trackPageHit: (data) => 
    api.post('/analytics/track', data),
  
  trackScroll: (data) => 
    api.post('/analytics/track/scroll', data),
  
  trackShare: (data) => 
    api.post('/analytics/track/share', data),
  
  trackSession: (data) => 
    api.post('/analytics/track/session', data),
};

export default analyticsApi;

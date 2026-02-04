import AsyncStorage from '@react-native-async-storage/async-storage';
import { NewsArticle, Opinion } from './types';

export const CACHE_KEYS = {
  FEED: 'offline_feed',
  BOOKMARKS_NEWS: 'offline_bookmarks_news_ids', // Stores list of IDs
  BOOKMARKS_OPINION: 'offline_bookmarks_opinion_ids', // Stores list of IDs
};

const getArticleKey = (type: 'news' | 'opinion', id: number) => `offline_article_${type}_${id}`;

export const CacheService = {
  // === Feed Caching ===
  saveFeed: async (data: any) => {
    try {
      await AsyncStorage.setItem(CACHE_KEYS.FEED, JSON.stringify({
        data,
        timestamp: Date.now(),
      }));
    } catch (e) {
      console.error('Failed to cache feed', e);
    }
  },

  getFeed: async () => {
    try {
      const json = await AsyncStorage.getItem(CACHE_KEYS.FEED);
      return json ? JSON.parse(json) : null;
    } catch (e) {
      return null;
    }
  },

  // === Article Caching ===
  saveArticle: async (type: 'news' | 'opinion', article: NewsArticle | Opinion) => {
    try {
      if (!article.id) return;
      await AsyncStorage.setItem(getArticleKey(type, article.id), JSON.stringify(article));
    } catch (e) {
      console.error(`Failed to cache ${type} article`, e);
    }
  },

  getArticle: async (type: 'news' | 'opinion', id: number) => {
    try {
      const json = await AsyncStorage.getItem(getArticleKey(type, id));
      return json ? JSON.parse(json) : null;
    } catch (e) {
      return null;
    }
  },

  removeArticle: async (type: 'news' | 'opinion', id: number) => {
    try {
      await AsyncStorage.removeItem(getArticleKey(type, id));
    } catch (e) {
      console.error(`Failed to remove cached ${type} article`, e);
    }
  },
};

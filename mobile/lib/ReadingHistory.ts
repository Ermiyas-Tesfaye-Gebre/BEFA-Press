import AsyncStorage from '@react-native-async-storage/async-storage';

const READING_HISTORY_KEY = '@befa_reading_history';
const MAX_HISTORY_ITEMS = 50;

interface HistoryItem {
  id: number;
  slug: string;
  title: string;
  imageUrl?: string;
  type: 'news' | 'opinion';
  category?: string;
  readAt: string;
  progress: number; // 0 to 1, how much was read
}

export const ReadingHistoryService = {
  /**
   * Add or update an article in reading history
   */
  async addToHistory(item: Omit<HistoryItem, 'readAt'>): Promise<void> {
    try {
      const history = await this.getHistory();
      
      // Remove existing entry if present
      const filtered = history.filter(h => !(h.slug === item.slug && h.type === item.type));
      
      // Add new entry at the beginning
      const updated: HistoryItem[] = [
        { ...item, readAt: new Date().toISOString() },
        ...filtered,
      ].slice(0, MAX_HISTORY_ITEMS);
      
      await AsyncStorage.setItem(READING_HISTORY_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to add to reading history:', error);
    }
  },

  /**
   * Update reading progress for an article
   */
  async updateProgress(slug: string, type: 'news' | 'opinion', progress: number): Promise<void> {
    try {
      const history = await this.getHistory();
      const index = history.findIndex(h => h.slug === slug && h.type === type);
      
      if (index !== -1) {
        history[index].progress = Math.max(history[index].progress, progress);
        await AsyncStorage.setItem(READING_HISTORY_KEY, JSON.stringify(history));
      }
    } catch (error) {
      console.error('Failed to update reading progress:', error);
    }
  },

  /**
   * Get reading history
   */
  async getHistory(): Promise<HistoryItem[]> {
    try {
      const data = await AsyncStorage.getItem(READING_HISTORY_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get reading history:', error);
      return [];
    }
  },

  /**
   * Get articles that were not finished (progress < 0.9)
   */
  async getContinueReading(): Promise<HistoryItem[]> {
    const history = await this.getHistory();
    return history.filter(h => h.progress < 0.9).slice(0, 5);
  },

  /**
   * Get recently read articles
   */
  async getRecentlyRead(limit = 10): Promise<HistoryItem[]> {
    const history = await this.getHistory();
    return history.slice(0, limit);
  },

  /**
   * Clear reading history
   */
  async clearHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(READING_HISTORY_KEY);
    } catch (error) {
      console.error('Failed to clear reading history:', error);
    }
  },

  /**
   * Remove single item from history
   */
  async removeFromHistory(slug: string, type: 'news' | 'opinion'): Promise<void> {
    try {
      const history = await this.getHistory();
      const filtered = history.filter(h => !(h.slug === slug && h.type === type));
      await AsyncStorage.setItem(READING_HISTORY_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to remove from history:', error);
    }
  },

  /**
   * Calculate reading time estimate (words per minute)
   */
  calculateReadingTime(content: string, wordsPerMinute = 200): number {
    // Strip HTML tags and count words
    const text = content.replace(/<[^>]*>/g, '');
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
  },
};

export default ReadingHistoryService;

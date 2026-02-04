import AsyncStorage from '@react-native-async-storage/async-storage';

const FOLLOWED_CATEGORIES_KEY = '@befa_followed_categories';

export interface Category {
  id: number;
  name: string;
  nameAm?: string;
  slug: string;
}

export const CategoryPreferencesService = {
  /**
   * Get all followed categories
   */
  async getFollowedCategories(): Promise<Category[]> {
    try {
      const data = await AsyncStorage.getItem(FOLLOWED_CATEGORIES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get followed categories:', error);
      return [];
    }
  },

  /**
   * Follow a category
   */
  async followCategory(category: Category): Promise<void> {
    try {
      const current = await this.getFollowedCategories();
      const exists = current.some(c => c.id === category.id);
      
      if (!exists) {
        const updated = [...current, category];
        await AsyncStorage.setItem(FOLLOWED_CATEGORIES_KEY, JSON.stringify(updated));
      }
    } catch (error) {
      console.error('Failed to follow category:', error);
    }
  },

  /**
   * Unfollow a category
   */
  async unfollowCategory(categoryId: number): Promise<void> {
    try {
      const current = await this.getFollowedCategories();
      const filtered = current.filter(c => c.id !== categoryId);
      await AsyncStorage.setItem(FOLLOWED_CATEGORIES_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Failed to unfollow category:', error);
    }
  },

  /**
   * Check if category is followed
   */
  async isFollowing(categoryId: number): Promise<boolean> {
    const categories = await this.getFollowedCategories();
    return categories.some(c => c.id === categoryId);
  },

  /**
   * Toggle follow status
   */
  async toggleFollow(category: Category): Promise<boolean> {
    const isFollowing = await this.isFollowing(category.id);
    
    if (isFollowing) {
      await this.unfollowCategory(category.id);
      return false;
    } else {
      await this.followCategory(category);
      return true;
    }
  },

  /**
   * Get followed category IDs (for API filtering)
   */
  async getFollowedCategoryIds(): Promise<number[]> {
    const categories = await this.getFollowedCategories();
    return categories.map(c => c.id);
  },

  /**
   * Clear all preferences
   */
  async clearPreferences(): Promise<void> {
    try {
      await AsyncStorage.removeItem(FOLLOWED_CATEGORIES_KEY);
    } catch (error) {
      console.error('Failed to clear category preferences:', error);
    }
  },
};

export default CategoryPreferencesService;

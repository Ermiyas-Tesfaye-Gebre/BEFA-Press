import { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Header, NewsCard, LoadingState, ErrorState, EmptyState, SectionHeader } from '../../components';
import { api } from '../../lib/api';
import { NewsArticle } from '../../lib/types';

// Amharic category names
const CATEGORY_NAMES: Record<string, { am: string; en: string }> = {
  politics: { am: 'ፖለቲካ', en: 'Politics' },
  economy: { am: 'ኢኮኖሚ', en: 'Economy' },
  business: { am: 'ኢኮኖሚ', en: 'Business' },
  education: { am: 'ትምህርት', en: 'Education' },
  sports: { am: 'ስፖርት', en: 'Sports' },
  technology: { am: 'ቴክኖሎጂ', en: 'Technology' },
  health: { am: 'ጤና', en: 'Health' },
  entertainment: { am: 'መዝናኛ', en: 'Entertainment' },
  world: { am: 'ዓለም አቀፍ', en: 'World' },
  science: { am: 'ሳይንስ', en: 'Science' },
  opinion: { am: 'አስተያየት', en: 'Opinion' },
  featured: { am: 'ቀዳሚ ዜና', en: 'Featured' },
  latest: { am: 'የቅርብ ዜና', en: 'Latest' },
  trending: { am: 'ተወዳጅ', en: 'Trending' },
};

export default function CategoryNewsScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get category names
  const categoryInfo = CATEGORY_NAMES[slug?.toLowerCase() || ''] || { 
    am: slug?.charAt(0).toUpperCase() + slug?.slice(1), 
    en: slug?.charAt(0).toUpperCase() + slug?.slice(1)
  };

  const fetchCategoryNews = useCallback(async () => {
    if (!slug) return;
    
    try {
      setError(null);
      setLoading(true);
      
      let response;
      
      // Handle special category types
      if (slug === 'featured') {
        response = await api.getFeaturedNews(20);
        const data = response.data || [];
        setNews(Array.isArray(data) ? data : [data]);
      } else if (slug === 'latest') {
        response = await api.getNews(0, 20);
        const data = response.data.content || response.data || [];
        setNews(data);
      } else if (slug === 'trending') {
        response = await api.getTrendingNews(20);
        const data = response.data || [];
        setNews(Array.isArray(data) ? data : [data]);
      } else {
        // Regular category - use the proper endpoint
        response = await api.getNewsByCategorySlug(slug);
        const data = response.data.content || response.data || [];
        setNews(data);
      }
    } catch (err: any) {
      console.error(`Failed to fetch ${slug} news:`, err);
      // More descriptive error
      if (err.response?.status === 404) {
        setError(`Category "${slug}" not found`);
      } else {
        setError(err.message || 'Failed to load news');
      }
      setNews([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchCategoryNews();
  }, [fetchCategoryNews]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCategoryNews();
  }, [fetchCategoryNews]);

  if (loading) {
    return (
      <View className="flex-1 bg-white">
        <Header showBack />
        <LoadingState message={`Loading ${categoryInfo.en}...`} />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-white">
        <Header showBack />
        <ErrorState message={error} onRetry={fetchCategoryNews} />
      </View>
    );
  }

  if (news.length === 0) {
    return (
      <View className="flex-1 bg-white">
        <Header showBack />
        <EmptyState
          title={`No news in ${categoryInfo.en}`}
          message="Check back later for updates"
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <Header showBack />
      
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Category Header */}
        <SectionHeader 
          title={categoryInfo.en}
          titleAm={categoryInfo.am}
          showMore={false}
          color="orange"
        />

        {/* News Count */}
        <Text className="text-gray-500 text-sm mb-4">
          {news.length} article{news.length !== 1 ? 's' : ''}
        </Text>

        {/* News List */}
        {news.map((article, index) => (
          <NewsCard 
            key={article.id || index} 
            article={article} 
            variant="compact" 
          />
        ))}
      </ScrollView>
    </View>
  );
}

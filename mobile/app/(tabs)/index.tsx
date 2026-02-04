import { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Text, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Header, 
  NewsCard, 
  LoadingState, 
  ErrorState, 
  SectionHeader,
  BreakingNewsBanner,
  NewsletterBanner,
  SkeletonCard,
  useLanguage,
} from '../../components';
import { api } from '../../lib/api';
import { NewsArticle } from '../../lib/types';
import { CacheService } from '../../lib/CacheService';
import { useOffline } from '../../lib/OfflineContext';
import ReadingHistoryService from '../../lib/ReadingHistory';

interface Opinion {
  id: number;
  title: string;
  slug: string;
  summary: string;
  author?: { fullName: string };
  publishedAt: string;
}

interface ContinueReadingItem {
  id: number;
  slug: string;
  title: string;
  imageUrl?: string;
  type: 'news' | 'opinion';
  progress: number;
}

export default function HomeScreen() {
  const router = useRouter();
  const { isOffline } = useOffline();
  const { t } = useLanguage();
  const [latestNews, setLatestNews] = useState<NewsArticle[]>([]);
  const [breakingNews, setBreakingNews] = useState<NewsArticle[]>([]);
  const [trendingNews, setTrendingNews] = useState<NewsArticle[]>([]);
  const [opinions, setOpinions] = useState<Opinion[]>([]);
  const [continueReading, setContinueReading] = useState<ContinueReadingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load continue reading on mount
  useEffect(() => {
    const loadContinueReading = async () => {
      const items = await ReadingHistoryService.getContinueReading();
      setContinueReading(items as ContinueReadingItem[]);
    };
    loadContinueReading();
  }, []);

  const fetchAllData = useCallback(async () => {
    try {
      setError(null);
      

      // Offline Mode Handling
      if (isOffline) {
        console.log('Offline mode detected, loading from cache...');
        const cachedEx = await CacheService.getFeed();
        if (cachedEx && cachedEx.data) {
          const { latest, breaking, trending, opinionsList } = cachedEx.data;
          setLatestNews(latest || []);
          setBreakingNews(breaking || []);
          setTrendingNews(trending || []);
          setOpinions(opinionsList || []);
          setLoading(false);
          setRefreshing(false);
          return;
        } else {
           setError(t('offline'));
           setLoading(false);
           setRefreshing(false);
           return;
        }
      }

      // Fetch all data in parallel from correct endpoints
      const [latestRes, breakingRes, trendingRes, opinionsRes] = await Promise.all([
        api.getNews(0, 10),                    // Latest news
        api.getBreakingNews(5),                // Breaking news
        api.getTrendingNews(5),                // Trending/Most Read
        api.getOpinions(0, 5),                 // Opinions
      ]);
      
      // Extract data from responses
      const latest = latestRes.data.content || latestRes.data || [];
      const breaking = breakingRes.data || [];
      const trending = trendingRes.data || [];
      const opinionsList = opinionsRes.data.content || opinionsRes.data || [];
      
      setLatestNews(latest);
      setBreakingNews(Array.isArray(breaking) ? breaking : [breaking]);
      setTrendingNews(Array.isArray(trending) ? trending : [trending]);
      setOpinions(opinionsList);
      
      // Cache the fresh data
      await CacheService.saveFeed({
        latest,
        breaking: Array.isArray(breaking) ? breaking : [breaking],
        trending: Array.isArray(trending) ? trending : [trending],
        opinionsList
      });
      
    } catch (err: any) {
      console.error('Failed to fetch data:', err);
      // Try cache backup if API fails even if we thought we were online
      const cachedBackup = await CacheService.getFeed();
      if (cachedBackup && cachedBackup.data) {
          const { latest, breaking, trending, opinionsList } = cachedBackup.data;
          setLatestNews(latest || []);
          setBreakingNews(breaking || []);
          setTrendingNews(trending || []);
          setOpinions(opinionsList || []);
          // Don't set error if we successfully served from cache fallback
      } else {
          setError(err.message || t('error'));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isOffline, t]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAllData();
  }, [fetchAllData]);

  // Skeleton loading state
  if (loading) {
    return (
      <View className="flex-1 bg-gray-50">
        <Header />
        <ScrollView className="flex-1 p-4">
          <SkeletonCard style={{ marginBottom: 16 }} />
          <SkeletonCard style={{ marginBottom: 16 }} />
          <SkeletonCard style={{ marginBottom: 16 }} />
        </ScrollView>
      </View>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchAllData} />;
  }

  // Breaking news for banner (first one)
  const breakingHeadline = breakingNews[0];

  return (
    <View className="flex-1 bg-gray-50">
      <Header />
      
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Breaking News Banner */}
        {breakingHeadline && (
          <BreakingNewsBanner article={breakingHeadline} />
        )}

        {/* Main Content Area */}
        <View className="p-4">

          {/* Continue Reading Section */}
          {continueReading.length > 0 && (
            <View className="mb-6">
              <SectionHeader 
                title={t('continueReading')}
                titleAm="ማንበብ ይቀጥሉ"
              />
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                className="mx-[-16px] px-4"
              >
                {continueReading.map((item) => (
                  <TouchableOpacity
                    key={`${item.type}-${item.slug}`}
                    className="mr-3 w-48"
                    onPress={() => {
                      if (item.type === 'news') {
                        router.push(`/news/${item.slug}`);
                      } else {
                        router.push(`/opinion/${item.slug}`);
                      }
                    }}
                  >
                    <View className="bg-white rounded-xl overflow-hidden shadow-sm">
                      {item.imageUrl && (
                        <Image 
                          source={{ uri: item.imageUrl }} 
                          className="w-full h-24"
                          resizeMode="cover"
                        />
                      )}
                      <View className="p-3">
                        <Text 
                          className="text-gray-800 font-medium text-sm" 
                          numberOfLines={2}
                        >
                          {item.title}
                        </Text>
                        {/* Progress bar */}
                        <View className="mt-2 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <View 
                            className="h-full bg-orange-500 rounded-full"
                            style={{ width: `${item.progress * 100}%` }}
                          />
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
          
          {/* Trending / Most Read Section */}
          {trendingNews.length > 0 && (
            <View className="mb-6">
              <SectionHeader 
                title={t('mostRead')}
                titleAm="ተወዳጅ ዜናዎች"
                showMore 
                onMorePress={() => router.push('/category/trending')}
              />
              {trendingNews.map((article) => (
                <NewsCard 
                  key={article.id} 
                  article={article} 
                  variant="sidebar" 
                />
              ))}
            </View>
          )}

          {/* Breaking News List Section */}
          {breakingNews.length > 0 && (
            <View className="mb-6">
              <SectionHeader 
                title="Breaking News"
                titleAm="ሰበር ዜና"
                color="orange"
                showMore 
                onMorePress={() => router.push('/category/breaking')}
              />
              {breakingNews.slice(0, 3).map((article) => (
                <NewsCard 
                  key={article.id} 
                  article={article} 
                  variant="featured" 
                />
              ))}
            </View>
          )}

          {/* Latest News Section */}
          {latestNews.length > 0 && (
            <View className="mb-6">
              <SectionHeader 
                title="Latest"
                titleAm="የቅርብ ዜናዎች"
                color="navy"
                showMore 
                onMorePress={() => router.push('/category/latest')}
              />
              {latestNews.slice(0, 5).map((article) => (
                <NewsCard 
                  key={article.id} 
                  article={article} 
                  variant="compact" 
                />
              ))}
            </View>
          )}

          {/* Opinion Section - From dedicated opinions endpoint */}
          {opinions.length > 0 && (
            <View className="mb-6">
              <SectionHeader 
                title="Opinion"
                titleAm="አስተያየት"
                color="gray"
                showMore 
                onMorePress={() => router.push('/opinions')}
              />
              {opinions.map((opinion) => (
                <TouchableOpacity 
                  key={opinion.id}
                  onPress={() => router.push(`/opinion/${opinion.slug}` as any)}
                  className="py-4 border-b border-gray-100"
                >
                  <View className="bg-[#e65100]/10 px-2 py-0.5 rounded self-start mb-2">
                    <Text className="text-[#e65100] text-xs font-bold">OPINION</Text>
                  </View>
                  <Text className="text-base font-bold text-gray-900 leading-tight mb-1">
                    {opinion.title}
                  </Text>
                  <Text className="text-gray-600 text-sm" numberOfLines={2}>
                    {opinion.summary}
                  </Text>
                  {opinion.author && (
                    <Text className="text-gray-500 text-xs mt-2">
                      By {opinion.author.fullName}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Newsletter Banner */}
        <NewsletterBanner />

        {/* Footer */}
        <View className="bg-[#0a1628] px-5 py-6">
          <View className="items-center mb-4">
            <Text className="text-2xl font-black">
              <Text className="text-white">BEFA</Text>
            </Text>
            <Text className="text-lg font-bold text-white -mt-1">
              PRESS <Text className="text-[#e65100]">—</Text>
            </Text>
          </View>
          <Text className="text-gray-500 text-xs text-center">
            © 2024 BEFA Press. All rights reserved.
          </Text>
          <Text className="text-gray-600 text-xs text-center mt-1">
            Addis Ababa, Ethiopia
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

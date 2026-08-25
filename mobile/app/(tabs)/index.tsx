import { useState, useEffect, useCallback, useRef } from 'react';
import { View, ScrollView, RefreshControl, Text, Image, TouchableOpacity, Dimensions, FlatList, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeInRight,
} from 'react-native-reanimated';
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.75;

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

// Animated Section Wrapper
function AnimatedSection({ children, delay = 0, index = 0 }: { children: React.ReactNode; delay?: number; index?: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(delay + index * 100).duration(600).springify()}>
      {children}
    </Animated.View>
  );
}

// Premium Section Header with accent line
function PremiumSectionHeader({ title, titleAm, color = '#1E41EB', onMorePress }: {
  title: string;
  titleAm: string;
  color?: string;
  onMorePress?: () => void;
}) {
  const { language } = useLanguage();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 4, height: 24, backgroundColor: color, borderRadius: 2, marginRight: 10 }} />
        <View>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#111827', letterSpacing: -0.5 }}>
            {language === 'am' ? titleAm : title}
          </Text>
        </View>
      </View>
      {onMorePress && (
        <TouchableOpacity
          onPress={onMorePress}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: `${color}12`,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 20,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '600', color, marginRight: 4 }}>
            {language === 'am' ? 'ሁሉም' : 'See All'}
          </Text>
          <Ionicons name="arrow-forward" size={14} color={color} />
        </TouchableOpacity>
      )}
    </View>
  );
}

// Trending Card (Horizontal Carousel)
function TrendingCard({ article, index }: { article: NewsArticle; index: number }) {
  const router = useRouter();
  const articleImage = article.coverImage || article.coverImageUrl || article.imageUrl || (article as any).image;

  return (
    <Animated.View entering={FadeInRight.delay(index * 100).duration(500)}>
      <TouchableOpacity
        onPress={() => router.push(`/news/${article.slug}`)}
        activeOpacity={0.9}
        style={{
          width: CARD_WIDTH,
          marginRight: 14,
          borderRadius: 20,
          overflow: 'hidden',
          ...Platform.select({
            web: { boxShadow: '0 6px 12px rgba(0,0,0,0.12)' } as any,
            default: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 5 },
          }),
        }}
      >
        {articleImage ? (
          <Image
            source={{ uri: articleImage }}
            style={{ width: '100%', height: 200 }}
            resizeMode="cover"
          />
        ) : (
          <LinearGradient
            colors={['#1E41EB', '#3b82f6']}
            style={{ width: '100%', height: 200, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="newspaper-outline" size={48} color="rgba(255,255,255,0.3)" />
          </LinearGradient>
        )}
        {/* Gradient overlay */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: 16,
            paddingTop: 40,
          }}
        >
          {article.category && (
            <View style={{
              backgroundColor: '#e65100',
              alignSelf: 'flex-start',
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
              marginBottom: 8,
            }}>
              <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>
                {article.category.name}
              </Text>
            </View>
          )}
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700', lineHeight: 22 }} numberOfLines={2}>
            {article.title}
          </Text>
        </LinearGradient>
        {/* Rank badge */}
        <View style={{
          position: 'absolute',
          top: 12,
          left: 12,
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: 'rgba(0,0,0,0.5)',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>{index + 1}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// Continue Reading Card with progress ring
function ContinueReadingCard({ item }: { item: ContinueReadingItem }) {
  const router = useRouter();
  const progress = Math.round(item.progress * 100);

  return (
    <TouchableOpacity
      onPress={() => {
        if (item.type === 'news') {
          router.push(`/news/${item.slug}`);
        } else {
          router.push(`/opinion/${item.slug}`);
        }
      }}
      activeOpacity={0.9}
      style={{
        width: 160,
        marginRight: 12,
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        ...Platform.select({
          web: { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' } as any,
          default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
        }),
      }}
    >
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={{ width: '100%', height: 88 }} resizeMode="cover" />
      ) : (
        <LinearGradient
          colors={['#f3f4f6', '#e5e7eb']}
          style={{ width: '100%', height: 88, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="document-text-outline" size={24} color="#9ca3af" />
        </LinearGradient>
      )}
      <View style={{ padding: 12 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: '#111827', lineHeight: 18 }} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
          {/* Mini progress bar */}
          <View style={{ flex: 1, height: 3, backgroundColor: '#f3f4f6', borderRadius: 2, overflow: 'hidden' }}>
            <LinearGradient
              colors={['#e65100', '#f97316']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ height: '100%', width: `${progress}%`, borderRadius: 2 }}
            />
          </View>
          <Text style={{ fontSize: 10, fontWeight: '700', color: '#e65100', marginLeft: 8 }}>{progress}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// Opinion Card with pull-quote style
function OpinionItem({ opinion, index }: { opinion: Opinion; index: number }) {
  const router = useRouter();
  const { language } = useLanguage();

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
      <TouchableOpacity
        onPress={() => router.push(`/opinion/${opinion.slug}` as any)}
        activeOpacity={0.8}
        style={{
          backgroundColor: '#fff',
          borderRadius: 16,
          padding: 16,
          marginBottom: 12,
          borderLeftWidth: 4,
          borderLeftColor: '#7c3aed',
          ...Platform.select({
            web: { boxShadow: '0 2px 6px rgba(0,0,0,0.04)' } as any,
            default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
          }),
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <LinearGradient
            colors={['#7c3aed', '#a78bfa']}
            style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 }}
          >
            <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>
              {language === 'am' ? 'አስተያየት' : 'OPINION'}
            </Text>
          </LinearGradient>
        </View>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#111827', lineHeight: 22, marginBottom: 6 }}>
          {opinion.title}
        </Text>
        <Text style={{ fontSize: 13, color: '#6b7280', lineHeight: 19 }} numberOfLines={2}>
          {opinion.summary}
        </Text>
        {opinion.author && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
            <View style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: '#7c3aed',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 8,
            }}>
              <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>
                {opinion.author.fullName?.charAt(0) || '?'}
              </Text>
            </View>
            <Text style={{ fontSize: 12, color: '#9ca3af', fontWeight: '500' }}>
              {opinion.author.fullName}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { isOffline } = useOffline();
  const { t, language } = useLanguage();
  const [latestNews, setLatestNews] = useState<NewsArticle[]>([]);
  const [breakingNews, setBreakingNews] = useState<NewsArticle[]>([]);
  const [trendingNews, setTrendingNews] = useState<NewsArticle[]>([]);
  const [opinions, setOpinions] = useState<Opinion[]>([]);
  const [continueReading, setContinueReading] = useState<ContinueReadingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      if (isOffline) {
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

      const [latestRes, breakingRes, trendingRes, opinionsRes] = await Promise.all([
        api.getNews(0, 10),
        api.getBreakingNews(5),
        api.getTrendingNews(5),
        api.getOpinions(0, 5),
      ]);

      const latest = latestRes.data.content || latestRes.data || [];
      const breaking = breakingRes.data || [];
      const trending = trendingRes.data || [];
      const opinionsList = opinionsRes.data.content || opinionsRes.data || [];

      setLatestNews(latest);
      setBreakingNews(Array.isArray(breaking) ? breaking : [breaking]);
      setTrendingNews(Array.isArray(trending) ? trending : [trending]);
      setOpinions(opinionsList);

      await CacheService.saveFeed({
        latest,
        breaking: Array.isArray(breaking) ? breaking : [breaking],
        trending: Array.isArray(trending) ? trending : [trending],
        opinionsList
      });

    } catch (err: any) {
      console.error('Failed to fetch data:', err);
      const cachedBackup = await CacheService.getFeed();
      if (cachedBackup && cachedBackup.data) {
        const { latest, breaking, trending, opinionsList } = cachedBackup.data;
        setLatestNews(latest || []);
        setBreakingNews(breaking || []);
        setTrendingNews(trending || []);
        setOpinions(opinionsList || []);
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
      <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
        <Header />
        <ScrollView style={{ flex: 1, padding: 16 }}>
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

  const breakingHeadline = breakingNews[0];

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <Header />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1E41EB" />
        }
      >
        {/* Breaking News Hero */}
        {breakingHeadline && (
          <AnimatedSection delay={0}>
            <BreakingNewsBanner article={breakingHeadline} />
          </AnimatedSection>
        )}

        <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>

          {/* Continue Reading */}
          {continueReading.length > 0 && (
            <AnimatedSection delay={100} index={0}>
              <PremiumSectionHeader
                title="Continue Reading"
                titleAm="ማንበብ ይቀጥሉ"
                color="#e65100"
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -16, paddingHorizontal: 16, marginBottom: 24 }}
              >
                {continueReading.map((item) => (
                  <ContinueReadingCard key={`${item.type}-${item.slug}`} item={item} />
                ))}
              </ScrollView>
            </AnimatedSection>
          )}

          {/* Trending / Most Read - Horizontal Carousel */}
          {trendingNews.length > 0 && (
            <AnimatedSection delay={200} index={1}>
              <PremiumSectionHeader
                title="Trending"
                titleAm="ተወዳጅ ዜናዎች"
                color="#dc2626"
                onMorePress={() => router.push('/category/trending')}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={CARD_WIDTH + 14}
                decelerationRate="fast"
                style={{ marginHorizontal: -16, paddingHorizontal: 16, marginBottom: 28 }}
              >
                {trendingNews.map((article, index) => (
                  <TrendingCard key={article.id} article={article} index={index} />
                ))}
              </ScrollView>
            </AnimatedSection>
          )}

          {/* Breaking News List */}
          {breakingNews.length > 1 && (
            <AnimatedSection delay={300} index={2}>
              <PremiumSectionHeader
                title="Breaking News"
                titleAm="ሰበር ዜና"
                color="#dc2626"
                onMorePress={() => router.push('/category/breaking')}
              />
              {breakingNews.slice(1, 4).map((article) => (
                <NewsCard key={article.id} article={article} variant="featured" />
              ))}
            </AnimatedSection>
          )}

          {/* Latest News */}
          {latestNews.length > 0 && (
            <AnimatedSection delay={400} index={3}>
              <PremiumSectionHeader
                title="Latest"
                titleAm="የቅርብ ዜናዎች"
                color="#1E41EB"
                onMorePress={() => router.push('/category/latest')}
              />
              {latestNews.slice(0, 5).map((article) => (
                <NewsCard key={article.id} article={article} variant="compact" />
              ))}
            </AnimatedSection>
          )}

          {/* Opinions */}
          {opinions.length > 0 && (
            <AnimatedSection delay={500} index={4}>
              <PremiumSectionHeader
                title="Opinion"
                titleAm="አስተያየት"
                color="#7c3aed"
                onMorePress={() => router.push('/opinions')}
              />
              {opinions.map((opinion, index) => (
                <OpinionItem key={opinion.id} opinion={opinion} index={index} />
              ))}
            </AnimatedSection>
          )}
        </View>

        {/* Newsletter Banner */}
        <AnimatedSection delay={600} index={5}>
          <NewsletterBanner />
        </AnimatedSection>

        {/* Footer */}
        <LinearGradient
          colors={['#0a1628', '#111827']}
          style={{ paddingHorizontal: 20, paddingVertical: 28, alignItems: 'center' }}
        >
          <Text style={{ fontSize: 24, fontWeight: '900', color: '#fff', letterSpacing: 1 }}>BEFA</Text>
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#fff', marginTop: -2 }}>
            PRESS <Text style={{ color: '#e65100' }}>—</Text>
          </Text>
          <Text style={{ fontSize: 11, color: '#6b7280', marginTop: 8 }}>
            © 2024 BEFA Press. All rights reserved.
          </Text>
          <Text style={{ fontSize: 11, color: '#4b5563', marginTop: 2 }}>
            Addis Ababa, Ethiopia
          </Text>
        </LinearGradient>
      </ScrollView>
    </View>
  );
}

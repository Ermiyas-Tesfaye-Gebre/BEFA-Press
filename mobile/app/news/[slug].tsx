import { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  LoadingState, 
  ErrorState, 
  NewsCard, 
  SectionHeader, 
  HtmlContent, 
  CommentsSection,
  ParallaxScrollView,
  ReadingProgress,
  FontSizeControls,
  FollowButton,
  ActionBottomSheet,
  ActionItem,
  AnimatedLikeButton
} from '../../components';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/AuthContext';
import { NewsArticle } from '../../lib/types';
import { CacheService } from '../../lib/CacheService';
import { useOffline } from '../../lib/OfflineContext';
import { ReadingHistoryService } from '../../lib/ReadingHistory';

export default function NewsDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isLoggedIn } = useAuth();
  const { isOffline } = useOffline();
  
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [relatedNews, setRelatedNews] = useState<NewsArticle[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [showActions, setShowActions] = useState(false);
  
  // Helper to get image URL
  const getArticleImage = (item: NewsArticle) => {
    return item.coverImage || item.coverImageUrl || item.cover_image_url || item.imageUrl;
  };
  
  const articleImage = article ? getArticleImage(article) : null;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setError(null);
        let articleData: NewsArticle | null = null;
        let articleId: number | null = null;

        // Try API first
        try {
          const response = await api.getNewsBySlug(slug);
          setArticle(response.data);
          articleData = response.data;
          articleId = response.data.id;
        } catch (err) {
           // Fallback logic here if needed, or error out
           throw err;
        }
        
        // Check bookmark status if logged in
        if (isLoggedIn && articleId) {
          try {
            const bookmarkRes = await api.checkNewsBookmark(articleId);
            setIsBookmarked(bookmarkRes.data.bookmarked);
          } catch (e) {
            console.log('Could not check bookmark status');
          }
        }
        
        // Fetch related news & Like status
        if (articleId) {
          try {
            const relatedRes = await api.getNews(0, 5);
            setRelatedNews((relatedRes.data.content || relatedRes.data || []).slice(0, 4));
          } catch (e) {
            console.log('Could not fetch related news');
          }
          
          try {
            const likeRes = await api.getNewsLikeStatus(articleId);
            setLikeCount(likeRes.data.count || 0);
            setIsLiked(likeRes.data.liked || false);
          } catch (e) {
            console.log('Could not get like status');
          }
          
          // Track view history
          ReadingHistoryService.addToHistory(articleData);
        }
      } catch (err: any) {
        console.error('Failed to fetch article:', err);
        if (isOffline) {
           setError('You are offline and this article is not cached.');
        } else {
           setError(err.message || 'Failed to load article');
        }
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchArticle();
    }
  }, [slug, isLoggedIn]);

  const handleBookmarkToggle = async () => {
    if (!article?.id) return;
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    
    setBookmarkLoading(true);
    try {
      if (isBookmarked) {
        await api.unbookmarkNews(article.id);
        await CacheService.removeArticle('news', article.id);
        setIsBookmarked(false);
      } else {
        await api.bookmarkNews(article.id);
        await CacheService.saveArticle('news', article);
        setIsBookmarked(true);
      }
    } catch (err) {
      console.error('Bookmark error:', err);
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleLikeToggle = async () => {
    if (!article?.id) return;
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    
    setLikeLoading(true);
    try {
      if (isLiked) {
        await api.unlikeNews(article.id);
        setIsLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
      } else {
        await api.likeNews(article.id);
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
      }
    } catch (err) {
      console.error('Like error:', err);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleShare = async () => {
    if (!article) return;
    try {
      await Share.share({
        message: `${article.title}\n\nRead more on BEFA Press`,
        title: article.title,
      });
      setShowActions(false);
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  if (loading) {
    return <LoadingState message="Loading article..." />;
  }

  if (error || !article) {
    return <ErrorState message={error || 'Article not found'} />;
  }

  const formattedDate = new Date(article.publishedAt).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Calculate reading time estimate
  const wordCount = article.content?.split(/\s+/).length || 0;
  const readingTime = Math.ceil(wordCount / 200);

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ReadingProgress />
      
      {/* Back Button (Fixed) */}
      <View 
        style={{ 
          position: 'absolute', 
          top: insets.top + 8, 
          left: 16, 
          zIndex: 50,
        }}
      >
        <TouchableOpacity 
          onPress={() => router.back()}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: 'rgba(255,255,255,0.9)',
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Ionicons name="arrow-back" size={24} color="#1a1a1a" />
        </TouchableOpacity>
      </View>

      {/* Action Button (Fixed) */}
      <View 
        style={{ 
          position: 'absolute', 
          top: insets.top + 8, 
          right: 16, 
          zIndex: 50,
        }}
      >
        <TouchableOpacity 
          onPress={() => setShowActions(true)}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: 'rgba(255,255,255,0.9)',
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Ionicons name="ellipsis-horizontal" size={24} color="#1a1a1a" />
        </TouchableOpacity>
      </View>

      <ParallaxScrollView imageUrl={articleImage || ''}>
        <View style={{ 
          backgroundColor: '#fff', 
          borderTopLeftRadius: 32, 
          borderTopRightRadius: 32, 
          marginTop: -32,
          paddingHorizontal: 20,
          paddingTop: 32,
          paddingBottom: 100, // Space for bottom bar
        }}>
          
          {/* Category & Date */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            {article.category && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                 <Text style={{ color: '#e65100', fontWeight: 'bold', textTransform: 'uppercase', fontSize: 12 }}>
                  {article.category.name}
                </Text>
                <FollowButton 
                  category={article.category} 
                  size="small" 
                />
              </View>
            )}
            <Text style={{ color: '#6b7280', fontSize: 12 }}>{readingTime} min read</Text>
          </View>

          {/* Title */}
          <Text style={{ fontSize: 24, fontWeight: '900', color: '#111827', marginBottom: 16, lineHeight: 32 }}>
            {article.title}
          </Text>

          {/* Author */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24, paddingBottom: 24, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#6b7280' }}>
                {article.author?.fullName?.charAt(0) || 'A'}
              </Text>
            </View>
            <View>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#111827' }}>
                {article.author?.fullName || 'BEFA Press'}
              </Text>
              <Text style={{ fontSize: 12, color: '#6b7280' }}>
                {formattedDate}
              </Text>
            </View>
          </View>

          {/* Font Controls */}
          <View style={{ marginBottom: 20, padding: 12, backgroundColor: '#f9fafb', borderRadius: 12 }}>
             <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#4b5563', textTransform: 'uppercase' }}>Text Size</Text>
                <FontSizeControls />
             </View>
          </View>

          {/* Summary */}
          {article.summary && (
            <Text style={{ fontSize: 18, color: '#1f2937', fontWeight: '500', lineHeight: 28, marginBottom: 24, fontStyle: 'italic' }}>
              {article.summary}
            </Text>
          )}

          {/* Main Content */}
          <HtmlContent content={article.content} />

          {/* Engagement Stats */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 32, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#f3f4f6' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 24 }}>
              <Ionicons name="eye-outline" size={18} color="#6b7280" />
              <Text style={{ marginLeft: 6, color: '#6b7280', fontSize: 14 }}>{article.viewCount || 0} views</Text>
            </View>
             <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="heart" size={18} color="#ef4444" />
              <Text style={{ marginLeft: 6, color: '#6b7280', fontSize: 14 }}>{likeCount} likes</Text>
            </View>
          </View>

          {/* Comments */}
          {article.id && (
            <View style={{ marginTop: 24 }}>
              <CommentsSection type="news" articleId={article.id} />
            </View>
          )}

          {/* Related Stories */}
          {relatedNews.length > 0 && (
            <View style={{ marginTop: 32 }}>
              <SectionHeader title="Related Stories" showMore={false} color="gray" />
              {relatedNews.map((item) => (
                <NewsCard key={item.id} article={item} variant="headline" />
              ))}
            </View>
          )}

        </View>
      </ParallaxScrollView>

      {/* Bottom Floating Bar */}
      <View 
        style={{ 
          position: 'absolute', 
          bottom: 20, 
          left: 20, 
          right: 20, 
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderRadius: 32,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingVertical: 12,
          paddingHorizontal: 24,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          elevation: 5,
        }}
      >
        <AnimatedLikeButton 
          isLiked={isLiked} 
          likeCount={likeCount} 
          onToggle={handleLikeToggle}
          showCount={true}
        />
        
        <View style={{ width: 1, height: 24, backgroundColor: '#e5e7eb' }} />
        
        <TouchableOpacity 
          onPress={handleBookmarkToggle}
          disabled={bookmarkLoading}
          style={{flexDirection: 'row', alignItems: 'center'}}
        >
          <Ionicons 
            name={isBookmarked ? "bookmark" : "bookmark-outline"} 
            size={24} 
            color={isBookmarked ? "#1E41EB" : "#4b5563"} 
          />
        </TouchableOpacity>

        <View style={{ width: 1, height: 24, backgroundColor: '#e5e7eb' }} />

        <TouchableOpacity onPress={handleShare}>
           <Ionicons name="share-social-outline" size={24} color="#4b5563" />
        </TouchableOpacity>
      </View>

      {/* Actions Sheet */}
      <ActionBottomSheet 
        visible={showActions} 
        onClose={() => setShowActions(false)}
        title="Article Options"
      >
        <ActionItem 
          icon="share-outline" 
          label="Share Article" 
          onPress={handleShare} 
        />
        <ActionItem 
          icon={isBookmarked ? "bookmark" : "bookmark-outline"}
          label={isBookmarked ? "Remove from Saved" : "Save for Later"}
          onPress={() => {
            handleBookmarkToggle();
            setShowActions(false);
          }} 
        />
        <View style={{ height: 1, backgroundColor: '#f3f4f6', marginVertical: 8 }} />
        <View style={{ paddingVertical: 12 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: '#6b7280', marginBottom: 12 }}>
            TEXT SIZE
          </Text>
          <FontSizeControls />
        </View>
      </ActionBottomSheet>

    </View>
  );
}

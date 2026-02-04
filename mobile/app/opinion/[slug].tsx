import { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Share, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  LoadingState, 
  ErrorState, 
  HtmlContent, 
  CommentsSection,
  ParallaxScrollView,
  ReadingProgress,
  FontSizeControls,
  ActionBottomSheet,
  ActionItem,
  AnimatedLikeButton
} from '../../components';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/AuthContext';
import { Opinion } from '../../lib/types';
import { CacheService } from '../../lib/CacheService';
import { useOffline } from '../../lib/OfflineContext';
import { ReadingHistoryService } from '../../lib/ReadingHistory';

export default function OpinionDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isLoggedIn } = useAuth();
  const { isOffline } = useOffline();
  
  const [opinion, setOpinion] = useState<Opinion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const progress = contentOffset.y / (contentSize.height - layoutMeasurement.height);
    setReadingProgress(Math.max(0, Math.min(1, progress)));
  };

  // Helper to get image URL with more fallbacks
  const getOpinionImage = (item: Opinion) => {
    return (item as any).coverImage || 
           (item as any).coverImageUrl || 
           (item as any).cover_image_url || 
           (item as any).imageUrl || 
           (item as any).image || 
           (item as any).thumbnail ||
           (item as any).picture;
  };
  
  const opinionImage = opinion ? getOpinionImage(opinion) : null;

  useEffect(() => {
    const fetchOpinion = async () => {
      try {
        setError(null);
        let opinionData: Opinion | null = null;
        let opinionId: number | null = null;

        try {
          const response = await api.getOpinionBySlug(slug);
          setOpinion(response.data);
          opinionData = response.data;
          opinionId = response.data.id;
        } catch (err) {
          throw err;
        }
        
        // Check bookmark status if logged in
        if (isLoggedIn && opinionId) {
          try {
            const bookmarkRes = await api.checkOpinionBookmark(opinionId);
            setIsBookmarked(bookmarkRes.data.bookmarked);
          } catch (e) {
            console.log('Could not check bookmark status');
          }
        }
        
        // Get like status
        if (opinionId) {
          try {
            const likeRes = await api.getOpinionLikeStatus(opinionId);
            setLikeCount(likeRes.data.count || 0);
            setIsLiked(likeRes.data.liked || false);
          } catch (e) {
            console.log('Could not get like status');
          }
          
          // Track view history (casting to any as Opinion might lack some news-specific fields, but ReadingHistory handles it)
          ReadingHistoryService.addToHistory(opinionData as any);
        }
      } catch (err: any) {
        console.error('Failed to fetch opinion:', err);
        if (isOffline) {
           setError('You are offline and this opinion is not cached.');
        } else {
           setError(err.message || 'Failed to load opinion');
        }
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchOpinion();
    }
  }, [slug, isLoggedIn]);

  const handleBookmarkToggle = async () => {
    if (!opinion?.id) return;
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    
    setBookmarkLoading(true);
    try {
      if (isBookmarked) {
        await api.unbookmarkOpinion(opinion.id);
        await CacheService.removeArticle('opinion', opinion.id);
        setIsBookmarked(false);
      } else {
        await api.bookmarkOpinion(opinion.id);
        await CacheService.saveArticle('opinion', opinion);
        setIsBookmarked(true);
      }
    } catch (err) {
      console.error('Bookmark error:', err);
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleLikeToggle = async () => {
    if (!opinion?.id) return;
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    
    setLikeLoading(true);
    try {
      if (isLiked) {
        await api.unlikeOpinion(opinion.id);
        setIsLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
      } else {
        await api.likeOpinion(opinion.id);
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
    if (!opinion) return;
    try {
      await Share.share({
        message: `${opinion.title}\n\nRead more on BEFA Press`,
        title: opinion.title,
      });
      setShowActions(false);
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  if (loading) {
    return <LoadingState message="Loading opinion..." />;
  }

  if (error || !opinion) {
    return <ErrorState message={error || 'Opinion not found'} />;
  }

  const formattedDate = new Date(opinion.publishedAt).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Calculate reading time estimate
  const wordCount = opinion.content?.split(/\s+/).length || 0;
  const readingTime = Math.ceil(wordCount / 200);

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ReadingProgress progress={readingProgress} />
      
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

      <ParallaxScrollView imageUrl={opinionImage || ''} onScroll={handleScroll}>
        <View style={{ 
          backgroundColor: '#fff', 
          borderTopLeftRadius: 32, 
          borderTopRightRadius: 32, 
          marginTop: -32,
          paddingHorizontal: 20,
          paddingTop: 32,
          paddingBottom: 100, // Space for bottom bar
        }}>
          
          {/* Badge & Time */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <View style={{ backgroundColor: '#fff7ed', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 }}>
               <Text style={{ color: '#e65100', fontWeight: 'bold', textTransform: 'uppercase', fontSize: 12 }}>
                Opinion
              </Text>
            </View>
            <Text style={{ color: '#6b7280', fontSize: 12 }}>{readingTime} min read</Text>
          </View>

          {/* Title */}
          <Text style={{ fontSize: 24, fontWeight: '900', color: '#111827', marginBottom: 16, lineHeight: 32 }}>
            {opinion.title}
          </Text>

          {/* Author */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24, paddingBottom: 24, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center', marginRight: 12, borderWidth: 1, borderColor: '#e5e7eb' }}>
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#6b7280' }}>
                {opinion.author?.fullName?.charAt(0) || 'A'}
              </Text>
            </View>
            <View>
              <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#111827' }}>
                {opinion.author?.fullName || 'Contributor'}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, color: '#e65100', fontWeight: '500', marginRight: 8 }}>
                  Contributor
                </Text>
                <Text style={{ fontSize: 12, color: '#9ca3af' }}>{formattedDate}</Text>
              </View>
            </View>
          </View>
          
          {/* Summary - Bold lead paragraph */}
          {opinion.summary && (
            <View style={{ borderLeftWidth: 4, borderLeftColor: '#f97316', paddingLeft: 16, marginBottom: 24 }}>
              <Text style={{ fontSize: 18, color: '#1f2937', fontWeight: '500', lineHeight: 28, fontStyle: 'italic' }}>
                {opinion.summary}
              </Text>
            </View>
          )}

          {/* Font Controls */}
          <View style={{ marginBottom: 20, padding: 12, backgroundColor: '#f9fafb', borderRadius: 12 }}>
             <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#4b5563', textTransform: 'uppercase' }}>Text Size</Text>
                <FontSizeControls />
             </View>
          </View>

          {/* Main Content */}
          <HtmlContent content={opinion.content} />

          {/* Engagement Stats */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 32, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#f3f4f6' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 24 }}>
              <Ionicons name="eye-outline" size={18} color="#6b7280" />
              <Text style={{ marginLeft: 6, color: '#6b7280', fontSize: 14 }}>{opinion.viewCount || 0} views</Text>
            </View>
             <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="heart" size={18} color="#ef4444" />
              <Text style={{ marginLeft: 6, color: '#6b7280', fontSize: 14 }}>{likeCount} likes</Text>
            </View>
          </View>

          {/* Comments */}
          {opinion.id && (
            <View style={{ marginTop: 24 }}>
              <CommentsSection type="opinion" articleId={opinion.id} />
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
          count={likeCount} 
          onPress={handleLikeToggle}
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
        title="Opinion Options"
      >
        <ActionItem 
          icon="share-outline" 
          label="Share Opinion" 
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

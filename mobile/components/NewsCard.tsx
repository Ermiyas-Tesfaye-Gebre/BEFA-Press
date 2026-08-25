import { View, Text, Image, TouchableOpacity, Platform } from 'react-native';
import { Link } from 'expo-router';
import { NewsArticle } from '../lib/types';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'hero' | 'featured' | 'standard' | 'compact' | 'headline' | 'sidebar';
}

// Image placeholder with gradient instead of text
function ImagePlaceholder({ height, roundTop }: { height: number; roundTop?: boolean }) {
  return (
    <LinearGradient
      colors={['#e5e7eb', '#d1d5db', '#e5e7eb']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: '100%',
        height,
        alignItems: 'center',
        justifyContent: 'center',
        ...(roundTop ? { borderTopLeftRadius: 20, borderTopRightRadius: 20 } : {}),
      }}
    >
      <Ionicons name="image-outline" size={32} color="#9ca3af" />
    </LinearGradient>
  );
}

function getReadingTime(article: NewsArticle): string {
  const words = (article.summary || '').split(' ').length + (article.title || '').split(' ').length;
  const minutes = Math.max(1, Math.ceil(words / 50));
  return `${minutes} min`;
}

export function NewsCard({ article, variant = 'standard' }: NewsCardProps) {
  const timeAgo = getTimeAgo(article.publishedAt);

  const articleImage = article.coverImage ||
                       article.coverImageUrl ||
                       article.cover_image_url ||
                       article.imageUrl ||
                       (article as any).image ||
                       (article as any).thumbnail ||
                       (article as any).picture;

  // HERO
  if (variant === 'hero') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity activeOpacity={0.9} style={{ marginBottom: 16 }}>
          <View style={{
            borderRadius: 24,
            overflow: 'hidden',
            ...Platform.select({
              web: { boxShadow: '0 8px 16px rgba(0,0,0,0.12)' },
              default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 6 },
            }),
          }}>
            {articleImage ? (
              <Image source={{ uri: articleImage }} style={{ width: '100%', height: 320 }} resizeMode="cover" />
            ) : (
              <ImagePlaceholder height={320} />
            )}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.75)']}
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: 20,
                paddingTop: 60,
                borderBottomLeftRadius: 24,
                borderBottomRightRadius: 24,
              }}
            >
              {article.category && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <View style={{ backgroundColor: '#e65100', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>
                      {article.category.name}
                    </Text>
                  </View>
                  <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginLeft: 10 }}>• {timeAgo}</Text>
                </View>
              )}
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', lineHeight: 28, letterSpacing: -0.3 }} numberOfLines={3}>
                {article.title}
              </Text>
            </LinearGradient>
          </View>
        </TouchableOpacity>
      </Link>
    );
  }

  // SIDEBAR
  if (variant === 'sidebar') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity activeOpacity={0.8} style={{ marginBottom: 2 }}>
          <View style={{ flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }}>
            {articleImage ? (
              <Image source={{ uri: articleImage }} style={{ width: 88, height: 72, borderRadius: 12, marginRight: 12 }} resizeMode="cover" />
            ) : (
              <View style={{ width: 88, height: 72, borderRadius: 12, marginRight: 12, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="image-outline" size={20} color="#d1d5db" />
              </View>
            )}
            <View style={{ flex: 1, justifyContent: 'center' }}>
              {article.category && (
                <Text style={{ color: '#e65100', fontSize: 10, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {article.category.name}
                </Text>
              )}
              <Text style={{ color: '#111827', fontSize: 14, fontWeight: '600', lineHeight: 19 }} numberOfLines={2}>
                {article.title}
              </Text>
              <Text style={{ color: '#9ca3af', fontSize: 11, marginTop: 4 }}>{timeAgo}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Link>
    );
  }

  // FEATURED
  if (variant === 'featured') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity activeOpacity={0.9} style={{ marginBottom: 16 }}>
          <View style={{
            backgroundColor: '#fff',
            borderRadius: 20,
            overflow: 'hidden',
            ...Platform.select({
              web: { boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
              default: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3 },
            }),
          }}>
            {articleImage ? (
              <Image source={{ uri: articleImage }} style={{ width: '100%', height: 200 }} resizeMode="cover" />
            ) : (
              <ImagePlaceholder height={200} roundTop />
            )}
            <View style={{ padding: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                {article.category && (
                  <View style={{ backgroundColor: '#e6510015', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
                    <Text style={{ color: '#e65100', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {article.category.name}
                    </Text>
                  </View>
                )}
                <Text style={{ color: '#9ca3af', fontSize: 11, marginLeft: 8 }}>{timeAgo}</Text>
                <View style={{ flex: 1 }} />
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="time-outline" size={12} color="#9ca3af" />
                  <Text style={{ color: '#9ca3af', fontSize: 10, marginLeft: 3 }}>{getReadingTime(article)}</Text>
                </View>
              </View>
              <Text style={{ color: '#111827', fontSize: 17, fontWeight: '700', lineHeight: 23, marginBottom: 6, letterSpacing: -0.2 }} numberOfLines={2}>
                {article.title}
              </Text>
              <Text style={{ color: '#6b7280', fontSize: 13, lineHeight: 19 }} numberOfLines={2}>
                {article.summary}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </Link>
    );
  }

  // HEADLINE
  if (variant === 'headline') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity activeOpacity={0.8}>
          <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', flexDirection: 'row' }}>
            <View style={{ width: 3, backgroundColor: '#e65100', borderRadius: 2, marginRight: 12 }} />
            <View style={{ flex: 1 }}>
              {article.category && (
                <Text style={{ color: '#e65100', fontSize: 10, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase' }}>
                  {article.category.name}
                </Text>
              )}
              <Text style={{ color: '#111827', fontSize: 15, fontWeight: '600', lineHeight: 21 }} numberOfLines={3}>
                {article.title}
              </Text>
              <Text style={{ color: '#9ca3af', fontSize: 11, marginTop: 4 }}>{timeAgo}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Link>
    );
  }

  // COMPACT
  if (variant === 'compact') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity activeOpacity={0.8} style={{ marginBottom: 2 }}>
          <View style={{ flexDirection: 'row', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }}>
            {articleImage ? (
              <Image source={{ uri: articleImage }} style={{ width: 100, height: 76, borderRadius: 14, marginRight: 14 }} resizeMode="cover" />
            ) : (
              <View style={{ width: 100, height: 76, borderRadius: 14, marginRight: 14, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="image-outline" size={24} color="#d1d5db" />
              </View>
            )}
            <View style={{ flex: 1, justifyContent: 'center' }}>
              {article.category && (
                <Text style={{ color: '#e65100', fontSize: 10, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {article.category.name}
                </Text>
              )}
              <Text style={{ color: '#111827', fontSize: 14, fontWeight: '600', lineHeight: 19 }} numberOfLines={2}>
                {article.title}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                <Text style={{ color: '#9ca3af', fontSize: 11 }}>{timeAgo}</Text>
                <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#d1d5db', marginHorizontal: 6 }} />
                <Ionicons name="time-outline" size={11} color="#9ca3af" />
                <Text style={{ color: '#9ca3af', fontSize: 11, marginLeft: 2 }}>{getReadingTime(article)}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Link>
    );
  }

  // STANDARD
  return (
    <Link href={`/news/${article.slug}`} asChild>
      <TouchableOpacity activeOpacity={0.9} style={{ marginBottom: 20 }}>
        <View style={{
          backgroundColor: '#fff',
          borderRadius: 20,
          overflow: 'hidden',
          ...Platform.select({
            web: { boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
            default: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3 },
          }),
        }}>
          {articleImage ? (
            <Image source={{ uri: articleImage }} style={{ width: '100%', height: 200 }} resizeMode="cover" />
          ) : (
            <ImagePlaceholder height={200} roundTop />
          )}
          <View style={{ padding: 16 }}>
            {article.category && (
              <View style={{ backgroundColor: '#e65100', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 10 }}>
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {article.category.name}
                </Text>
              </View>
            )}
            <Text style={{ color: '#111827', fontSize: 19, fontWeight: '800', lineHeight: 25, letterSpacing: -0.3, marginBottom: 6 }} numberOfLines={2}>
              {article.title}
            </Text>
            <Text style={{ color: '#6b7280', fontSize: 13, lineHeight: 19, marginBottom: 10 }} numberOfLines={2}>
              {article.summary}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {article.author && (
                <>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#1E41EB', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>
                      {article.author.fullName?.charAt(0) || '?'}
                    </Text>
                  </View>
                  <Text style={{ color: '#6b7280', fontSize: 12 }}>{article.author.fullName} · </Text>
                </>
              )}
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>{timeAgo}</Text>
              <View style={{ flex: 1 }} />
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="time-outline" size={12} color="#9ca3af" />
                <Text style={{ color: '#9ca3af', fontSize: 11, marginLeft: 3 }}>{getReadingTime(article)}</Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Link>
  );
}

function getTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

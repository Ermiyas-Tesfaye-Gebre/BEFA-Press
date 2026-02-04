import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { NewsArticle } from '../lib/types';
import { GlassCard } from './ui/GlassCard';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'hero' | 'featured' | 'standard' | 'compact' | 'headline' | 'sidebar';
}

export function NewsCard({ article, variant = 'standard' }: NewsCardProps) {
  const timeAgo = getTimeAgo(article.publishedAt);
  
  // Get image URL - prioritize DB cover image, then fallbacks including potential opinion mismatches
  const articleImage = article.coverImage || 
                       article.coverImageUrl || 
                       article.cover_image_url || 
                       article.imageUrl || 
                       (article as any).image || 
                       (article as any).thumbnail || 
                       (article as any).picture;

  // HERO - Large featured story with overlay (like web main story)
  if (variant === 'hero') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity className="mb-4">
          <View className="relative rounded-2xl overflow-hidden shadow-sm">
            {articleImage ? (
              <Image
                source={{ uri: articleImage }}
                className="w-full h-80"
                resizeMode="cover"
              />
            ) : (
              <View className="w-full h-80 bg-gray-200 items-center justify-center">
                <Text className="text-gray-400">No Image</Text>
              </View>
            )}
            
            {/* Glassmorphism Overlay */}
            <View className="absolute bottom-4 left-4 right-4">
               <GlassCard variant="dark" intensity={85} padding={16} borderRadius={16}>
                  {/* Category Badge */}
                  {article.category && (
                    <View className="flex-row items-center mb-2">
                      <Text className="text-[#ff9100] text-xs font-bold uppercase tracking-wider">
                        {article.category.name}
                      </Text>
                      <Text className="text-gray-300 text-xs ml-2">• {timeAgo}</Text>
                    </View>
                  )}
                  <Text className="text-white text-xl font-bold leading-tight shadow-sm" numberOfLines={3}>
                    {article.title}
                  </Text>
               </GlassCard>
            </View>
          </View>
        </TouchableOpacity>
      </Link>
    );
  }

  // SIDEBAR - Small card with thumbnail (like web right sidebar)
  if (variant === 'sidebar') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity className="flex-row py-3 border-b border-gray-100">
          {articleImage ? (
            <Image
              source={{ uri: articleImage }}
              className="w-24 h-20 rounded mr-3"
              resizeMode="cover"
            />
          ) : (
            <View className="w-24 h-20 rounded mr-3 bg-gray-200 items-center justify-center">
              <Text className="text-gray-400 text-xs">No Image</Text>
            </View>
          )}
          <View className="flex-1">
            {article.category && (
              <Text className="text-[#e65100] text-xs font-bold mb-1">
                {article.category.name}
              </Text>
            )}
            <Text className="text-gray-900 text-sm font-semibold leading-snug" numberOfLines={3}>
              {article.title}
            </Text>
            <Text className="text-gray-400 text-xs mt-1">{timeAgo}</Text>
          </View>
        </TouchableOpacity>
      </Link>
    );
  }

  // FEATURED - Medium card with image (Glassmorphism style)
  if (variant === 'featured') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity className="mb-4">
          <GlassCard variant="light" intensity={40} padding={0} borderRadius={16} style={{marginBottom: 4}}>
            {articleImage ? (
              <Image
                source={{ uri: articleImage }}
                className="w-full h-48 rounded-t-2xl"
                resizeMode="cover"
              />
            ) : (
              <View className="w-full h-48 rounded-t-2xl bg-gray-200 items-center justify-center">
                <Text className="text-gray-400">No Image</Text>
              </View>
            )}
            <View className="p-4">
              {article.category && (
                <View className="flex-row items-center mb-2">
                  <Text className="text-[#e65100] text-xs font-bold uppercase tracking-wide">{article.category.name}</Text>
                  <Text className="text-gray-400 text-xs ml-2">• {timeAgo}</Text>
                </View>
              )}
              <Text className="text-gray-900 text-lg font-bold leading-tight mb-2" numberOfLines={2}>
                {article.title}
              </Text>
              <Text className="text-gray-500 text-sm leading-relaxed" numberOfLines={2}>
                {article.summary}
              </Text>
            </View>
          </GlassCard>
        </TouchableOpacity>
      </Link>
    );
  }

  // HEADLINE - Text only
  if (variant === 'headline') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity className="py-3 border-b border-gray-100">
          {article.category && (
            <Text className="text-[#e65100] text-xs font-bold mb-1">
              {article.category.name}
            </Text>
          )}
          <Text className="text-gray-900 text-base font-semibold leading-snug" numberOfLines={3}>
            {article.title}
          </Text>
          <Text className="text-gray-400 text-xs mt-1">{timeAgo}</Text>
        </TouchableOpacity>
      </Link>
    );
  }

  // COMPACT - Horizontal layout with image on LEFT (Consistent with mobile standards)
  if (variant === 'compact') {
    return (
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity className="flex-row py-3 border-b border-gray-100">
          {articleImage ? (
            <Image
              source={{ uri: articleImage }}
              className="w-28 h-20 rounded mr-3"
              resizeMode="cover"
            />
          ) : (
            <View className="w-28 h-20 rounded mr-3 bg-gray-200 items-center justify-center">
              <Text className="text-gray-400 text-xs">No Image</Text>
            </View>
          )}
          <View className="flex-1">
            {article.category && (
              <Text className="text-[#e65100] text-xs font-bold mb-1">
                {article.category.name}
              </Text>
            )}
            <Text className="text-gray-900 text-sm font-semibold leading-snug" numberOfLines={3}>
              {article.title}
            </Text>
            <Text className="text-gray-400 text-xs mt-1">{timeAgo}</Text>
          </View>
        </TouchableOpacity>
      </Link>
    );
  }

  // STANDARD - Default card with full image
  return (
    <Link href={`/news/${article.slug}`} asChild>
      <TouchableOpacity className="mb-5">
        {articleImage ? (
          <Image
            source={{ uri: articleImage }}
            className="w-full h-48 rounded mb-3"
            resizeMode="cover"
          />
        ) : (
          <View className="w-full h-48 rounded mb-3 bg-gray-200 items-center justify-center">
            <Text className="text-gray-400">No Image</Text>
          </View>
        )}
        {article.category && (
          <View className="bg-[#e65100] self-start px-2 py-0.5 rounded mb-2">
            <Text className="text-white text-xs font-bold">{article.category.name}</Text>
          </View>
        )}
        <Text className="text-gray-900 text-xl font-bold leading-tight" numberOfLines={2}>
          {article.title}
        </Text>
        <Text className="text-gray-600 text-sm mt-2 leading-relaxed" numberOfLines={2}>
          {article.summary}
        </Text>
        <View className="flex-row items-center mt-2">
          {article.author && (
            <Text className="text-gray-500 text-xs">By {article.author.fullName} · </Text>
          )}
          <Text className="text-gray-400 text-xs">{timeAgo}</Text>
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

import { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, RefreshControl, Text, Image, TouchableOpacity } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { Header, LoadingState, ErrorState, EmptyState, SectionHeader } from '../components';
import { api } from '../lib/api';
import { Opinion } from '../lib/types';

export default function OpinionsScreen() {
  const router = useRouter();
  const [opinions, setOpinions] = useState<Opinion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOpinions = useCallback(async () => {
    try {
      setError(null);
      const response = await api.getOpinions(0, 20);
      const data = response.data.content || response.data || [];
      setOpinions(data);
    } catch (err: any) {
      console.error('Failed to fetch opinions:', err);
      setError(err.message || 'Failed to load opinions');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOpinions();
  }, [fetchOpinions]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOpinions();
  }, [fetchOpinions]);

  // Helper to resolve image URL with multiple possible field names
  // Helper to resolve image URL with multiple possible field names
  const getOpinionImage = (opinion: Opinion) => {
    return opinion.coverImage || 
           opinion.coverImageUrl || 
           opinion.cover_image_url || 
           opinion.imageUrl || 
           (opinion as any).image || 
           (opinion as any).thumbnail || 
           (opinion as any).picture;
  };

  if (loading) {
    return <LoadingState message="Loading opinions..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchOpinions} />;
  }

  if (opinions.length === 0) {
    return (
      <View className="flex-1 bg-white">
        <Header showBack />
        <EmptyState
          title="No opinions yet"
          message="Check back later for new opinions and analysis"
        />
      </View>
    );
  }

  // First opinion as featured
  const featuredOpinion = opinions[0];
  const otherOpinions = opinions.slice(1);
  const featuredImage = getOpinionImage(featuredOpinion);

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
        {/* Page Title */}
        <View className="border-l-4 border-[#e65100] pl-3 mb-6">
          <Text className="text-xl font-bold text-gray-900">የአዘጋጅ ምርጫ</Text>
          <Text className="text-sm text-gray-500">Editor's Picks</Text>
        </View>

        {/* Featured Opinion */}
        {featuredOpinion && (
          <Link href={`/opinion/${featuredOpinion.slug}`} asChild>
            <TouchableOpacity className="mb-6">
              <View className="bg-[#e65100]/10 px-2 py-1 rounded self-start mb-2">
                <Text className="text-[#e65100] text-xs font-bold">FEATURED OPINION</Text>
              </View>
              
              <View className="flex-row">
                {featuredImage ? (
                  <Image
                    source={{ uri: featuredImage }}
                    className="w-32 h-32 rounded mr-4"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="w-32 h-32 rounded mr-4 bg-gray-200 items-center justify-center">
                    <Text className="text-gray-400 text-xs">No Image</Text>
                  </View>
                )}
                <View className="flex-1">
                  <Text className="text-lg font-bold text-gray-900 leading-tight mb-2">
                    {featuredOpinion.title}
                  </Text>
                  <Text className="text-gray-600 text-sm mb-3" numberOfLines={3}>
                    {featuredOpinion.summary}
                  </Text>
                  {featuredOpinion.author && (
                    <View className="flex-row items-center">
                      <View className="w-8 h-8 bg-gray-200 rounded-full items-center justify-center mr-2">
                        <Text className="text-gray-600 font-bold text-sm">
                          {featuredOpinion.author.fullName?.charAt(0) || 'A'}
                        </Text>
                      </View>
                      <Text className="text-gray-500 text-sm">{featuredOpinion.author.fullName}</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          </Link>
        )}

        {/* Other Opinions */}
        {otherOpinions.length > 0 && (
          <>
            <SectionHeader title="All Opinions" titleAm="ሁሉም አስተያየቶች" showMore={false} />
            {otherOpinions.map((opinion) => {
              const opImage = getOpinionImage(opinion);
              return (
              <Link key={opinion.id} href={`/opinion/${opinion.slug}`} asChild>
                <TouchableOpacity className="py-4 border-b border-gray-100">
                  <View className="flex-row">
                    {/* Image on LEFT for consistency */}
                    {opImage ? (
                      <Image
                        source={{ uri: opImage }}
                        className="w-24 h-24 rounded mr-3"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="w-24 h-24 rounded mr-3 bg-gray-200 items-center justify-center">
                         <Text className="text-gray-400 text-xs">No Image</Text>
                      </View>
                    )}
                    
                    <View className="flex-1">
                      <View className="bg-[#e65100]/10 px-2 py-0.5 rounded self-start mb-2">
                        <Text className="text-[#e65100] text-xs font-bold">OPINION</Text>
                      </View>
                      <Text className="text-base font-bold text-gray-900 leading-tight mb-2">
                        {opinion.title}
                      </Text>
                      <Text className="text-gray-600 text-sm mb-2" numberOfLines={2}>
                        {opinion.summary}
                      </Text>
                      {opinion.author && (
                        <View className="flex-row items-center">
                          <View className="w-6 h-6 bg-gray-200 rounded-full items-center justify-center mr-2">
                            <Text className="text-gray-600 font-bold text-xs">
                              {opinion.author.fullName?.charAt(0) || 'A'}
                            </Text>
                          </View>
                          <Text className="text-gray-500 text-xs">{opinion.author.fullName}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              </Link>
            )})}
          </>
        )}
      </ScrollView>
    </View>
  );
}

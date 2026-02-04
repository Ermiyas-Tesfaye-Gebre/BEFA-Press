import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../lib/api';
import { NewsArticle, Opinion } from '../lib/types';

type SearchTab = 'news' | 'opinions';

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('news');
  const [newsResults, setNewsResults] = useState<NewsArticle[]>([]);
  const [opinionResults, setOpinionResults] = useState<Opinion[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setHasSearched(true);
    
    try {
      // Search both news and opinions in parallel
      const [newsRes, opinionsRes] = await Promise.all([
        api.searchNews(query.trim()),
        api.searchOpinions(query.trim()),
      ]);
      
      setNewsResults(newsRes.data.content || newsRes.data || []);
      setOpinionResults(opinionsRes.data.content || opinionsRes.data || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const clearSearch = () => {
    setQuery('');
    setNewsResults([]);
    setOpinionResults([]);
    setHasSearched(false);
  };

  // Helper to get image URL
  const getImageUrl = (item: NewsArticle | Opinion) => {
    return (item as any).coverImage || 
           (item as any).coverImageUrl || 
           (item as any).cover_image_url || 
           (item as any).imageUrl;
  };

  const renderResultItem = (item: NewsArticle | Opinion, type: 'news' | 'opinion') => {
    const imageUrl = getImageUrl(item);
    const route = type === 'news' ? `/news/${item.slug}` : `/opinion/${item.slug}`;
    
    return (
      <TouchableOpacity
        key={item.id}
        onPress={() => router.push(route as any)}
        className="flex-row py-3 border-b border-gray-100"
      >
        {/* Image */}
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            className="w-20 h-20 rounded-lg mr-3"
            resizeMode="cover"
          />
        ) : (
          <View className="w-20 h-20 rounded-lg mr-3 bg-gray-200 items-center justify-center">
            <Ionicons name="image-outline" size={24} color="#9ca3af" />
          </View>
        )}
        
        {/* Content */}
        <View className="flex-1 justify-center">
          <Text className="text-sm font-semibold text-gray-900 mb-1" numberOfLines={2}>
            {item.title}
          </Text>
          {type === 'opinion' && (item as Opinion).author && (
            <Text className="text-xs text-gray-500">
              {(item as Opinion).author.fullName}
            </Text>
          )}
          {type === 'news' && (item as NewsArticle).category && (
            <Text className="text-xs text-red-600 font-medium">
              {(item as NewsArticle).category?.name}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const currentResults = activeTab === 'news' ? newsResults : opinionResults;
  const resultsCount = activeTab === 'news' ? newsResults.length : opinionResults.length;

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        
        {/* Search Input */}
        <View className="flex-1 flex-row items-center bg-gray-100 rounded-full px-4 py-2">
          <Ionicons name="search" size={20} color="#6b7280" />
          <TextInput
            placeholder="ዜና ወይም አስተያየት ፈልግ..."
            placeholderTextColor="#9ca3af"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            autoFocus
            className="flex-1 ml-2 text-gray-900"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Ionicons name="close-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tabs */}
      {hasSearched && (
        <View className="flex-row border-b border-gray-200">
          <TouchableOpacity
            onPress={() => setActiveTab('news')}
            className={`flex-1 py-3 items-center ${activeTab === 'news' ? 'border-b-2 border-red-600' : ''}`}
          >
            <Text className={`font-medium ${activeTab === 'news' ? 'text-red-600' : 'text-gray-500'}`}>
              ዜና ({newsResults.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('opinions')}
            className={`flex-1 py-3 items-center ${activeTab === 'opinions' ? 'border-b-2 border-red-600' : ''}`}
          >
            <Text className={`font-medium ${activeTab === 'opinions' ? 'text-red-600' : 'text-gray-500'}`}>
              አስተያየት ({opinionResults.length})
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
      <ScrollView className="flex-1 px-4">
        {loading ? (
          <View className="py-20 items-center">
            <ActivityIndicator size="large" color="#dc2626" />
            <Text className="text-gray-500 mt-4">በመፈለግ ላይ...</Text>
          </View>
        ) : hasSearched ? (
          currentResults.length > 0 ? (
            <View className="py-2">
              {currentResults.map((item) => 
                renderResultItem(item, activeTab === 'news' ? 'news' : 'opinion')
              )}
            </View>
          ) : (
            <View className="py-20 items-center">
              <Ionicons name="search-outline" size={48} color="#d1d5db" />
              <Text className="text-gray-500 mt-4 text-center">
                ምንም ውጤት አልተገኘም{'\n'}
                ሌላ ቃል ይሞክሩ
              </Text>
            </View>
          )
        ) : (
          <View className="py-20 items-center">
            <Ionicons name="search" size={48} color="#d1d5db" />
            <Text className="text-gray-500 mt-4 text-center">
              ዜና ወይም አስተያየት ለመፈለግ{'\n'}
              ቃል ያስገቡ
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../lib/api';
import { useAuth } from '../lib/AuthContext';

type TabType = 'all' | 'news' | 'opinions';

interface BookmarkItem {
  id: number;
  type: 'NEWS' | 'OPINION';
  itemId: number;
  title: string;
  excerpt?: string;
  coverImage?: string;
  slug: string;
  authorName?: string;
  createdAt: string;
}

export default function BookmarksScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isLoggedIn } = useAuth();
  
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBookmarks = useCallback(async () => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    try {
      let response;
      switch (activeTab) {
        case 'news':
          response = await api.getMyNewsBookmarks();
          break;
        case 'opinions':
          response = await api.getMyOpinionBookmarks();
          break;
        default:
          response = await api.getMyBookmarks();
      }
      setBookmarks(response.data.content || []);
    } catch (err) {
      console.error('Failed to fetch bookmarks:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab, isLoggedIn]);

  useEffect(() => {
    setLoading(true);
    fetchBookmarks();
  }, [fetchBookmarks]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchBookmarks();
  };

  const handleRemoveBookmark = async (item: BookmarkItem) => {
    try {
      if (item.type === 'NEWS') {
        await api.unbookmarkNews(item.itemId);
      } else {
        await api.unbookmarkOpinion(item.itemId);
      }
      setBookmarks(prev => prev.filter(b => b.id !== item.id));
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
    }
  };

  const handleNavigate = (item: BookmarkItem) => {
    if (item.type === 'NEWS') {
      router.push(`/news/${item.slug}`);
    } else {
      router.push(`/opinion/${item.slug}`);
    }
  };

  // Not logged in state
  if (!isLoggedIn) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-6">
        <View style={{ paddingTop: insets.top }} />
        <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-4">
          <Ionicons name="bookmark-outline" size={36} color="#6b7280" />
        </View>
        <Text className="text-xl font-bold text-gray-900 text-center mb-2">
          ተወዳጆችዎን ለማየት ይግቡ
        </Text>
        <Text className="text-gray-500 text-center mb-6">
          ዜናዎችንና አስተያየቶችን ለማስቀመጥ መለያ ያስፈልጋል
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/login')}
          className="bg-[#1E41EB] py-3 px-8 rounded-xl"
        >
          <Text className="text-white font-bold">ይግቡ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderBookmarkItem = ({ item }: { item: BookmarkItem }) => (
    <TouchableOpacity
      onPress={() => handleNavigate(item)}
      className="flex-row p-4 border-b border-gray-100"
      activeOpacity={0.7}
    >
      {/* Image */}
      {item.coverImage ? (
        <Image
          source={{ uri: item.coverImage }}
          className="w-24 h-20 rounded-lg mr-3"
        />
      ) : (
        <View className="w-24 h-20 rounded-lg mr-3 bg-gray-200 items-center justify-center">
          <Ionicons name="image-outline" size={24} color="#9ca3af" />
        </View>
      )}

      {/* Content */}
      <View className="flex-1 justify-between">
        <View>
          <View className="flex-row items-center mb-1">
            <View className={`px-2 py-0.5 rounded ${
              item.type === 'NEWS' ? 'bg-blue-100' : 'bg-purple-100'
            }`}>
              <Text className={`text-xs font-medium ${
                item.type === 'NEWS' ? 'text-blue-700' : 'text-purple-700'
              }`}>
                {item.type === 'NEWS' ? 'ዜና' : 'አስተያየት'}
              </Text>
            </View>
          </View>
          <Text className="text-gray-900 font-medium" numberOfLines={2}>
            {item.title}
          </Text>
        </View>
        {item.authorName && (
          <Text className="text-gray-500 text-xs">{item.authorName}</Text>
        )}
      </View>

      {/* Remove button */}
      <TouchableOpacity
        onPress={(e) => {
          e.stopPropagation();
          handleRemoveBookmark(item);
        }}
        className="p-2"
      >
        <Ionicons name="bookmark" size={22} color="#1E41EB" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const TabButton = ({ tab, label }: { tab: TabType; label: string }) => (
    <TouchableOpacity
      onPress={() => setActiveTab(tab)}
      className={`flex-1 py-3 items-center ${
        activeTab === tab ? 'border-b-2 border-[#1E41EB]' : ''
      }`}
    >
      <Text className={`font-medium ${
        activeTab === tab ? 'text-[#1E41EB]' : 'text-gray-500'
      }`}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900">ተወዳጆቼ</Text>
      </View>

      {/* Tabs */}
      <View className="flex-row border-b border-gray-100">
        <TabButton tab="all" label="ሁሉም" />
        <TabButton tab="news" label="ዜናዎች" />
        <TabButton tab="opinions" label="አስተያየቶች" />
      </View>

      {/* Content */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#1E41EB" />
        </View>
      ) : bookmarks.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-4">
            <Ionicons name="bookmark-outline" size={28} color="#9ca3af" />
          </View>
          <Text className="text-gray-500 text-center">
            {activeTab === 'all' && 'ምንም ተወዳጅ የለም'}
            {activeTab === 'news' && 'ምንም ዜና አልተቀመጠም'}
            {activeTab === 'opinions' && 'ምንም አስተያየት አልተቀመጠም'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          renderItem={renderBookmarkItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#1E41EB"
            />
          }
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        />
      )}
    </View>
  );
}

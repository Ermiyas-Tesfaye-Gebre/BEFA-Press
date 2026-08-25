import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Header, LoadingState, ErrorState, useLanguage } from '../../components';
import { api } from '../../lib/api';
import { Category } from '../../lib/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - 32 - CARD_GAP) / 2;

const CATEGORY_GRADIENTS: Record<string, [string, string]> = {
  politics: ['#dc2626', '#f87171'],
  business: ['#2563eb', '#60a5fa'],
  technology: ['#7c3aed', '#a78bfa'],
  sports: ['#16a34a', '#4ade80'],
  entertainment: ['#db2777', '#f472b6'],
  health: ['#0d9488', '#2dd4bf'],
  science: ['#ea580c', '#fb923c'],
  education: ['#e65100', '#f97316'],
  world: ['#0d1b4c', '#1E41EB'],
  economy: ['#2563eb', '#3b82f6'],
  breaking: ['#dc2626', '#ef4444'],
  'breaking-news': ['#dc2626', '#ef4444'],
  'social-affairs': ['#6366f1', '#818cf8'],
  default: ['#6b7280', '#9ca3af'],
};

const CATEGORY_NAME_TRANSLATIONS: Record<string, { am: string; en: string }> = {
  'politics': { am: 'ፖለቲካ', en: 'Politics' },
  'economy': { am: 'ኢኮኖሚ', en: 'Economy' },
  'business': { am: 'ንግድ', en: 'Business' },
  'education': { am: 'ትምህርት', en: 'Education' },
  'sports': { am: 'ስፖርት', en: 'Sports' },
  'technology': { am: 'ቴክኖሎጂ', en: 'Technology' },
  'health': { am: 'ጤና', en: 'Health' },
  'social-affairs': { am: 'ማህበራዊ', en: 'Social' },
  'entertainment': { am: 'መዝናኛ', en: 'Entertainment' },
  'world': { am: 'ዓለም አቀፍ', en: 'World' },
  'science': { am: 'ሳይንስ', en: 'Science' },
  'breaking': { am: 'ሰበር ዜና', en: 'Breaking' },
  'breaking-news': { am: 'ሰበር ዜና', en: 'Breaking' },
};

const CATEGORY_NAME_BY_NAME: Record<string, { am: string; en: string }> = {
  'Sports': { am: 'ስፖርት', en: 'Sports' },
  'Technology & Innovation': { am: 'ቴክኖሎጂ', en: 'Technology' },
  'Health & Public Welfare': { am: 'ጤና', en: 'Health' },
  'Society & Social Affairs': { am: 'ማህበራዊ', en: 'Social' },
  'Business & Investment': { am: 'ንግድ', en: 'Business' },
  'Politics': { am: 'ፖለቲካ', en: 'Politics' },
  'Economy': { am: 'ኢኮኖሚ', en: 'Economy' },
  'Education': { am: 'ትምህርት', en: 'Education' },
  'Breaking News': { am: 'ሰበር ዜና', en: 'Breaking' },
  'Entertainment': { am: 'መዝናኛ', en: 'Entertainment' },
  'World': { am: 'ዓለም አቀፍ', en: 'World' },
  'Science': { am: 'ሳይንስ', en: 'Science' },
};

const ICON_BY_SLUG: Record<string, keyof typeof Ionicons.glyphMap> = {
  politics: 'flag',
  business: 'bar-chart',
  technology: 'rocket',
  sports: 'football',
  entertainment: 'musical-notes',
  health: 'heart',
  science: 'flask',
  education: 'school',
  world: 'earth',
  opinion: 'chatbubble-ellipses',
  economy: 'trending-up',
  breaking: 'flash',
  'breaking-news': 'flash',
  'social-affairs': 'people-circle',
};

const ICON_BY_NAME: Record<string, keyof typeof Ionicons.glyphMap> = {
  'Sports': 'football',
  'Technology & Innovation': 'rocket',
  'Health & Public Welfare': 'heart',
  'Society & Social Affairs': 'people-circle',
  'Business & Investment': 'bar-chart',
  'Politics': 'flag',
  'Economy': 'trending-up',
  'Education': 'school',
  'Breaking News': 'flash',
  'Entertainment': 'musical-notes',
  'World': 'earth',
  'Science': 'flask',
};

function CategoryCard({ category, index, language, onPress }: {
  category: Category;
  index: number;
  language: string;
  onPress: () => void;
}) {
  const slug = category.slug?.toLowerCase();
  const gradient = CATEGORY_GRADIENTS[slug] || CATEGORY_GRADIENTS.default;
  const icon = ICON_BY_SLUG[slug] || ICON_BY_NAME[category.name] || 'newspaper-outline';
  
  let trans = CATEGORY_NAME_TRANSLATIONS[slug];
  if (!trans) trans = CATEGORY_NAME_BY_NAME[category.name];
  const label = trans ? (language === 'am' ? trans.am : trans.en) : category.name;

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 60).duration(400).springify()}
      style={{
        width: CARD_WIDTH,
        marginBottom: CARD_GAP,
        marginRight: index % 2 === 0 ? CARD_GAP : 0,
      }}
    >
      <TouchableOpacity
        onPress={() => {
          if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 20,
            padding: 20,
            height: 130,
            justifyContent: 'space-between',
            ...Platform.select({
              web: { boxShadow: `0 6px 12px ${gradient[0]}40` } as any,
              default: { shadowColor: gradient[0], shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 5 },
            }),
          }}
        >
          {/* Icon */}
          <View style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: 'rgba(255,255,255,0.2)',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Ionicons name={icon} size={24} color="#fff" />
          </View>

          {/* Label */}
          <Text style={{
            color: '#fff',
            fontSize: 15,
            fontWeight: '700',
            letterSpacing: -0.2,
          }}>
            {label}
          </Text>

          {/* Decorative circle */}
          <View style={{
            position: 'absolute',
            top: -20,
            right: -20,
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: 'rgba(255,255,255,0.08)',
          }} />
          <View style={{
            position: 'absolute',
            bottom: -10,
            right: 20,
            width: 50,
            height: 50,
            borderRadius: 25,
            backgroundColor: 'rgba(255,255,255,0.06)',
          }} />
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function CategoriesScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { language, t } = useLanguage();

  const fetchCategories = useCallback(async () => {
    try {
      setError(null);
      const response = await api.getCategories();
      setCategories(response.data || []);
    } catch (err: any) {
      console.error('Failed to fetch categories:', err);
      setError(err.message || 'Failed to load categories');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCategories();
  }, [fetchCategories]);

  if (loading) {
    return <LoadingState message={t('በመጫን ላይ...', 'Loading categories...')} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchCategories} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <Header />
      
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#1E41EB" />
        }
      >
        {/* Page Title */}
        <Animated.View entering={FadeInDown.duration(500)} style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <View style={{ width: 4, height: 28, backgroundColor: '#e65100', borderRadius: 2, marginRight: 10 }} />
            <Text style={{ fontSize: 26, fontWeight: '800', color: '#111827', letterSpacing: -0.5 }}>
              {t('ክፍሎች', 'Sections')}
            </Text>
          </View>
          <Text style={{ fontSize: 14, color: '#6b7280', marginLeft: 14 }}>
            {t('Browse all news categories', 'ሁሉንም የዜና ክፍሎች ያስሱ')}
          </Text>
        </Animated.View>

        {/* 2-Column Grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {categories.map((category, index) => (
            <CategoryCard
              key={category.id}
              category={category}
              index={index}
              language={language}
              onPress={() => router.push(`/category/${category.slug}`)}
            />
          ))}
        </View>

        {/* "Opinion" special card after categories */}
        <Animated.View entering={FadeInDown.delay(categories.length * 60 + 100).duration(400)}>
          <TouchableOpacity
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push('/opinions');
            }}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#7c3aed', '#a78bfa']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                borderRadius: 20,
                padding: 20,
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 4,
                ...Platform.select({
                  web: { boxShadow: '0 6px 12px rgba(124,58,237,0.25)' } as any,
                  default: { shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 5 },
                }),
              }}
            >
              <View style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 16,
              }}>
                <Ionicons name="chatbubble-ellipses" size={28} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>
                  {t('አስተያየት', 'Opinion')}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 }}>
                  {t('Expert analysis & perspectives', 'ባለሙያዎች ትንታኔ')}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={22} color="rgba(255,255,255,0.8)" />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header, LoadingState, ErrorState, useLanguage } from '../../components';
import { api } from '../../lib/api';
import { Category } from '../../lib/types';

const CATEGORY_COLORS: Record<string, string> = {
  politics: '#dc2626',
  business: '#2563eb',
  technology: '#7c3aed',
  sports: '#16a34a',
  entertainment: '#db2777',
  health: '#0d9488',
  science: '#ea580c',
  education: '#e65100',
  world: '#0d1b4c',
  opinion: '#9333ea',
  breaking: '#dc2626',
  'breaking-news': '#dc2626',
  economy: '#2563eb',
  default: '#6b7280',
};

// Category name translations by slug
const CATEGORY_NAME_TRANSLATIONS: Record<string, { am: string; en: string }> = {
  'politics': { am: 'ፖለቲካ', en: 'Politics' },
  'economy': { am: 'ኢኮኖሚ', en: 'Economy' },
  'business': { am: 'ንግድ እና ኢንቨስትመንት', en: 'Business & Investment' },
  'education': { am: 'ትምህርት', en: 'Education' },
  'sports': { am: 'ስፖርት', en: 'Sports' },
  'technology': { am: 'ቴክኖሎጂ እና ፈጠራ', en: 'Technology & Innovation' },
  'health': { am: 'ጤና እና የህዝብ ደህንነት', en: 'Health & Public Welfare' },
  'social-affairs': { am: 'ማህበራዊ ጉዳዮች', en: 'Society & Social Affairs' },
  'entertainment': { am: 'መዝናኛ', en: 'Entertainment' },
  'world': { am: 'ዓለም አቀፍ', en: 'World' },
  'science': { am: 'ሳይንስ', en: 'Science' },
  'breaking': { am: 'ሰበር ዜና', en: 'Breaking News' },
  'breaking-news': { am: 'ሰበር ዜና', en: 'Breaking News' },
};

// Name-based translations (fallback when slug doesn't match)
const CATEGORY_NAME_BY_NAME: Record<string, { am: string; en: string }> = {
  'Sports': { am: 'ስፖርት', en: 'Sports' },
  'Technology & Innovation': { am: 'ቴክኖሎጂ እና ፈጠራ', en: 'Technology & Innovation' },
  'Health & Public Welfare': { am: 'ጤና እና የህዝብ ደህንነት', en: 'Health & Public Welfare' },
  'Society & Social Affairs': { am: 'ማህበራዊ ጉዳዮች', en: 'Society & Social Affairs' },
  'Business & Investment': { am: 'ንግድ እና ኢንቨስትመንት', en: 'Business & Investment' },
  'Politics': { am: 'ፖለቲካ', en: 'Politics' },
  'Economy': { am: 'ኢኮኖሚ', en: 'Economy' },
  'Education': { am: 'ትምህርት', en: 'Education' },
  'Breaking News': { am: 'ሰበር ዜና', en: 'Breaking News' },
  'Entertainment': { am: 'መዝናኛ', en: 'Entertainment' },
  'World': { am: 'ዓለም አቀፍ', en: 'World' },
  'Science': { am: 'ሳይንስ', en: 'Science' },
};

// Description translations by slug
const CATEGORY_DESC_TRANSLATIONS: Record<string, { am: string; en: string }> = {
  'politics': { 
    am: 'የፖለቲካ ዜናዎችና ትንታኔዎች', 
    en: 'Covers federal and regional government affairs, policy decisions, political parties, elections, diplomacy, peace negotiations, constitutional issues, and governance reforms.' 
  },
  'economy': { 
    am: 'የኢኮኖሚ ዜናዎችና ዘገባዎች', 
    en: 'Focuses on macro-economic developments such as inflation, currency exchange rates, taxation, public finance, investment, trade, banking, and financial sector reforms.' 
  },
  'education': { 
    am: 'የትምህርት ዜናዎችና ዘገባዎች', 
    en: 'Reports on schools, universities, national exams, education policy, curriculum reforms, academic research, and challenges facing the education sector.' 
  },
  'sports': { 
    am: 'የስፖርት ዜናዎች', 
    en: 'Covers local and international sports involving Ethiopian athletes, football leagues, athletics, Olympic participation, and sports development programs.' 
  },
  'technology': { 
    am: 'የቴክኖሎጂ ዜናዎችና ፈጠራ', 
    en: 'Reports on digital transformation, fintech, telecom (Ethio Telecom, Safaricom Ethiopia), e-government, startups, cybersecurity, and emerging technologies.' 
  },
  'health': { 
    am: 'የጤና ዜናዎች', 
    en: 'Covers public health issues, disease outbreaks, healthcare services, hospital developments, health policy, nutrition, and social protection programs.' 
  },
  'social-affairs': { 
    am: 'ማህበራዊ ጉዳዮች', 
    en: 'Addresses social issues including poverty, displacement (IDPs), gender equality, youth affairs, social justice, human rights, and community development.' 
  },
  'business': { 
    am: 'የንግድና ኢንቨስትመንት ዜናዎች', 
    en: 'Reports on private and public enterprises, foreign direct investment (FDI), startups, industrial parks, privatization programs, entrepreneurship, and major business deals in Ethiopia.' 
  },
  'breaking': { 
    am: 'አስቸኳይ ዜናዎች', 
    en: 'Covers urgent events as they happen, often before full analysis or details are available. Typically includes political crises, natural disasters, accidents, security incidents, major government announcements, or any significant events.' 
  },
};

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

  const getCategoryColor = (slug: string): string => {
    return CATEGORY_COLORS[slug?.toLowerCase()] || CATEGORY_COLORS.default;
  };

  // Icon mapping by slug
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

  // Icon mapping by name (for categories where slug doesn't match)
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

  const getCategoryIcon = (category: Category): keyof typeof Ionicons.glyphMap => {
    // Try slug-based lookup first
    const slugKey = category.slug?.toLowerCase();
    if (ICON_BY_SLUG[slugKey]) {
      return ICON_BY_SLUG[slugKey];
    }
    
    // Try name-based lookup
    if (ICON_BY_NAME[category.name]) {
      return ICON_BY_NAME[category.name];
    }
    
    return 'newspaper-outline';
  };

  // Get translated category name - tries slug first, then name-based lookup
  const getCategoryName = (category: Category) => {
    // Try slug lookup first
    const slugKey = category.slug?.toLowerCase();
    let trans = CATEGORY_NAME_TRANSLATIONS[slugKey];
    
    // If no match by slug, try by category name
    if (!trans) {
      trans = CATEGORY_NAME_BY_NAME[category.name];
    }
    
    if (trans) {
      return language === 'am' ? trans.am : trans.en;
    }
    return category.name;
  };

  // Get translated category description - uses slug-based lookup with name fallback
  const getCategoryDescription = (category: Category) => {
    const slugKey = category.slug?.toLowerCase();
    let trans = CATEGORY_DESC_TRANSLATIONS[slugKey];
    
    // Also add name-based description lookup
    if (!trans) {
      // Try to find by matching key parts of category name
      const nameKey = category.name?.toLowerCase()
        .replace(/\s*&\s*/g, '-')
        .replace(/\s+/g, '-');
      trans = CATEGORY_DESC_TRANSLATIONS[nameKey];
    }
    
    if (trans) {
      return language === 'am' ? trans.am : trans.en;
    }
    return category.description;
  };

  if (loading) {
    return <LoadingState message={t('በመጫን ላይ...', 'Loading categories...')} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchCategories} />;
  }

  return (
    <View className="flex-1 bg-white">
      <Header />
      
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="border-l-4 border-[#e65100] pl-3 mb-6">
          <Text className="text-xl font-bold text-gray-900">
            {t('ክፍሎች', 'Sections')}
          </Text>
          <Text className="text-sm text-gray-500">
            {t('Sections', 'ክፍሎች')}
          </Text>
        </View>
        
        {/* Categories List */}
        {categories.map((category) => {
          const color = getCategoryColor(category.slug);
          return (
            <TouchableOpacity
              key={category.id}
              onPress={() => router.push(`/category/${category.slug}`)}
              className="bg-gray-50 mb-3 rounded-lg overflow-hidden border border-gray-100"
            >
              <View className="flex-row items-center">
                {/* Color Bar */}
                <View 
                  className="w-1.5 self-stretch"
                  style={{ backgroundColor: color }}
                />
                
                <View className="flex-1 flex-row items-center px-4 py-4">
                  {/* Icon */}
                  <View 
                    className="w-11 h-11 rounded-full items-center justify-center mr-4"
                    style={{ backgroundColor: `${color}15` }}
                  >
                    <Ionicons 
                      name={getCategoryIcon(category)} 
                      size={22} 
                      color={color}
                    />
                  </View>
                  
                  {/* Text */}
                  <View className="flex-1">
                    <Text className="text-gray-900 text-base font-bold">
                      {getCategoryName(category)}
                    </Text>
                    {category.description && (
                      <Text className="text-gray-500 text-sm mt-0.5" numberOfLines={2}>
                        {getCategoryDescription(category)}
                      </Text>
                    )}
                  </View>
                  
                  {/* Arrow */}
                  <Ionicons name="chevron-forward" size={18} color="#d1d5db" />
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

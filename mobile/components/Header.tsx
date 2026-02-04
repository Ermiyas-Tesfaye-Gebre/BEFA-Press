import { View, Text, TouchableOpacity, ScrollView, Modal, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useState, useEffect, createContext, useContext } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import { useTheme } from '../lib/ThemeContext';

// Language Context
interface LanguageContextType {
  language: 'am' | 'en';
  toggleLanguage: () => void;
  t: (amharic: string, english: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'am',
  toggleLanguage: () => {},
  t: (am) => am,
});

export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<'am' | 'en'>('am');

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'am' ? 'en' : 'am');
  };

  const t = (amharic: string, english: string) => {
    return language === 'am' ? amharic : english;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

interface HeaderProps {
  showBack?: boolean;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  displayOrder: number;
}

// Category translations - supports multiple slugs and name matching
const CATEGORY_TRANSLATIONS: Record<string, { am: string; en: string }> = {
  'politics': { am: 'ፖለቲካ', en: 'Politics' },
  'economy': { am: 'ኢኮኖሚ', en: 'Economy' },
  'business': { am: 'ንግድ እና ኢንቨስትመንት', en: 'Business' },
  'education': { am: 'ትምህርት', en: 'Education' },
  'sports': { am: 'ስፖርት', en: 'Sports' },
  'technology': { am: 'ቴክኖሎጂ እና ፈጠራ', en: 'Technology' },
  'health': { am: 'ጤና እና የህዝብ ደህንነት', en: 'Health' },
  'social-affairs': { am: 'ማህበራዊ ጉዳዮች', en: 'Social Affairs' },
  'entertainment': { am: 'መዝናኛ', en: 'Entertainment' },
  'world': { am: 'ዓለም አቀፍ', en: 'World' },
  'science': { am: 'ሳይንስ', en: 'Science' },
  // Multiple formats for breaking news
  'breaking': { am: 'ሰበር ዜና', en: 'Breaking News' },
  'breaking-news': { am: 'ሰበር ዜና', en: 'Breaking News' },
  'breakingnews': { am: 'ሰበር ዜና', en: 'Breaking News' },
};

// Name-based translations (for when slug doesn't match)
const NAME_TRANSLATIONS: Record<string, { am: string; en: string }> = {
  'Breaking News': { am: 'ሰበር ዜና', en: 'Breaking News' },
  'breaking news': { am: 'ሰበር ዜና', en: 'Breaking News' },
  'Politics': { am: 'ፖለቲካ', en: 'Politics' },
  'Economy': { am: 'ኢኮኖሚ', en: 'Economy' },
  'Education': { am: 'ትምህርት', en: 'Education' },
  'Sports': { am: 'ስፖርት', en: 'Sports' },
  'Technology': { am: 'ቴክኖሎጂ እና ፈጠራ', en: 'Technology & Innovation' },
  'Technology & Innovation': { am: 'ቴክኖሎጂ እና ፈጠራ', en: 'Technology & Innovation' },
  'Health': { am: 'ጤና እና የህዝብ ደህንነት', en: 'Health & Public Welfare' },
  'Health & Public Welfare': { am: 'ጤና እና የህዝብ ደህንነት', en: 'Health & Public Welfare' },
  'Entertainment': { am: 'መዝናኛ', en: 'Entertainment' },
  'World': { am: 'ዓለም አቀፍ', en: 'World' },
  'Business': { am: 'ንግድ እና ኢንቨስትመንት', en: 'Business & Investment' },
  'Business & Investment': { am: 'ንግድ እና ኢንቨስትመንት', en: 'Business & Investment' },
  'Society & Social Affairs': { am: 'ማህበራዊ ጉዳዮች', en: 'Society & Social Affairs' },
  'Social Affairs': { am: 'ማህበራዊ ጉዳዮች', en: 'Society & Social Affairs' },
};

// Profile Dropdown Component
function ProfileDropdown() {
  const router = useRouter();
  const { isLoggedIn, user, logout } = useAuth();
  const { themeMode, toggleTheme, isDark } = useTheme();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    setShowDropdown(false);
    await logout();
    router.push('/');
  };

  const handleBookmarks = () => {
    setShowDropdown(false);
    router.push('/bookmarks');
  };

  const handleProfile = () => {
    setShowDropdown(false);
    // Navigate to profile page when implemented
    // For now, just close the dropdown
  };

  const handleLogin = () => {
    setShowDropdown(false);
    router.push('/login');
  };

  const getThemeLabel = () => {
    if (themeMode === 'system') return 'System';
    if (themeMode === 'dark') return 'Dark';
    return 'Light';
  };

  return (
    <View>
      <TouchableOpacity 
        onPress={() => setShowDropdown(true)}
        className="w-10 h-10 items-center justify-center"
      >
        {isLoggedIn ? (
          <View className="w-8 h-8 rounded-full bg-[#1E41EB] items-center justify-center">
            <Text className="text-white font-bold text-sm">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
        ) : (
          <Ionicons name="person-circle-outline" size={26} color={isDark ? "#ffffff" : "#1E41EB"} />
        )}
      </TouchableOpacity>

      {/* Dropdown Modal */}
      <Modal
        visible={showDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDropdown(false)}
      >
        <Pressable 
          onPress={() => setShowDropdown(false)}
          className="flex-1 bg-black/30"
        >
          <View className={`absolute right-4 top-24 rounded-xl shadow-xl overflow-hidden min-w-[200px] ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            {/* User Info */}
            <View className={`px-4 py-3 border-b ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
              <Text className={`font-bold text-base ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {isLoggedIn ? (user?.fullName || 'User') : 'Guest'}
              </Text>
              {isLoggedIn && user?.email && (
                <Text className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{user.email}</Text>
              )}
            </View>

            {/* Menu Items */}
            {isLoggedIn ? (
              <>
                <TouchableOpacity 
                  onPress={handleProfile}
                  className={`flex-row items-center px-4 py-3 border-b ${isDark ? 'border-gray-700' : 'border-gray-50'}`}
                >
                  <Ionicons name="person-outline" size={20} color={isDark ? "#9ca3af" : "#4b5563"} />
                  <Text className={`ml-3 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>ፕሮፋይል</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={handleBookmarks}
                  className={`flex-row items-center px-4 py-3 border-b ${isDark ? 'border-gray-700' : 'border-gray-50'}`}
                >
                  <Ionicons name="bookmark-outline" size={20} color={isDark ? "#9ca3af" : "#4b5563"} />
                  <Text className={`ml-3 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>የተቀመጡ ዜናዎች</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity 
                onPress={handleLogin}
                className={`flex-row items-center px-4 py-3 border-b ${isDark ? 'border-gray-700' : 'border-gray-50'}`}
              >
                <Ionicons name="log-in-outline" size={20} color="#1E41EB" />
                <Text className={`ml-3 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>ግባ / ተመዝገብ</Text>
              </TouchableOpacity>
            )}

            {/* Theme Toggle */}
            <TouchableOpacity 
              onPress={toggleTheme}
              className={`flex-row items-center px-4 py-3 border-b ${isDark ? 'border-gray-700' : 'border-gray-50'}`}
            >
              <Ionicons 
                name={themeMode === 'dark' ? "moon" : themeMode === 'light' ? "sunny" : "settings-outline"} 
                size={20} 
                color={isDark ? "#9ca3af" : "#4b5563"} 
              />
              <View className="flex-1 ml-3 flex-row justify-between items-center">
                <Text className={isDark ? 'text-gray-200' : 'text-gray-700'}>Theme</Text>
                <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{getThemeLabel()}</Text>
              </View>
            </TouchableOpacity>

            {isLoggedIn && (
              <TouchableOpacity 
                onPress={handleLogout}
                className="flex-row items-center px-4 py-3"
              >
                <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                <Text className="text-red-500 ml-3">ውጣ</Text>
              </TouchableOpacity>
            )}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export function Header({ showBack = false }: HeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const { language, toggleLanguage, t } = useLanguage();

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.getCategories();
        const data = response.data || [];
        const sorted = [...data].sort((a: Category, b: Category) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        setCategories(sorted);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const mainCategories = categories.slice(0, 5);
  const moreCategories = categories.slice(5);

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  // Improved getCategoryLabel - checks slug first, then name
  const getCategoryLabel = (category: Category) => {
    // Try slug lookup first (normalize to lowercase)
    const slugKey = category.slug?.toLowerCase();
    let trans = CATEGORY_TRANSLATIONS[slugKey];
    
    // If no match by slug, try by name
    if (!trans) {
      trans = NAME_TRANSLATIONS[category.name];
    }
    
    // If found translation, return based on language
    if (trans) {
      return language === 'am' ? trans.am : trans.en;
    }
    
    // Fallback to category name from API
    return category.name;
  };

  // Get Ethiopian date
  const getEthiopianDate = () => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    try {
      if (language === 'am') {
        return today.toLocaleDateString('am-ET-u-ca-ethiopic', options);
      }
      return today.toLocaleDateString('en-US', options);
    } catch {
      return today.toLocaleDateString('en-US', options);
    }
  };

  return (
    <View style={{ paddingTop: insets.top }}>
      {/* Ethiopian Edition & Date */}
      <View className="bg-white px-4 py-2 flex-row items-center justify-center border-b border-gray-100">
        <Ionicons name="globe-outline" size={14} color="#666" />
        <Text className="text-gray-700 text-xs font-bold ml-2">
          {t('የኢትዮጵያ እትም', 'Ethiopian Edition')}
        </Text>
        <Text className="text-gray-400 text-xs mx-2">|</Text>
        <Text className="text-gray-700 text-xs font-bold">{getEthiopianDate()}</Text>
      </View>

      {/* Top Header - Logo Left, Controls Right */}
      <View className="bg-white px-4 py-3 flex-row items-center justify-between border-b border-gray-100">
        {/* Left Side - Back or Logo */}
        <View className="flex-row items-center flex-1">
          {showBack ? (
            <TouchableOpacity 
              onPress={() => router.back()}
              className="w-10 h-10 items-center justify-center mr-2"
            >
              <Ionicons name="arrow-back" size={24} color="#1E41EB" />
            </TouchableOpacity>
          ) : null}
          
          {/* Logo - BEFA PRESS (Left aligned) */}
          <TouchableOpacity onPress={() => router.push('/')} className="flex-row items-center">
            <View>
              <Text className="text-2xl font-black tracking-tight text-gray-900">BEFA</Text>
              <Text className="text-sm font-bold text-gray-900 -mt-1">
                PRESS <Text className="text-[#e65100]">—</Text>
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        
        {/* Right Side - Language Toggle & Search */}
        <View className="flex-row items-center">
          {/* Language Toggle Button */}
          <TouchableOpacity 
            onPress={toggleLanguage}
            className="flex-row items-center bg-gray-100 rounded-full px-3 py-1.5 mr-3"
          >
            <Ionicons name="swap-horizontal" size={16} color="#1E41EB" />
            <Text className="text-sm font-semibold text-[#1E41EB] ml-1">
              {language === 'am' ? 'EN' : 'አማ'}
            </Text>
          </TouchableOpacity>

          {/* Search */}
          <TouchableOpacity 
            onPress={() => router.push('/search')}
            className="w-10 h-10 items-center justify-center"
          >
            <Ionicons name="search" size={22} color="#1E41EB" />
          </TouchableOpacity>

          {/* Bookmarks */}
          <TouchableOpacity 
            onPress={() => router.push('/bookmarks')}
            className="w-10 h-10 items-center justify-center"
          >
            <Ionicons name="bookmark-outline" size={22} color="#1E41EB" />
          </TouchableOpacity>

          {/* Profile / Login with Dropdown */}
          <ProfileDropdown />
        </View>
      </View>

      {/* Navigation Bar - Blue Background */}
      <View className="bg-[#1E41EB] flex-row">
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 4 }}
        >
          {/* Home */}
          <TouchableOpacity
            onPress={() => router.push('/')}
            className={`px-3 py-3 ${isActive('/') && pathname === '/' ? 'border-b-2 border-[#e65100]' : ''}`}
          >
            <Text className={`text-sm font-medium ${isActive('/') && pathname === '/' ? 'text-[#e65100]' : 'text-white'}`}>
              {t('ዋና ገጽ', 'Home')}
            </Text>
          </TouchableOpacity>

          {/* Dynamic Categories */}
          {mainCategories.map((category) => (
            <TouchableOpacity
              key={category.id}
              onPress={() => router.push(`/category/${category.slug}` as any)}
              className={`px-3 py-3 ${isActive(`/category/${category.slug}`) ? 'border-b-2 border-[#e65100]' : ''}`}
            >
              <Text className={`text-sm font-medium ${isActive(`/category/${category.slug}`) ? 'text-[#e65100]' : 'text-white'}`}>
                {getCategoryLabel(category)}
              </Text>
            </TouchableOpacity>
          ))}

          {/* More Dropdown */}
          {moreCategories.length > 0 && (
            <TouchableOpacity
              onPress={() => setShowMore(true)}
              className="px-3 py-3 flex-row items-center"
            >
              <Text className="text-white text-sm font-medium">{t('ተጨማሪ', 'More')}</Text>
              <Ionicons name="chevron-down" size={14} color="white" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Opinion Button */}
        <TouchableOpacity
          onPress={() => router.push('/opinions')}
          className={`px-4 py-3 ${pathname === '/opinions' ? 'bg-[#e65100]' : 'bg-[#0d1b4c]'}`}
        >
          <Text className="text-white text-sm font-medium">{t('አስተያየት', 'Opinion')}</Text>
        </TouchableOpacity>
      </View>

      {/* Dropdown Modal */}
      <Modal
        visible={showMore}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMore(false)}
      >
        <Pressable 
          className="flex-1 bg-black/50 items-center justify-center" 
          onPress={() => setShowMore(false)}
        >
          <View 
            className="bg-white rounded-lg shadow-xl overflow-hidden mx-8"
            style={{ minWidth: 280, maxWidth: 340 }}
          >
            <View className="bg-gray-50 px-4 py-3 border-b border-gray-100">
              <Text className="text-sm font-bold text-gray-500">
                {t('ተጨማሪ ክፍሎች', 'More Sections')}
              </Text>
            </View>
            
            {moreCategories.map((category, index) => (
              <TouchableOpacity
                key={category.id}
                onPress={() => {
                  setShowMore(false);
                  router.push(`/category/${category.slug}` as any);
                }}
                className={`px-4 py-4 ${index < moreCategories.length - 1 ? 'border-b border-gray-100' : ''}`}
              >
                <Text className="text-gray-800 font-medium text-base">
                  {getCategoryLabel(category)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

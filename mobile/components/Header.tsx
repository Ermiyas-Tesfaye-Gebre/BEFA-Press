import { View, Text, TouchableOpacity, ScrollView, Modal, Pressable, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useState, useEffect, createContext, useContext } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Animated, { FadeIn, FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { api } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import { useTheme } from '../lib/ThemeContext';

// Language Context
interface LanguageContextType {
  language: 'am' | 'en';
  toggleLanguage: () => void;
  t: (amharic: string, english?: string) => string;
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

  const t = (amharic: string, english?: string) => {
    if (!english) return amharic;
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

const CATEGORY_TRANSLATIONS: Record<string, { am: string; en: string }> = {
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
  'breakingnews': { am: 'ሰበር ዜና', en: 'Breaking' },
};

const NAME_TRANSLATIONS: Record<string, { am: string; en: string }> = {
  'Breaking News': { am: 'ሰበር ዜና', en: 'Breaking' },
  'breaking news': { am: 'ሰበር ዜና', en: 'Breaking' },
  'Politics': { am: 'ፖለቲካ', en: 'Politics' },
  'Economy': { am: 'ኢኮኖሚ', en: 'Economy' },
  'Education': { am: 'ትምህርት', en: 'Education' },
  'Sports': { am: 'ስፖርት', en: 'Sports' },
  'Technology': { am: 'ቴክኖሎጂ', en: 'Technology' },
  'Technology & Innovation': { am: 'ቴክኖሎጂ', en: 'Technology' },
  'Health': { am: 'ጤና', en: 'Health' },
  'Health & Public Welfare': { am: 'ጤና', en: 'Health' },
  'Entertainment': { am: 'መዝናኛ', en: 'Entertainment' },
  'World': { am: 'ዓለም አቀፍ', en: 'World' },
  'Business': { am: 'ንግድ', en: 'Business' },
  'Business & Investment': { am: 'ንግድ', en: 'Business' },
  'Society & Social Affairs': { am: 'ማህበራዊ', en: 'Social' },
  'Social Affairs': { am: 'ማህበራዊ', en: 'Social' },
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

  return (
    <View>
      <TouchableOpacity
        onPress={() => setShowDropdown(true)}
        style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
      >
        {isLoggedIn ? (
          <LinearGradient
            colors={['#1E41EB', '#3b82f6']}
            style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </LinearGradient>
        ) : (
          <Ionicons name="person-circle-outline" size={26} color="#1E41EB" />
        )}
      </TouchableOpacity>

      <Modal
        visible={showDropdown}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDropdown(false)}
      >
        <Pressable
          onPress={() => setShowDropdown(false)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' }}
        >
          <Animated.View
            entering={FadeInDown.duration(200)}
            style={{
              position: 'absolute',
              right: 16,
              top: 100,
              backgroundColor: '#fff',
              borderRadius: 20,
              overflow: 'hidden',
              minWidth: 220,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.12,
              shadowRadius: 20,
              elevation: 10,
            }}
          >
            {/* User Info */}
            <LinearGradient
              colors={['#f8fafc', '#f1f5f9']}
              style={{ paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }}
            >
              <Text style={{ fontWeight: '700', fontSize: 15, color: '#111827' }}>
                {isLoggedIn ? (user?.fullName || 'User') : 'Guest'}
              </Text>
              {isLoggedIn && user?.email && (
                <Text style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{user.email}</Text>
              )}
            </LinearGradient>

            {isLoggedIn ? (
              <>
                <DropdownItem icon="bookmark-outline" label="Saved Articles" onPress={() => { setShowDropdown(false); router.push('/bookmarks'); }} />
                <DropdownItem icon={themeMode === 'dark' ? 'moon' : 'sunny'} label={`Theme: ${themeMode}`} onPress={toggleTheme} />
                <DropdownItem icon="log-out-outline" label="Sign Out" onPress={handleLogout} danger />
              </>
            ) : (
              <DropdownItem icon="log-in-outline" label="Sign In" onPress={() => { setShowDropdown(false); router.push('/login'); }} />
            )}
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}

function DropdownItem({ icon, label, onPress, danger }: { icon: any; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#f8f8f8' }}
    >
      <Ionicons name={icon} size={18} color={danger ? '#ef4444' : '#6b7280'} />
      <Text style={{ marginLeft: 12, fontSize: 14, fontWeight: '500', color: danger ? '#ef4444' : '#374151' }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Header({ showBack = false }: HeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const { language, toggleLanguage, t } = useLanguage();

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

  const getCategoryLabel = (category: Category) => {
    const slugKey = category.slug?.toLowerCase();
    let trans = CATEGORY_TRANSLATIONS[slugKey];
    if (!trans) trans = NAME_TRANSLATIONS[category.name];
    if (trans) return language === 'am' ? trans.am : trans.en;
    return category.name;
  };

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
    <View style={{ paddingTop: insets.top, backgroundColor: '#fff' }}>
      {/* Date bar */}
      <View style={{
        paddingHorizontal: 16,
        paddingVertical: 6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
      }}>
        <Ionicons name="globe-outline" size={12} color="#9ca3af" />
        <Text style={{ color: '#6b7280', fontSize: 11, fontWeight: '600', marginLeft: 6 }}>
          {t('የኢትዮጵያ እትም', 'Ethiopian Edition')}
        </Text>
        <Text style={{ color: '#d1d5db', fontSize: 11, marginHorizontal: 6 }}>|</Text>
        <Text style={{ color: '#6b7280', fontSize: 11, fontWeight: '500' }}>{getEthiopianDate()}</Text>
      </View>

      {/* Logo + Controls */}
      <View style={{
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
      }}>
        {/* Left: Back or Logo */}
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          {showBack && (
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}
            >
              <Ionicons name="arrow-back" size={22} color="#1E41EB" />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => router.push('/')} style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={{ fontSize: 24, fontWeight: '900', color: '#111827', letterSpacing: -0.5 }}>BEFA</Text>
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#111827', marginLeft: 4 }}>
              PRESS
            </Text>
            <Text style={{ fontSize: 13, fontWeight: '900', color: '#e65100', marginLeft: 2 }}>—</Text>
          </TouchableOpacity>
        </View>

        {/* Right: Controls */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {/* Language Toggle Pill */}
          <TouchableOpacity
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleLanguage();
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#EEF2FF',
              borderRadius: 20,
              paddingHorizontal: 10,
              paddingVertical: 6,
              marginRight: 4,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E41EB' }}>
              {language === 'am' ? 'EN' : 'አማ'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/search')}
            style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="search" size={20} color="#374151" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/bookmarks')}
            style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="bookmark-outline" size={20} color="#374151" />
          </TouchableOpacity>

          <ProfileDropdown />
        </View>
      </View>

      {/* Navigation Bar */}
      <LinearGradient
        colors={['#1E41EB', '#1a3acc']}
        style={{ flexDirection: 'row' }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 8 }}
        >
          {/* Home */}
          <TouchableOpacity
            onPress={() => router.push('/')}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 10,
              marginRight: 2,
            }}
          >
            {isActive('/') && pathname === '/' ? (
              <View style={{ backgroundColor: 'rgba(230,81,0,0.9)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 }}>
                <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>{t('ዋና ገጽ', 'Home')}</Text>
              </View>
            ) : (
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '500' }}>{t('ዋና ገጽ', 'Home')}</Text>
            )}
          </TouchableOpacity>

          {/* Dynamic Categories */}
          {mainCategories.map((category) => {
            const active = isActive(`/category/${category.slug}`);
            return (
              <TouchableOpacity
                key={category.id}
                onPress={() => router.push(`/category/${category.slug}` as any)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  marginRight: 2,
                }}
              >
                {active ? (
                  <View style={{ backgroundColor: 'rgba(230,81,0,0.9)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 }}>
                    <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>{getCategoryLabel(category)}</Text>
                  </View>
                ) : (
                  <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '500' }}>{getCategoryLabel(category)}</Text>
                )}
              </TouchableOpacity>
            );
          })}

          {/* More Dropdown */}
          {moreCategories.length > 0 && (
            <TouchableOpacity
              onPress={() => setShowMore(true)}
              style={{ paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center' }}
            >
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '500' }}>{t('ተጨማሪ', 'More')}</Text>
              <Ionicons name="chevron-down" size={14} color="rgba(255,255,255,0.7)" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Opinion Button */}
        <TouchableOpacity
          onPress={() => router.push('/opinions')}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 10,
            backgroundColor: pathname === '/opinions' ? '#e65100' : 'rgba(0,0,0,0.15)',
            borderTopLeftRadius: 16,
            borderBottomLeftRadius: 16,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>{t('አስተያየት', 'Opinion')}</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* More Categories Modal */}
      <Modal
        visible={showMore}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMore(false)}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}
          onPress={() => setShowMore(false)}
        >
          <Animated.View
            entering={FadeInDown.duration(250).springify()}
            style={{
              backgroundColor: '#fff',
              borderRadius: 24,
              overflow: 'hidden',
              marginHorizontal: 32,
              minWidth: 280,
              maxWidth: 340,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.15,
              shadowRadius: 24,
              elevation: 12,
            }}
          >
            <LinearGradient
              colors={['#1E41EB', '#3b82f6']}
              style={{ paddingHorizontal: 20, paddingVertical: 14 }}
            >
              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>
                {t('ተጨማሪ ክፍሎች', 'More Sections')}
              </Text>
            </LinearGradient>

            {moreCategories.map((category, index) => (
              <TouchableOpacity
                key={category.id}
                onPress={() => {
                  setShowMore(false);
                  router.push(`/category/${category.slug}` as any);
                }}
                style={{
                  paddingHorizontal: 20,
                  paddingVertical: 14,
                  borderBottomWidth: index < moreCategories.length - 1 ? 1 : 0,
                  borderBottomColor: '#f3f4f6',
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#111827', fontWeight: '600', fontSize: 15, flex: 1 }}>
                  {getCategoryLabel(category)}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#d1d5db" />
              </TouchableOpacity>
            ))}
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}

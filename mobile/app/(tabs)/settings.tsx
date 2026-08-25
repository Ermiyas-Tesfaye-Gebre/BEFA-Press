import { View, Text, ScrollView, TouchableOpacity, Switch, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Header, useLanguage } from '../../components';
import { useAuth } from '../../lib/AuthContext';
import { useTheme } from '../../lib/ThemeContext';
import { useState } from 'react';
import { useRouter } from 'expo-router';

function SettingGroup({ title, titleAm, children, delay = 0 }: {
  title: string;
  titleAm?: string;
  children: React.ReactNode;
  delay?: number;
}) {
  const { language } = useLanguage();
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(400).springify()} style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 12, fontWeight: '700', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, paddingHorizontal: 4 }}>
        {language === 'am' && titleAm ? titleAm : title}
      </Text>
      <View style={{
        backgroundColor: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        ...Platform.select({
          web: { boxShadow: '0 2px 8px rgba(0,0,0,0.04)' } as any,
          default: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
        }),
      }}>
        {children}
      </View>
    </Animated.View>
  );
}

function SettingItem({
  icon,
  gradient,
  title,
  titleAm,
  subtitle,
  onPress,
  rightElement,
  showArrow = true,
  isLast = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  gradient: [string, string];
  title: string;
  titleAm?: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  showArrow?: boolean;
  isLast?: boolean;
}) {
  const { language } = useLanguage();
  return (
    <TouchableOpacity
      onPress={() => {
        if (onPress) {
          if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }
      }}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress && !!rightElement}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: '#f3f4f6',
      }}
    >
      <LinearGradient
        colors={gradient}
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 14,
        }}
      >
        <Ionicons name={icon} size={18} color="#fff" />
      </LinearGradient>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#111827', fontWeight: '600', fontSize: 15 }}>
          {language === 'am' && titleAm ? titleAm : title}
        </Text>
        {subtitle && (
          <Text style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>{subtitle}</Text>
        )}
      </View>
      {rightElement || (showArrow && onPress && (
        <Ionicons name="chevron-forward" size={18} color="#d1d5db" />
      ))}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const { themeMode, toggleTheme, isDark } = useTheme();
  const { language, t } = useLanguage();
  const [notifications, setNotifications] = useState(true);
  const [breakingAlerts, setBreakingAlerts] = useState(true);

  const getThemeLabel = () => {
    if (themeMode === 'dark') return language === 'am' ? 'ጨለማ' : 'Dark';
    if (themeMode === 'light') return language === 'am' ? 'ብሩህ' : 'Light';
    return language === 'am' ? 'ሲስተም' : 'System';
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <Header />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>

        {/* Profile Card */}
        <Animated.View entering={FadeInDown.duration(400)} style={{ marginBottom: 24 }}>
          <LinearGradient
            colors={['#1E41EB', '#3b82f6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 24,
              padding: 24,
              flexDirection: 'row',
              alignItems: 'center',
              ...Platform.select({
                web: { boxShadow: '0 8px 16px rgba(30,65,235,0.3)' } as any,
                default: { shadowColor: '#1E41EB', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 },
              }),
            }}
          >
            <View style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: 'rgba(255,255,255,0.2)',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 16,
            }}>
              {isLoggedIn ? (
                <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>
                  {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </Text>
              ) : (
                <Ionicons name="person-outline" size={28} color="#fff" />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>
                {isLoggedIn ? (user?.fullName || 'User') : (language === 'am' ? 'እንኳን ደህና መጡ' : 'Welcome')}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 }}>
                {isLoggedIn ? user?.email : (language === 'am' ? 'ለመግባት ይጫኑ' : 'Tap to sign in')}
              </Text>
            </View>
            {!isLoggedIn && (
              <TouchableOpacity
                onPress={() => router.push('/login')}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 12,
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 13 }}>
                  {language === 'am' ? 'ግባ' : 'Sign In'}
                </Text>
              </TouchableOpacity>
            )}
            {/* Decorative circles */}
            <View style={{
              position: 'absolute',
              top: -15,
              right: -15,
              width: 70,
              height: 70,
              borderRadius: 35,
              backgroundColor: 'rgba(255,255,255,0.06)',
            }} />
            <View style={{
              position: 'absolute',
              bottom: -10,
              left: 30,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'rgba(255,255,255,0.05)',
            }} />
          </LinearGradient>
        </Animated.View>

        {/* Reading Preferences */}
        <SettingGroup title="Reading" titleAm="ንባብ" delay={100}>
          <SettingItem
            icon="text"
            gradient={['#3b82f6', '#60a5fa']}
            title="Text Size"
            titleAm="የፅሁፍ መጠን"
            subtitle="Medium"
            onPress={() => {}}
          />
          <SettingItem
            icon={themeMode === 'dark' ? 'moon' : themeMode === 'light' ? 'sunny' : 'settings-outline'}
            gradient={['#6366f1', '#818cf8']}
            title="Theme"
            titleAm="ገጽታ"
            subtitle={getThemeLabel()}
            onPress={toggleTheme}
            showArrow={false}
            isLast
          />
        </SettingGroup>

        {/* Notifications */}
        <SettingGroup title="Notifications" titleAm="ማሳወቂያዎች" delay={200}>
          <SettingItem
            icon="notifications"
            gradient={['#e65100', '#f97316']}
            title="Push Notifications"
            titleAm="ማሳወቂያዎች"
            rightElement={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#e5e7eb', true: '#e65100' }}
                thumbColor="#fff"
              />
            }
            showArrow={false}
          />
          <SettingItem
            icon="flash"
            gradient={['#dc2626', '#f87171']}
            title="Breaking News"
            titleAm="ሰበር ዜና ማሳወቂያ"
            rightElement={
              <Switch
                value={breakingAlerts}
                onValueChange={setBreakingAlerts}
                trackColor={{ false: '#e5e7eb', true: '#dc2626' }}
                thumbColor="#fff"
              />
            }
            showArrow={false}
            isLast
          />
        </SettingGroup>

        {/* Account */}
        <SettingGroup title="Account" titleAm="መለያ" delay={300}>
          <SettingItem
            icon="bookmark"
            gradient={['#e65100', '#f97316']}
            title="Saved Articles"
            titleAm="የተቀመጡ ጽሁፎች"
            onPress={() => router.push('/bookmarks')}
          />
          <SettingItem
            icon="time"
            gradient={['#0d9488', '#2dd4bf']}
            title="Reading History"
            titleAm="የንባብ ታሪክ"
            onPress={() => {}}
            isLast
          />
        </SettingGroup>

        {/* About */}
        <SettingGroup title="About" titleAm="ስለ እኛ" delay={400}>
          <SettingItem
            icon="information-circle"
            gradient={['#1E41EB', '#3b82f6']}
            title="About BEFA Press"
            titleAm="ስለ BEFA Press"
            onPress={() => {}}
          />
          <SettingItem
            icon="document-text"
            gradient={['#6b7280', '#9ca3af']}
            title="Terms of Service"
            titleAm="የአገልግሎት ውሎች"
            onPress={() => {}}
          />
          <SettingItem
            icon="shield-checkmark"
            gradient={['#16a34a', '#4ade80']}
            title="Privacy Policy"
            titleAm="የግላዊነት ፖሊሲ"
            onPress={() => {}}
          />
          <SettingItem
            icon="mail"
            gradient={['#7c3aed', '#a78bfa']}
            title="Contact Us"
            titleAm="ያግኙን"
            onPress={() => {}}
            isLast
          />
        </SettingGroup>

        {/* Footer */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)}>
          <LinearGradient
            colors={['#0a1628', '#111827']}
            style={{
              borderRadius: 20,
              paddingVertical: 24,
              alignItems: 'center',
              marginTop: 4,
            }}
          >
            <Text style={{ fontSize: 22, fontWeight: '900', color: '#fff', letterSpacing: 1 }}>BEFA</Text>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff', marginTop: -2 }}>
              PRESS <Text style={{ color: '#e65100' }}>—</Text>
            </Text>
            <Text style={{ fontSize: 11, color: '#6b7280', marginTop: 8 }}>Version 1.0.0</Text>
            <Text style={{ fontSize: 11, color: '#4b5563', marginTop: 2 }}>Addis Ababa, Ethiopia</Text>
          </LinearGradient>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

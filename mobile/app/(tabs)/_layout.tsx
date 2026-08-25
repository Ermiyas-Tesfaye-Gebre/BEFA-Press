import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { useLanguage } from '../../components';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

function CustomTabBar({ state, descriptors, navigation }: any) {
  const { language } = useLanguage();

  const tabs = [
    {
      icon: 'home' as const,
      iconOutline: 'home-outline' as const,
      label: language === 'am' ? 'ዋና ገጽ' : 'Home',
      gradient: ['#1E41EB', '#3b82f6'] as [string, string],
    },
    {
      icon: 'grid' as const,
      iconOutline: 'grid-outline' as const,
      label: language === 'am' ? 'ክፍሎች' : 'Sections',
      gradient: ['#e65100', '#f97316'] as [string, string],
    },
    {
      icon: 'settings' as const,
      iconOutline: 'settings-outline' as const,
      label: language === 'am' ? 'ቅንብሮች' : 'Settings',
      gradient: ['#7c3aed', '#a78bfa'] as [string, string],
    },
  ];

  return (
    <View
      style={{
        position: 'absolute',
        bottom: Platform.OS === 'web' ? 12 : 24,
        left: 20,
        right: 20,
        borderRadius: 28,
        overflow: 'hidden',
        ...Platform.select({
          web: { boxShadow: '0 8px 24px rgba(0,0,0,0.15)' },
          default: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.15,
            shadowRadius: 24,
            elevation: 12,
          },
        }),
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingVertical: 8,
          paddingHorizontal: 8,
          backgroundColor: Platform.OS === 'web' ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.92)',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.3)',
          borderRadius: 28,
        }}
      >
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const tab = tabs[index];

          return (
            <TabButton
              key={route.key}
              isFocused={isFocused}
              tab={tab}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!isFocused && !event.defaultPrevented) {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                  navigation.navigate(route.name);
                }
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabButton({ isFocused, tab, onPress }: {
  isFocused: boolean;
  tab: { icon: keyof typeof Ionicons.glyphMap; iconOutline: keyof typeof Ionicons.glyphMap; label: string; gradient: [string, string] };
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 6,
        borderRadius: 20,
      }}
    >
      {isFocused ? (
        <LinearGradient
          colors={tab.gradient}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            ...Platform.select({
              web: { boxShadow: `0 4px 8px ${tab.gradient[0]}59` },
              default: {
                shadowColor: tab.gradient[0],
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.35,
                shadowRadius: 8,
                elevation: 6,
              },
            }),
          }}
        >
          <Ionicons name={tab.icon} size={22} color="#fff" />
        </LinearGradient>
      ) : (
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={tab.iconOutline} size={22} color="#9ca3af" />
        </View>
      )}
      <Text
        style={{
          fontSize: 10,
          fontWeight: isFocused ? '700' : '500',
          color: isFocused ? tab.gradient[0] : '#9ca3af',
          marginTop: 2,
        }}
      >
        {tab.label}
      </Text>
      {/* Active dot */}
      <View
        style={{
          width: 5,
          height: 5,
          borderRadius: 2.5,
          backgroundColor: isFocused ? tab.gradient[0] : 'transparent',
          marginTop: 4,
        }}
      />
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

import { View, Text, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components';
import { useState } from 'react';

export default function SettingsScreen() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [breakingAlerts, setBreakingAlerts] = useState(true);

  const SettingGroup = ({ title, titleAm, children }: { title: string; titleAm?: string; children: React.ReactNode }) => (
    <View className="mb-6">
      <View className="px-4 mb-2">
        <Text className="text-xs font-bold text-gray-400 uppercase tracking-wide">
          {titleAm || title}
        </Text>
        {titleAm && <Text className="text-xs text-gray-300">{title}</Text>}
      </View>
      <View className="bg-white border-y border-gray-100">
        {children}
      </View>
    </View>
  );

  const SettingItem = ({ 
    icon, 
    title, 
    titleAm,
    subtitle, 
    onPress,
    rightElement,
    showArrow = true
  }: { 
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    titleAm?: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
    showArrow?: boolean;
  }) => (
    <TouchableOpacity 
      onPress={onPress}
      className="flex-row items-center px-4 py-3.5 border-b border-gray-50"
      disabled={!onPress && !!rightElement}
    >
      <View className="w-9 h-9 bg-[#0d1b4c]/10 rounded-lg items-center justify-center mr-3">
        <Ionicons name={icon} size={18} color="#0d1b4c" />
      </View>
      <View className="flex-1">
        <Text className="text-gray-900 font-medium text-base">{titleAm || title}</Text>
        {subtitle && (
          <Text className="text-gray-500 text-sm mt-0.5">{subtitle}</Text>
        )}
      </View>
      {rightElement || (showArrow && onPress && (
        <Ionicons name="chevron-forward" size={18} color="#d1d5db" />
      ))}
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-gray-50">
      <Header />
      
      <ScrollView className="flex-1 pt-4">
        {/* Reading Preferences */}
        <SettingGroup title="Reading" titleAm="ንባብ">
          <SettingItem
            icon="text"
            title="Text Size"
            titleAm="የፅሁፍ መጠን"
            subtitle="Medium"
            onPress={() => {}}
          />
          <SettingItem
            icon="moon"
            title="Dark Mode"
            titleAm="ጨለማ ሁነታ"
            subtitle="Reduce eye strain"
            rightElement={
              <Switch 
                value={darkMode} 
                onValueChange={setDarkMode}
                trackColor={{ false: '#e5e7eb', true: '#e65100' }}
                thumbColor="#fff"
              />
            }
            showArrow={false}
          />
        </SettingGroup>

        {/* Notifications */}
        <SettingGroup title="Notifications" titleAm="ማሳወቂያዎች">
          <SettingItem
            icon="notifications"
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
            title="Breaking News"
            titleAm="ሰበር ዜና ማሳወቂያ"
            rightElement={
              <Switch 
                value={breakingAlerts} 
                onValueChange={setBreakingAlerts}
                trackColor={{ false: '#e5e7eb', true: '#e65100' }}
                thumbColor="#fff"
              />
            }
            showArrow={false}
          />
        </SettingGroup>

        {/* Account */}
        <SettingGroup title="Account" titleAm="መለያ">
          <SettingItem
            icon="person"
            title="Profile"
            titleAm="መገለጫ"
            onPress={() => {}}
          />
          <SettingItem
            icon="bookmark"
            title="Saved Articles"
            titleAm="የተቀመጡ ጽሁፎች"
            onPress={() => {}}
          />
          <SettingItem
            icon="time"
            title="Reading History"
            titleAm="የንባብ ታሪክ"
            onPress={() => {}}
          />
        </SettingGroup>

        {/* About */}
        <SettingGroup title="About" titleAm="ስለ እኛ">
          <SettingItem
            icon="information-circle"
            title="About BEFA Press"
            titleAm="ስለ BEFA Press"
            onPress={() => {}}
          />
          <SettingItem
            icon="document-text"
            title="Terms of Service"
            titleAm="የአገልግሎት ውሎች"
            onPress={() => {}}
          />
          <SettingItem
            icon="shield-checkmark"
            title="Privacy Policy"
            titleAm="የግላዊነት ፖሊሲ"
            onPress={() => {}}
          />
          <SettingItem
            icon="mail"
            title="Contact Us"
            titleAm="ያግኙን"
            onPress={() => {}}
          />
        </SettingGroup>

        {/* Footer */}
        <View className="items-center py-8 bg-[#0a1628] mt-4">
          <View className="items-center mb-2">
            <Text className="text-xl font-black text-white">BEFA</Text>
            <Text className="text-base font-bold text-white -mt-0.5">
              PRESS <Text className="text-[#e65100]">—</Text>
            </Text>
          </View>
          <Text className="text-gray-500 text-xs">Version 1.0.0</Text>
          <Text className="text-gray-600 text-xs mt-1">Addis Ababa, Ethiopia</Text>
        </View>
      </ScrollView>
    </View>
  );
}

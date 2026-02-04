import { View, Text, TouchableOpacity, Animated } from 'react-native';
import { useEffect, useRef } from 'react';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NewsArticle } from '../lib/types';
import { useLanguage } from './Header';

interface BreakingNewsBannerProps {
  article: NewsArticle;
}

export function BreakingNewsBanner({ article }: BreakingNewsBannerProps) {
  const scrollAnim = useRef(new Animated.Value(0)).current;
  const { t } = useLanguage();

  useEffect(() => {
    // Marquee animation for breaking news
    Animated.loop(
      Animated.timing(scrollAnim, {
        toValue: 1,
        duration: 15000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  return (
    <View className="bg-[#dc2626] flex-row items-center overflow-hidden">
      {/* Breaking Badge */}
      <View className="bg-white px-3 py-2 flex-row items-center">
        <Ionicons name="flash" size={14} color="#dc2626" />
        <Text className="text-[#dc2626] text-xs font-black uppercase ml-1">
          {t('ሰበር', 'BREAKING')}
        </Text>
      </View>
      
      {/* Scrolling Headline */}
      <Link href={`/news/${article.slug}`} asChild>
        <TouchableOpacity className="flex-1 px-3 py-2">
          <Text className="text-white text-sm font-medium" numberOfLines={1}>
            {article.title}
          </Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

interface SectionHeaderProps {
  title: string;
  titleAm?: string;
  showMore?: boolean;
  onMorePress?: () => void;
  color?: 'orange' | 'navy' | 'gray';
}

export function SectionHeader({ 
  title,
  titleAm, 
  showMore = true, 
  onMorePress,
  color = 'orange'
}: SectionHeaderProps) {
  const { language, t } = useLanguage();
  
  const borderColors = {
    orange: 'border-[#e65100]',
    navy: 'border-[#0d1b4c]',
    gray: 'border-gray-800',
  };

  // Use language context to determine which title to show
  const displayTitle = language === 'am' ? (titleAm || title) : title;
  const subtitleText = language === 'am' ? title : (titleAm || null);

  return (
    <View className="flex-row items-center justify-between py-3 mb-3">
      <View className={`border-l-4 ${borderColors[color]} pl-3`}>
        <Text className="text-lg font-bold text-gray-900">
          {displayTitle}
        </Text>
        {subtitleText && subtitleText !== displayTitle && (
          <Text className="text-xs text-gray-500">{subtitleText}</Text>
        )}
      </View>
      {showMore && onMorePress && (
        <TouchableOpacity onPress={onMorePress} className="flex-row items-center">
          <Text className="text-[#e65100] text-sm font-medium mr-1">
            {t('ሁሉም →', 'See All →')}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

interface DateStampProps {
  date?: Date;
}

export function DateStamp({ date = new Date() }: DateStampProps) {
  const { language } = useLanguage();
  
  const formattedDate = language === 'am' 
    ? date.toLocaleDateString('am-ET', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  return (
    <View className="py-2 px-4 border-b border-gray-100 bg-gray-50">
      <Text className="text-gray-500 text-xs text-center">{formattedDate}</Text>
    </View>
  );
}

// Newsletter Banner matching web footer style
export function NewsletterBanner() {
  const { t } = useLanguage();
  
  return (
    <View className="bg-[#0d1b4c] px-5 py-6">
      <Text className="text-white text-lg font-bold mb-2">
        {t('ለጋዜጣችን ይመዝገቡ', 'Subscribe to Newsletter')}
      </Text>
      <Text className="text-gray-400 text-sm mb-4">
        {t('አዳዲስ ዜናዎችን በቀጥታ በኢሜይልዎ ያግኙ።', 'Get the latest news delivered to your inbox.')}
      </Text>
      <TouchableOpacity className="bg-[#1976d2] py-3 rounded items-center">
        <Text className="text-white font-bold">
          {t('ተመዝገብ →', 'Subscribe →')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryPreferencesService, Category } from '../lib/CategoryPreferences';
import { useTheme } from '../lib/ThemeContext';
import { colors } from '../lib/design';

interface FollowButtonProps {
  category: Category;
  onFollowChange?: (isFollowing: boolean) => void;
  size?: 'small' | 'medium' | 'large';
  style?: object;
}

export function FollowButton({ 
  category, 
  onFollowChange,
  size = 'medium',
  style 
}: FollowButtonProps) {
  const { isDark } = useTheme();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Check initial follow status
  useEffect(() => {
    const checkStatus = async () => {
      const following = await CategoryPreferencesService.isFollowing(category.id);
      setIsFollowing(following);
      setLoading(false);
    };
    checkStatus();
  }, [category.id]);

  const handlePress = async () => {
    // Animate button
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    const newStatus = await CategoryPreferencesService.toggleFollow(category);
    setIsFollowing(newStatus);
    onFollowChange?.(newStatus);
  };

  const sizeStyles = {
    small: { paddingHorizontal: 12, paddingVertical: 6 },
    medium: { paddingHorizontal: 16, paddingVertical: 8 },
    large: { paddingHorizontal: 20, paddingVertical: 10 },
  };

  const textSizes = {
    small: 12,
    medium: 14,
    large: 16,
  };

  if (loading) {
    return (
      <View style={[
        styles.button,
        sizeStyles[size],
        styles.loading,
        style,
      ]}>
        <Text style={[styles.text, { fontSize: textSizes[size], color: colors.gray[400] }]}>
          ...
        </Text>
      </View>
    );
  }

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Animated.View
        style={[
          styles.button,
          sizeStyles[size],
          isFollowing 
            ? { backgroundColor: isDark ? colors.dark.card : colors.gray[100], borderColor: colors.gray[300] }
            : { backgroundColor: colors.primary[500], borderColor: colors.primary[500] },
          { transform: [{ scale: scaleAnim }] },
          style,
        ]}
      >
        <Ionicons 
          name={isFollowing ? 'checkmark' : 'add'} 
          size={size === 'small' ? 14 : 18} 
          color={isFollowing ? (isDark ? colors.dark.text : colors.gray[700]) : '#fff'} 
        />
        <Text style={[
          styles.text,
          { 
            fontSize: textSizes[size],
            color: isFollowing 
              ? (isDark ? colors.dark.text : colors.gray[700])
              : '#fff',
          },
        ]}>
          {isFollowing ? 'Following' : 'Follow'}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  text: {
    fontWeight: '600',
  },
  loading: {
    borderColor: 'transparent',
    backgroundColor: 'transparent',
  },
});

export default FollowButton;

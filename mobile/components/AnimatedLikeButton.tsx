import React, { useRef, ReactNode } from 'react';
import { 
  TouchableOpacity, 
  Animated, 
  StyleSheet, 
  View,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../lib/design';
import { useTheme } from '../lib/ThemeContext';

interface AnimatedLikeButtonProps {
  isLiked: boolean;
  count: number;
  onPress: () => void;
  disabled?: boolean;
  size?: number;
}

export function AnimatedLikeButton({
  isLiked,
  count,
  onPress,
  disabled = false,
  size = 24,
}: AnimatedLikeButtonProps) {
  const { isDark } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const burstAnim = useRef(new Animated.Value(0)).current;

  const handlePress = () => {
    if (disabled) return;

    // Scale bounce animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Burst animation for like
    if (!isLiked) {
      Animated.sequence([
        Animated.timing(burstAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(burstAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }

    onPress();
  };

  const burstScale = burstAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1.5, 2],
  });

  const burstOpacity = burstAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.5, 0],
  });

  return (
    <TouchableOpacity 
      onPress={handlePress} 
      disabled={disabled}
      style={styles.container}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        {/* Burst effect */}
        <Animated.View
          style={[
            styles.burst,
            {
              transform: [{ scale: burstScale }],
              opacity: burstOpacity,
            },
          ]}
        >
          <View style={[styles.burstCircle, { backgroundColor: colors.error }]} />
        </Animated.View>
        
        {/* Heart icon */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={size}
            color={isLiked ? colors.error : (isDark ? colors.dark.text : colors.gray[600])}
          />
        </Animated.View>
      </View>
      
      {count > 0 && (
        <Text style={[
          styles.count,
          { color: isDark ? colors.dark.muted : colors.gray[600] }
        ]}>
          {count}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  burst: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  burstCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    opacity: 0.3,
  },
  count: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default AnimatedLikeButton;

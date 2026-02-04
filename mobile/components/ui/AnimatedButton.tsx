import React, { useRef, ReactNode } from 'react';
import { 
  TouchableOpacity, 
  Animated, 
  StyleSheet, 
  ViewStyle, 
  TextStyle,
  Platform,
  View,
  Text,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, shadows, radius, animation, gradients } from '../../lib/design';

interface AnimatedButtonProps {
  children?: ReactNode;
  title?: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  haptic?: boolean;
  icon?: ReactNode;
}

export function AnimatedButton({
  children,
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  textStyle,
  haptic = true,
  icon,
}: AnimatedButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      ...animation.spring.stiff,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      ...animation.spring.bouncy,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = async () => {
    if (disabled || loading) return;
    
    if (haptic && Platform.OS !== 'web') {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (e) {
        // Haptics not available
      }
    }
    
    onPress();
  };

  const sizeStyles = {
    sm: { paddingVertical: 8, paddingHorizontal: 16 },
    md: { paddingVertical: 12, paddingHorizontal: 24 },
    lg: { paddingVertical: 16, paddingHorizontal: 32 },
  };

  const textSizes = {
    sm: 14,
    md: 16,
    lg: 18,
  };

  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: colors.primary[500],
          ...shadows.md,
        };
      case 'secondary':
        return {
          backgroundColor: colors.gray[100],
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderColor: colors.primary[500],
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
        };
      case 'gradient':
        return {};
      default:
        return {};
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'primary':
      case 'gradient':
        return '#fff';
      case 'secondary':
        return colors.gray[700];
      case 'outline':
      case 'ghost':
        return colors.primary[500];
      default:
        return '#fff';
    }
  };

  const content = (
    <View style={styles.content}>
      {icon && <View style={styles.icon}>{icon}</View>}
      {title && (
        <Text
          style={[
            styles.text,
            { fontSize: textSizes[size], color: getTextColor() },
            disabled && styles.disabledText,
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
      {children}
    </View>
  );

  const buttonContent = variant === 'gradient' ? (
    <LinearGradient
      colors={gradients.primary as any}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[
        styles.button,
        sizeStyles[size],
        shadows.md,
        disabled && styles.disabled,
        style,
      ]}
    >
      {content}
    </LinearGradient>
  ) : (
    <View
      style={[
        styles.button,
        sizeStyles[size],
        getVariantStyles(),
        disabled && styles.disabled,
        style,
      ]}
    >
      {content}
    </View>
  );

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled || loading}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        {buttonContent}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
  disabledText: {
    opacity: 0.7,
  },
});

export default AnimatedButton;

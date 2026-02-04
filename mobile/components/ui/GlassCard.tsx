import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { shadows, radius, gradients } from '../../lib/design';
import { useTheme } from '../../lib/ThemeContext';

interface GlassCardProps {
  children: ReactNode;
  style?: ViewStyle;
  intensity?: number;
  variant?: 'light' | 'dark' | 'gradient';
  padding?: number;
  borderRadius?: number;
}

export function GlassCard({
  children,
  style,
  intensity = 50,
  variant = 'light',
  padding = 16,
  borderRadius = radius.xl,
}: GlassCardProps) {
  const { isDark } = useTheme();
  const tint = variant === 'dark' || isDark ? 'dark' : 'light';

  // Fallback for web (BlurView doesn't work well on web)
  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.webGlass,
          {
            padding,
            borderRadius,
            backgroundColor: isDark ? 'rgba(26, 39, 68, 0.9)' : 'rgba(255, 255, 255, 0.9)',
          },
          shadows.lg,
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  if (variant === 'gradient') {
    return (
      <LinearGradient
        colors={isDark ? gradients.darkGlass as any : gradients.glass as any}
        style={[
          styles.gradient,
          { padding, borderRadius },
          shadows.lg,
          style,
        ]}
      >
        {children}
      </LinearGradient>
    );
  }

  return (
    <BlurView
      intensity={intensity}
      tint={tint}
      style={[
        styles.blur,
        { padding, borderRadius, overflow: 'hidden' },
        shadows.md,
        style,
      ]}
    >
      <View style={styles.overlay} />
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  blur: {
    overflow: 'hidden',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  gradient: {
    overflow: 'hidden',
  },
  webGlass: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});

export default GlassCard;

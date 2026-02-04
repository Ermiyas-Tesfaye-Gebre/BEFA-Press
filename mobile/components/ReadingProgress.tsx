import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors } from '../lib/design';
import { useTheme } from '../lib/ThemeContext';

interface ReadingProgressProps {
  progress: number; // 0 to 1
  height?: number;
}

export function ReadingProgress({ progress, height = 3 }: ReadingProgressProps) {
  const { isDark } = useTheme();
  
  // Clamp progress between 0 and 1
  const clampedProgress = Math.min(1, Math.max(0, progress));
  
  return (
    <View style={[
      styles.container, 
      { height },
      { backgroundColor: isDark ? colors.dark.border : colors.gray[200] }
    ]}>
      <Animated.View
        style={[
          styles.progress,
          {
            width: `${clampedProgress * 100}%`,
            backgroundColor: colors.accent[500],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
  },
});

export default ReadingProgress;

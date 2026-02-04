import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFontSize } from '../lib/FontSizeContext';
import { useTheme } from '../lib/ThemeContext';
import { colors } from '../lib/design';

export const FontSizeControls = () => {
  const { fontSize, increaseFontSize, decreaseFontSize, resetFontSize } = useFontSize();
  const { isDark } = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        onPress={decreaseFontSize}
        disabled={fontSize <= 0.8}
        style={[
          styles.button, 
          { 
            backgroundColor: isDark ? colors.dark.surface : colors.gray[100],
            opacity: fontSize <= 0.8 ? 0.5 : 1
          }
        ]}
      >
        <Text style={[
          styles.textSmall, 
          { color: isDark ? colors.dark.text : colors.gray[900] }
        ]}>A</Text>
      </TouchableOpacity>

      <View style={styles.indicatorContainer}>
        <Text style={[
          styles.indicator,
          { color: isDark ? colors.dark.text : colors.gray[600] }
        ]}>
          {Math.round(fontSize * 100)}%
        </Text>
      </View>

      <TouchableOpacity 
        onPress={increaseFontSize}
        disabled={fontSize >= 1.4}
        style={[
          styles.button, 
          { 
            backgroundColor: isDark ? colors.dark.surface : colors.gray[100],
            opacity: fontSize >= 1.4 ? 0.5 : 1
          }
        ]}
      >
        <Text style={[
          styles.textLarge, 
          { color: isDark ? colors.dark.text : colors.gray[900] }
        ]}>A</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorContainer: {
    width: 60,
    alignItems: 'center',
  },
  indicator: {
    fontSize: 14,
    fontWeight: '600',
  },
  textSmall: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  textLarge: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'nativewind';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: 'light' | 'dark';
  themeMode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  colors: typeof lightColors;
}

const THEME_STORAGE_KEY = '@befa_theme_mode';

// Light theme colors
const lightColors = {
  background: '#ffffff',
  surface: '#f9fafb',
  text: '#1a1a1a',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',
  border: '#e5e7eb',
  primary: '#1E41EB',
  accent: '#e65100',
  error: '#ef4444',
  success: '#10b981',
  cardBg: '#ffffff',
  headerBg: '#ffffff',
  navBg: '#1E41EB',
  inputBg: '#f3f4f6',
};

// Dark theme colors
const darkColors: typeof lightColors = {
  background: '#0f0f0f',
  surface: '#1a1a1a',
  text: '#f9fafb',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  border: '#374151',
  primary: '#4F6EFF',
  accent: '#ff7a29',
  error: '#f87171',
  success: '#34d399',
  cardBg: '#1f1f1f',
  headerBg: '#0f0f0f',
  navBg: '#1a1a1a',
  inputBg: '#262626',
};

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  themeMode: 'system',
  isDark: false,
  setThemeMode: () => {},
  toggleTheme: () => {},
  colors: lightColors,
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved theme preference
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (saved && (saved === 'light' || saved === 'dark' || saved === 'system')) {
          setThemeModeState(saved as ThemeMode);
          setColorScheme(saved === 'system' ? 'system' : saved as 'light' | 'dark');
        } else {
          setColorScheme('system');
        }
      } catch (e) {
        console.error('Failed to load theme:', e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadTheme();
  }, []);

  // Save theme preference
  const setThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    setColorScheme(mode === 'system' ? 'system' : mode);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (e) {
      console.error('Failed to save theme:', e);
    }
  };

  // Toggle through modes: light -> dark -> system
  const toggleTheme = () => {
    const modes: ThemeMode[] = ['light', 'dark', 'system'];
    const currentIndex = modes.indexOf(themeMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setThemeMode(nextMode);
  };

  const theme = colorScheme || 'light';
  const isDark = theme === 'dark';
  const colors = isDark ? darkColors : lightColors;

  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{
      theme,
      themeMode,
      isDark,
      setThemeMode,
      toggleTheme,
      colors,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export { lightColors, darkColors };
export default ThemeContext;


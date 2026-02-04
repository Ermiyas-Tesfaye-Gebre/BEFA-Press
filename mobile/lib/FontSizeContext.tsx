import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FONT_SIZE_KEY = '@befa_font_size';

export type FontSizeLevel = 'small' | 'medium' | 'large' | 'xlarge';

interface FontSizeConfig {
  body: number;
  heading: number;
  lineHeight: number;
}

const fontSizeConfigs: Record<FontSizeLevel, FontSizeConfig> = {
  small: { body: 14, heading: 20, lineHeight: 1.5 },
  medium: { body: 16, heading: 24, lineHeight: 1.6 },
  large: { body: 18, heading: 28, lineHeight: 1.7 },
  xlarge: { body: 22, heading: 32, lineHeight: 1.8 },
};

interface FontSizeContextType {
  fontSize: FontSizeLevel;
  setFontSize: (size: FontSizeLevel) => void;
  config: FontSizeConfig;
  increaseSize: () => void;
  decreaseSize: () => void;
  canIncrease: boolean;
  canDecrease: boolean;
}

const FontSizeContext = createContext<FontSizeContextType>({
  fontSize: 'medium',
  setFontSize: () => {},
  config: fontSizeConfigs.medium,
  increaseSize: () => {},
  decreaseSize: () => {},
  canIncrease: true,
  canDecrease: true,
});

export const useFontSize = () => useContext(FontSizeContext);

const sizeLevels: FontSizeLevel[] = ['small', 'medium', 'large', 'xlarge'];

export function FontSizeProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSizeLevel>('medium');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved preference
  useEffect(() => {
    const loadFontSize = async () => {
      try {
        const saved = await AsyncStorage.getItem(FONT_SIZE_KEY);
        if (saved && sizeLevels.includes(saved as FontSizeLevel)) {
          setFontSizeState(saved as FontSizeLevel);
        }
      } catch (e) {
        console.error('Failed to load font size:', e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadFontSize();
  }, []);

  const setFontSize = useCallback(async (size: FontSizeLevel) => {
    setFontSizeState(size);
    try {
      await AsyncStorage.setItem(FONT_SIZE_KEY, size);
    } catch (e) {
      console.error('Failed to save font size:', e);
    }
  }, []);

  const currentIndex = sizeLevels.indexOf(fontSize);
  const canIncrease = currentIndex < sizeLevels.length - 1;
  const canDecrease = currentIndex > 0;

  const increaseSize = useCallback(() => {
    if (canIncrease) {
      setFontSize(sizeLevels[currentIndex + 1]);
    }
  }, [canIncrease, currentIndex, setFontSize]);

  const decreaseSize = useCallback(() => {
    if (canDecrease) {
      setFontSize(sizeLevels[currentIndex - 1]);
    }
  }, [canDecrease, currentIndex, setFontSize]);

  if (!isLoaded) {
    return null;
  }

  return (
    <FontSizeContext.Provider value={{
      fontSize,
      setFontSize,
      config: fontSizeConfigs[fontSize],
      increaseSize,
      decreaseSize,
      canIncrease,
      canDecrease,
    }}>
      {children}
    </FontSizeContext.Provider>
  );
}

export default FontSizeContext;

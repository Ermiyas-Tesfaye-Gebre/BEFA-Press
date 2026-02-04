import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AccessibilityInfo, Platform } from 'react-native';

const ACCESSIBILITY_KEY = '@befa_accessibility';

interface AccessibilitySettings {
  highContrast: boolean;
  largerTouchTargets: boolean;
  reducedMotion: boolean;
}

const defaultSettings: AccessibilitySettings = {
  highContrast: false,
  largerTouchTargets: false,
  reducedMotion: false,
};

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSetting: (key: keyof AccessibilitySettings, value: boolean) => void;
  isScreenReaderEnabled: boolean;
  isReduceMotionEnabled: boolean;
  touchTargetSize: number; // Minimum touch target in pixels
}

const AccessibilityContext = createContext<AccessibilityContextType>({
  settings: defaultSettings,
  updateSetting: () => {},
  isScreenReaderEnabled: false,
  isReduceMotionEnabled: false,
  touchTargetSize: 44,
});

export const useAccessibility = () => useContext(AccessibilityContext);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(defaultSettings);
  const [isScreenReaderEnabled, setIsScreenReaderEnabled] = useState(false);
  const [isReduceMotionEnabled, setIsReduceMotionEnabled] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved settings and check system accessibility
  useEffect(() => {
    const init = async () => {
      // Load saved settings
      try {
        const saved = await AsyncStorage.getItem(ACCESSIBILITY_KEY);
        if (saved) {
          setSettings(JSON.parse(saved));
        }
      } catch (e) {
        console.error('Failed to load accessibility settings:', e);
      }

      // Check system accessibility settings
      if (Platform.OS !== 'web') {
        const screenReader = await AccessibilityInfo.isScreenReaderEnabled();
        setIsScreenReaderEnabled(screenReader);

        const reduceMotion = await AccessibilityInfo.isReduceMotionEnabled();
        setIsReduceMotionEnabled(reduceMotion);

        // Listen for changes
        const screenReaderListener = AccessibilityInfo.addEventListener(
          'screenReaderChanged',
          setIsScreenReaderEnabled
        );
        const reduceMotionListener = AccessibilityInfo.addEventListener(
          'reduceMotionChanged',
          setIsReduceMotionEnabled
        );

        setIsLoaded(true);

        return () => {
          screenReaderListener?.remove();
          reduceMotionListener?.remove();
        };
      } else {
        // Web fallback - check prefers-reduced-motion
        if (typeof window !== 'undefined') {
          const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
          setIsReduceMotionEnabled(mq.matches);
        }
        setIsLoaded(true);
      }
    };

    init();
  }, []);

  const updateSetting = useCallback(async (key: keyof AccessibilitySettings, value: boolean) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    try {
      await AsyncStorage.setItem(ACCESSIBILITY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save accessibility setting:', e);
    }
  }, [settings]);

  // Calculate touch target size based on settings
  const touchTargetSize = settings.largerTouchTargets ? 56 : 44;

  if (!isLoaded) {
    return null;
  }

  return (
    <AccessibilityContext.Provider value={{
      settings,
      updateSetting,
      isScreenReaderEnabled,
      isReduceMotionEnabled: isReduceMotionEnabled || settings.reducedMotion,
      touchTargetSize,
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

// Helper hook for accessible animations
export function useAccessibleAnimation() {
  const { isReduceMotionEnabled } = useAccessibility();
  
  return {
    shouldAnimate: !isReduceMotionEnabled,
    duration: isReduceMotionEnabled ? 0 : undefined,
    useNativeDriver: !isReduceMotionEnabled,
  };
}

export default AccessibilityContext;

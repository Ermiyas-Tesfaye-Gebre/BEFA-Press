import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations, Language, TranslationStrings } from './translations';

const LANGUAGE_STORAGE_KEY = '@befa_language';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof TranslationStrings) => string;
  isAmharic: boolean;
  isEnglish: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'am',
  setLanguage: () => {},
  t: (key) => key,
  isAmharic: true,
  isEnglish: false,
});

export const useLanguage = () => useContext(LanguageContext);

// Shorthand hook for translation function
export const useTranslation = () => {
  const { t, language } = useLanguage();
  return { t, language };
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('am'); // Default to Amharic
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved language preference
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const saved = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (saved === 'en' || saved === 'am') {
          setLanguageState(saved);
        }
      } catch (e) {
        console.error('Failed to load language:', e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadLanguage();
  }, []);

  // Save language preference
  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    try {
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch (e) {
      console.error('Failed to save language:', e);
    }
  }, []);

  // Translation function
  const t = useCallback((key: keyof TranslationStrings): string => {
    return translations[language][key] || key;
  }, [language]);

  // Prevent flash of wrong language
  if (!isLoaded) {
    return null;
  }

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      t,
      isAmharic: language === 'am',
      isEnglish: language === 'en',
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export default LanguageContext;

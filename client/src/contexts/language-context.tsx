import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';

type Language = {
  id: number;
  name: string;
  code: string;
  direction: string;
  isActive: boolean;
  isDefault: boolean;
};

type Translation = {
  key: string;
  value: string;
  namespace: string;
};

type LanguageContextType = {
  currentLanguage: Language | null;
  languages: Language[];
  isLoading: boolean;
  setLanguage: (code: string) => void;
  t: (key: string, namespace?: string) => string;
  direction: 'ltr' | 'rtl';
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

type LanguageProviderProps = {
  children: ReactNode;
};

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<Language | null>(null);
  const [translations, setTranslations] = useState<Record<string, string>>({}); // Flattened translations

  // Fetch available languages
  const { data: languages = [], isLoading: isLoadingLanguages } = useQuery<Language[]>({
    queryKey: ['/api/languages'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch default language if no language is selected
  const { data: defaultLanguage, isLoading: isLoadingDefaultLanguage } = useQuery<Language>({
    queryKey: ['/api/languages/default'],
    staleTime: 5 * 60 * 1000,
    enabled: !currentLanguage && languages.length === 0,
  });

  // Fetch translations for the current language
  const { data: translationsData = [], isLoading: isLoadingTranslations } = useQuery<Translation[]>({
    queryKey: ['/api/languages/' + (currentLanguage?.id || '') + '/translations'],
    staleTime: 5 * 60 * 1000,
    enabled: !!currentLanguage?.id,
  });

  // Initialize with default language or saved preference
  useEffect(() => {
    const savedLanguageCode = localStorage.getItem('selectedLanguage');
    
    if (savedLanguageCode && languages.length > 0) {
      const savedLanguage = languages.find(lang => lang.code === savedLanguageCode && lang.isActive);
      if (savedLanguage) {
        setCurrentLanguage(savedLanguage);
        return;
      }
    }
    
    // If no saved preference or it's invalid, use default language
    if (defaultLanguage) {
      setCurrentLanguage(defaultLanguage);
    } else if (languages.length > 0) {
      // Use the first active language, preferably the default one
      const defaultLang = languages.find(lang => lang.isDefault && lang.isActive);
      const activeLang = languages.find(lang => lang.isActive);
      setCurrentLanguage(defaultLang || activeLang || languages[0]);
    }
  }, [languages, defaultLanguage]);

  // Process translations when they change
  useEffect(() => {
    if (translationsData.length > 0) {
      // Flatten translations into a simple key-value object
      const flattenedTranslations: Record<string, string> = {};
      translationsData.forEach(translation => {
        const fullKey = `${translation.namespace}.${translation.key}`;
        flattenedTranslations[fullKey] = translation.value;
      });
      setTranslations(flattenedTranslations);
    }
  }, [translationsData]);

  // Function to change the current language
  const setLanguage = (code: string) => {
    const language = languages.find(lang => lang.code === code && lang.isActive);
    if (language) {
      setCurrentLanguage(language);
      localStorage.setItem('selectedLanguage', code);
    }
  };

  // Translation function
  const t = (key: string, namespace = 'common') => {
    const fullKey = key.includes('.') ? key : `${namespace}.${key}`;
    return translations[fullKey] || key;
  };

  const isLoading = isLoadingLanguages || isLoadingDefaultLanguage || isLoadingTranslations;
  const direction = currentLanguage?.direction === 'rtl' ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        languages: languages.filter(lang => lang.isActive),
        isLoading,
        setLanguage,
        t,
        direction,
      }}
    >
      <div dir={direction}>{children}</div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'app_language';

const LanguageContext = createContext({
  language: 'ar',
  setLanguage: () => {},
  isAr: true,
  t: (ar, en) => ar,
});

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(
    () => localStorage.getItem(STORAGE_KEY) || 'ar'
  );

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  }, []);

  const isAr = language === 'ar';

  const t = useCallback(
    (ar, en) => (isAr ? ar : en),
    [isAr]
  );

  useEffect(() => {
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language, isAr]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, isAr, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export default LanguageContext;

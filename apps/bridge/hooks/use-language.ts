import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const useLanguage = () => {
  const { i18n } = useTranslation();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language);
    
    // 设置到存储
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('i18nextLng', language);
        document.cookie = `i18nextLng=${language};path=/;max-age=31536000`;
      } catch (error) {
        // 忽略错误
      }
    }
  };

  const getCurrentLanguage = () => {
    if (!isClient) {
      // 服务器端返回默认语言
      return 'en';
    }
    return i18n.language;
  };

  return {
    currentLanguage: getCurrentLanguage(),
    changeLanguage,
    isClient,
    isReady: i18n.isInitialized,
  };
};

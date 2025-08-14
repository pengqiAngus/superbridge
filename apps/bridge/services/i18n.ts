import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import ar from "../public/locales/ar/translation.json";
import de from "../public/locales/de/translation.json";
import en from "../public/locales/en/translation.json";
import es from "../public/locales/es/translation.json";
import fr from "../public/locales/fr/translation.json";
import hi from "../public/locales/hi/translation.json";
import id from "../public/locales/id/translation.json";
import ja from "../public/locales/ja/translation.json";
import kr from "../public/locales/kr/translation.json";
import pl from "../public/locales/pl/translation.json";
import pt from "../public/locales/pt/translation.json";
import th from "../public/locales/th/translation.json";
import tr from "../public/locales/tr/translation.json";
import vi from "../public/locales/vi/translation.json";
import zhCN from "../public/locales/zh-CN/translation.json";
import zhTW from "../public/locales/zh-TW/translation.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: "en", // 默认使用英文，避免水合错误
    fallbackLng: "en",
    debug: false,

    // 配置语言检测器
    detection: {
      // 只使用 cookie 检测，避免水合错误
      lookupCookie: "i18nextLng",
      lookupLocalStorage: false,
      lookupSessionStorage: false,
      lookupFromPathIndex: 0,
      lookupFromSubdomainIndex: 0,
      lookupQuerystring: false,

      // 禁用缓存
      caches: [],

      // 只使用 cookie 检测
      order: ["cookie"],
    },

    resources: {
      ar: { translation: ar },
      de: { translation: de },
      en: { translation: en },
      es: { translation: es },
      fr: { translation: fr },
      hi: { translation: hi },
      id: { translation: id },
      ja: { translation: ja },
      kr: { translation: kr },
      pl: { translation: pl },
      pt: { translation: pt },
      th: { translation: th },
      tr: { translation: tr },
      vi: { translation: vi },
      "zh-CN": { translation: zhCN },
      "zh-TW": { translation: zhTW },
    },

    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
  });

// 客户端初始化后检测语言
if (typeof window !== "undefined") {
  // 从 cookie 检测语言
  const cookies = document.cookie.split(";");
  const langCookie = cookies.find((cookie) =>
    cookie.trim().startsWith("i18nextLng=")
  );
  if (langCookie) {
    const lang = langCookie.split("=")[1];
    if (lang !== i18n.language) {
      i18n.changeLanguage(lang);
    }
  } else {
    // 从浏览器语言检测
    const browserLang = navigator.language;
    if (browserLang.startsWith("zh")) {
      const lang = browserLang.includes("TW") ? "zh-TW" : "zh-CN";
      i18n.changeLanguage(lang);
      // 设置 cookie
      document.cookie = `i18nextLng=${lang};path=/;max-age=31536000`;
    }
  }
}

// 监听语言变化，更新 cookie
i18n.on("languageChanged", (lng) => {
  if (typeof window !== "undefined") {
    document.cookie = `i18nextLng=${lng};path=/;max-age=31536000`;
  }
});

export default i18n;

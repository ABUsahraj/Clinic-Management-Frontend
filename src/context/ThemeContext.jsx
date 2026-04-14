import { createContext, useContext, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [isDark, setIsDark] = useState(() => localStorage.getItem("theme") === "dark");
  const [lang, setLang]     = useState(() => localStorage.getItem("lang") || "ar");

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  useEffect(() => {
    document.documentElement.dir  = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    i18n.changeLanguage(lang);
    localStorage.setItem("lang", lang);
  }, [lang, i18n]);

  const toggleTheme = () => setIsDark(p => !p);
  const toggleLang  = () => setLang(p => p === "ar" ? "en" : "ar");

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, lang, toggleLang }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be inside ThemeProvider");
  return ctx;
};

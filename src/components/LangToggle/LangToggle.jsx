import { useTheme } from "../../context/ThemeContext";
import styles from "./LangToggle.module.css";

const LangToggle = () => {
  const { lang, toggleLang } = useTheme();
  return (
    <button className={styles.btn} onClick={toggleLang} aria-label="Toggle language">
      <span className={`${styles.opt} ${lang === "ar" ? styles.active : ""}`}>ع</span>
      <span className={styles.divider}>|</span>
      <span className={`${styles.opt} ${lang === "en" ? styles.active : ""}`}>EN</span>
    </button>
  );
};

export default LangToggle;

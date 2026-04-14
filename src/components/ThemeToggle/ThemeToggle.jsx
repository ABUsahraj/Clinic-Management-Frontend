import { useTheme } from "../../context/ThemeContext";
import styles from "./ThemeToggle.module.css";

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      className={`${styles.toggle} ${isDark ? styles.dark : ""}`}
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span className={styles.track}>
        <span className={styles.thumb}>
          {isDark ? "🌙" : "☀️"}
        </span>
      </span>
    </button>
  );
};

export default ThemeToggle;

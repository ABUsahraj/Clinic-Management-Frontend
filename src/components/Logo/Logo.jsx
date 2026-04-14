import styles from "./Logo.module.css";

const Logo = ({ size = "md", light = false }) => {
  return (
    <div className={`${styles.logo} ${styles[size]} ${light ? styles.light : ""}`}>
      <div className={styles.iconWrap}>
        <svg viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="17" y="6" width="18" height="40" rx="5"
            fill={light ? "rgba(255,255,255,0.95)" : "url(#crossGrad)"} />
          <rect x="6" y="17" width="40" height="18" rx="5"
            fill={light ? "rgba(255,255,255,0.95)" : "url(#crossGrad)"} />
          <circle cx="13" cy="39" r="5"
            fill="none"
            stroke={light ? "rgba(255,255,255,0.85)" : "#1a56db"}
            strokeWidth="2.5" />
          <path d="M13 34 C13 26 22 22 26 22"
            fill="none"
            stroke={light ? "rgba(255,255,255,0.85)" : "#1a56db"}
            strokeWidth="2.5"
            strokeLinecap="round" />
          <path d="M28 26 L31 21 L34 31 L37 24 L40 26 L44 26"
            fill="none"
            stroke={light ? "rgba(255,255,255,0.75)" : "#1e40af"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round" />
          <defs>
            <linearGradient id="crossGrad" x1="6" y1="6" x2="46" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1a56db" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className={styles.text}>
        <span className={styles.name}>Shifa</span>
        <span className={styles.arabic}>شِفاء</span>
      </div>
    </div>
  );
};

export default Logo;

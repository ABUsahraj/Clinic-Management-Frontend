import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Logo from "../Logo/Logo";
import styles from "./Footer.module.css";

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Logo size="sm" light />
            <p className={styles.desc}>{t("footerDesc")}</p>
            <div className={styles.socials}>
              {["twitter","instagram","linkedin"].map(s => (
                <a key={s} href="#" className={styles.social} aria-label={s}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="12" r="10" opacity=".15"/>
                    <text x="12" y="16" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">{s[0].toUpperCase()}</text>
                  </svg>
                </a>
              ))}
            </div>
          </div>
          <div className={styles.col}>
            <h4 className={styles.colTitle}>{t("quickLinks")}</h4>
            {[["navHome","/"],["navClinics","/clinics"],["navDoctors","/doctors"],["navAbout","/about"],["navContact","/contact"]].map(([k,p]) => (
              <Link key={k} to={p} className={styles.colLink}>{t(k)}</Link>
            ))}
          </div>
          <div className={styles.col}>
            <h4 className={styles.colTitle}>{t("services")}</h4>
            {["footerS1","footerS2","footerS3","footerS4"].map(k => (
              <span key={k} className={styles.colLink}>{t(k)}</span>
            ))}
          </div>
          <div className={styles.col}>
            <h4 className={styles.colTitle}>{t("contactInfo")}</h4>
            <div className={styles.contactRow}><span>📞</span><span>920-000-000</span></div>
            <div className={styles.contactRow}><span>📧</span><span>info@shifa.sa</span></div>
            <div className={styles.contactRow}><span>📍</span><span>{t("footerAddress")}</span></div>
            <div className={styles.contactRow}><span>🕐</span><span>{t("footerHours")}</span></div>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Shifa شِفاء. {t("allRights")}</span>
          <div className={styles.bottomLinks}>
            <a href="#">{t("privacyPolicy")}</a>
            <a href="#">{t("termsOfUse")}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

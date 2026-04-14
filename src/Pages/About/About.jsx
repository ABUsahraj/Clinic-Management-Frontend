import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styles from "./About.module.css";

const STATS = [
  { num:"50+",  key:"heroStats1" },
  { num:"10K+", key:"heroStats2" },
  { num:"15+",  key:"heroStats3" },
  { num:"98%",  label:"معدل الرضا" },
];

const VALUES = [
  { icon:"🎯", title:"الجودة", titleEn:"Quality",     desc:"نلتزم بأعلى معايير الجودة في تقديم خدماتنا الطبية", descEn:"We are committed to the highest quality standards" },
  { icon:"🤝", title:"الثقة",  titleEn:"Trust",       desc:"نبني علاقات قائمة على الثقة والشفافية مع مرضانا",   descEn:"We build trust-based transparent relationships" },
  { icon:"💡", title:"الابتكار",titleEn:"Innovation",  desc:"نستخدم أحدث التقنيات لتحسين تجربة المريض",           descEn:"We use latest technologies to improve patient experience" },
  { icon:"❤️", title:"الرعاية",titleEn:"Care",        desc:"المريض في قلب كل قرار نتخذه",                        descEn:"The patient is at the heart of every decision we make" },
];

export default function About() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";

  return (
    <div className={styles.page}>
      {/* Hero */}
      <div className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>{t("aboutTitle")}</h1>
          <p className={styles.heroDesc}>{t("aboutDesc")}</p>
          <Link to="/register" className={styles.heroCta}>{t("bookNowBtn")}</Link>
        </div>
      </div>

      {/* Stats */}
      <section className={styles.statsSection}>
        <div className="container">
          <div className={styles.statsGrid}>
            {STATS.map(s=>(
              <div key={s.num} className={styles.statCard}>
                <span className={styles.statNum}>{s.num}</span>
                <span className={styles.statLabel}>{s.key ? t(s.key) : s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section-gap">
        <div className="container">
          <div className={styles.vmGrid}>
            <div className={styles.vmCard} data-type="vision">
              <div className={styles.vmIcon}>🎯</div>
              <h3 className={styles.vmTitle}>{t("vision")}</h3>
              <p className={styles.vmText}>{t("visionText")}</p>
            </div>
            <div className={styles.vmCard} data-type="mission">
              <div className={styles.vmIcon}>🚀</div>
              <h3 className={styles.vmTitle}>{t("mission")}</h3>
              <p className={styles.vmText}>{t("missionText")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className={styles.valuesSection}>
        <div className="container">
          <h2 className={styles.secTitle}>{isAr?"قيمنا":"Our Values"}</h2>
          <div className={styles.valuesGrid}>
            {VALUES.map(v=>(
              <div key={v.icon} className={styles.valueCard}>
                <span className={styles.valueIcon}>{v.icon}</span>
                <h4 className={styles.valueName}>{isAr?v.title:v.titleEn}</h4>
                <p className={styles.valueDesc}>{isAr?v.desc:v.descEn}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

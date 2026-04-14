import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styles from "./ClinicCard.module.css";

const ClinicCard = ({ clinic }) => {
  const { t } = useTranslation();
  const { id, key, icon, doctors, rating, color, desc, descEn } = clinic;
  const { i18n } = useTranslation();
  const isAr = i18n.language === "ar";

  return (
    <div className={styles.card} data-color={color}>
      <div className={styles.iconBox}>
        <span className={styles.icon}>{icon}</span>
      </div>
      <div className={styles.content}>
        <h3 className={styles.name}>{t(key)}</h3>
        <p className={styles.desc}>{isAr ? desc : descEn}</p>
        <div className={styles.meta}>
          <span>{doctors} {t("doctors")}</span>
          <span>⭐ {rating}</span>
        </div>
      </div>
      <Link to={`/doctors?spec=${key}`} className={styles.btn}>{t("bookNow")} →</Link>
    </div>
  );
};

export default ClinicCard;

import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styles from "./DoctorCard.module.css";

const StarRating = ({ rating }) => (
  <span className={styles.stars}>
    {[1,2,3,4,5].map(i => (
      <svg key={i} width="12" height="12" viewBox="0 0 24 24"
        fill={i <= Math.round(rating) ? "#f59e0b" : "var(--border)"}>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ))}
    <span className={styles.ratingNum}>{rating}</span>
  </span>
);

const DoctorCard = ({ doctor }) => {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const { id, name, nameEn, spec, exp, rating, available } = doctor;
  const displayName = isAr ? name : nameEn;
  const initial = displayName.split(" ").slice(-1)[0][0];

  return (
    <div className={styles.card}>
      <div className={styles.avatarWrap}>
        <div className={styles.avatar}>{initial}</div>
        <span className={`${styles.status} ${available ? styles.avail : styles.busy}`}>
          {available ? t("availableNow") : t("booked")}
        </span>
      </div>
      <h3 className={styles.name}>{displayName}</h3>
      <p className={styles.spec}>{t(spec)}</p>
      <div className={styles.meta}>
        <span>🏆 {exp} {t("yearsExp")}</span>
        <StarRating rating={rating} />
      </div>
      <div className={styles.actions}>
        <Link to={`/doctors/${id}`} className={styles.profileBtn}>{t("viewProfile")}</Link>
        <Link to={`/schedule/${id}`} className={styles.bookBtn}>{t("book")}</Link>
      </div>
    </div>
  );
};

export default DoctorCard;

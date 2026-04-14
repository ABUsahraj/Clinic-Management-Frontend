import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getSpecialties, getDoctors } from "../../services/appointmentService";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./Clinics.module.css";

const SPEC_COLORS = ["red","purple","yellow","cyan","blue","pink","green","rose"];

export default function Clinics() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [specialties, setSpecialties] = useState([]);
  const [doctors,     setDoctors]     = useState([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([getSpecialties(), getDoctors()])
      .then(([specs, docs]) => { setSpecialties(specs); setDoctors(docs); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <h1 className={styles.title}>{t("ourClinics")}</h1>
          <p className={styles.desc}>{t("ourClinicsDesc")}</p>
        </div>
      </div>
      <div className="container">
        <div className={styles.grid}>
          {specialties.map((c, i) => {
            const doctorCount = doctors.filter(d => d.specialtyId === c.id).length;
            return (
              <div key={c.id} className={styles.card} data-color={SPEC_COLORS[i % SPEC_COLORS.length]}>
                <div className={styles.iconBox}>
                  <span className={styles.icon}>{c.icon}</span>
                </div>
                <div className={styles.content}>
                  <h3 className={styles.name}>{isAr ? c.name : c.nameEn}</h3>
                  <p className={styles.clinicDesc}>{c.description}</p>
                  <div className={styles.meta}>
                    <span className={styles.metaItem}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                      </svg>
                      {doctorCount} {t("doctors")}
                    </span>
                  </div>
                </div>
                <Link to={`/doctors?spec=${c.id}`} className={styles.bookBtn}>
                  {t("bookNow")} →
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

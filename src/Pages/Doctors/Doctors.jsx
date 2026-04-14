import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getDoctors, getSpecialties } from "../../services/appointmentService";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./Doctors.module.css";

export default function Doctors() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get("spec") || "all");
  const [search, setSearch] = useState(params.get("q")    || "");
  const [doctors,     setDoctors]     = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([getDoctors(), getSpecialties()])
      .then(([docs, specs]) => { setDoctors(docs); setSpecialties(specs); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getSpecLabel = (d) => {
    if (d.specialty) return isAr ? (d.specialty.name || "") : (d.specialty.nameEn || "");
    const s = specialties.find(s => s.id === d.specialtyId);
    return s ? (isAr ? s.name : s.nameEn) : "";
  };

  const filtered = doctors.filter(d => {
    const matchSpec   = filter === "all" || String(d.specialtyId) === filter;
    const q           = search.toLowerCase();
    const matchSearch = !q
      || (isAr ? d.name : d.nameEn).toLowerCase().includes(q)
      || getSpecLabel(d).toLowerCase().includes(q);
    return matchSpec && matchSearch;
  });

  if (loading) return <Spinner />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div className="container">
          <h1 className={styles.pageTitle}>{t("navDoctors")}</h1>
          <p className={styles.pageDesc}>{t("featuredDoctorsDesc")}</p>
          <div className={styles.searchRow}>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder={t("searchPh")} className={styles.searchInput}/>
          </div>
        </div>
      </div>
      <div className="container">
        <div className={styles.filters}>
          <button className={`${styles.filterBtn} ${filter==="all"?styles.filterActive:""}`} onClick={()=>setFilter("all")}>
            {isAr ? "الكل" : "All"}
          </button>
          {specialties.map(s => (
            <button key={s.id}
              className={`${styles.filterBtn} ${filter===String(s.id)?styles.filterActive:""}`}
              onClick={() => setFilter(String(s.id))}>
              {isAr ? s.name : s.nameEn}
            </button>
          ))}
        </div>

        <div className={styles.grid}>
          {filtered.map(d => (
            <div key={d.id} className={styles.card}>
              <div className={styles.cardTop}>
                <div className={styles.avatar}>
                  {(isAr?d.name:d.nameEn).split(" ").slice(-1)[0]?.[0] ?? "د"}
                </div>
                <span className={`${styles.status} ${d.available?styles.avail:styles.busy}`}>
                  {d.available ? t("availableNow") : t("booked")}
                </span>
              </div>
              <h3 className={styles.name}>{isAr ? d.name : d.nameEn}</h3>
              <p className={styles.spec}>{getSpecLabel(d)}</p>
              <p className={styles.bio}>{isAr ? d.bio : d.bioEn}</p>
              <div className={styles.meta}>
                <span>🏆 {d.exp} {t("yearsExp")}</span>
                <span>⭐ {d.rating}</span>
              </div>
              <div className={styles.metaFee}>💰 {d.consultationFee} {t("sar")}</div>
              <div className={styles.actions}>
                <Link to={`/schedule/${d.id}`} className={styles.bookBtn}>{t("book")}</Link>
              </div>
            </div>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className={styles.empty}>
            <p>🔍 {isAr ? "لا توجد نتائج" : "No results found"}</p>
          </div>
        )}
      </div>
    </div>
  );
}

//admin@shifa.sa / Admin@123

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getDoctors, getSpecialties } from "../../services/appointmentService";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./Home.module.css";

const DOCTORS_LIMIT = 6;
const SPEC_COLORS = ["red","purple","yellow","cyan","blue","pink","green","rose"];

const StarRating = ({ rating }) => (
  <span className={styles.stars}>
    {[1,2,3,4,5].map(i => (
      <svg key={i} width="13" height="13" viewBox="0 0 24 24"
        fill={i <= Math.round(rating) ? "#f59e0b" : "var(--border)"}>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ))}
    <span className={styles.ratingNum}>{rating}</span>
  </span>
);

export default function Home() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [doctors,     setDoctors]     = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([getDoctors(), getSpecialties()])
      .then(([docs, specs]) => { setDoctors(docs); setSpecialties(specs); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featured = doctors.slice(0, DOCTORS_LIMIT);

  const getSpecLabel = (d) => {
    if (d.specialty) return isAr ? (d.specialty.name || "") : (d.specialty.nameEn || "");
    const s = specialties.find(s => s.id === d.specialtyId);
    return s ? (isAr ? s.name : s.nameEn) : "";
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/doctors?q=${encodeURIComponent(search)}`);
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroGlow1}/><div className={styles.heroGlow2}/>
        <div className="container">
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <div className={styles.heroBadge}>
                <span className={styles.heroBadgeDot}/>
                {isAr ? "مرحباً بكم في شفاء" : "Welcome to Shifa"}
              </div>
              <h1 className={styles.heroTitle}>
                {isAr ? "احجز موعدك الطبي\nبكل سهولة وأمان" : "Book Your Medical\nAppointment Easily"}
              </h1>
              <p className={styles.heroSub}>{t("heroSub")}</p>
              <div className={styles.heroActions}>
                <Link to="/doctors" className={styles.heroCta}>{t("heroCta")}</Link>
                <Link to="/about" className={styles.heroSecondary}>{isAr ? "تعرف علينا →" : "Learn More →"}</Link>
              </div>
              <div className={styles.heroStats}>
                {[[`${doctors.length || "50"}+`, t("heroStats1")],["10,000+", t("heroStats2")],["15+", t("heroStats3")]].map(([num, label]) => (
                  <div key={label} className={styles.statItem}>
                    <span className={styles.statNum}>{num}</span>
                    <span className={styles.statLabel}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={styles.heroVisual}>
              <div className={styles.heroCard}>
                <div className={styles.hcTop}>
                  <div className={styles.hcAvatar}>👨‍⚕️</div>
                  <div>
                    <p className={styles.hcName}>{featured[0] ? (isAr ? featured[0].name : featured[0].nameEn) : "..."}</p>
                    <p className={styles.hcSpec}>{featured[0] ? getSpecLabel(featured[0]) : ""}</p>
                  </div>
                </div>
                <div className={styles.hcSlots}>
                  {["09:00","10:00","11:00","14:00"].map((s,i) => (
                    <span key={s} className={`${styles.hcSlot} ${i===1?styles.hcSlotActive:""}`}>{s}</span>
                  ))}
                </div>
                <div className={styles.hcConfirm}><span>✓</span> {isAr ? "تم الحجز بنجاح" : "Appointment Confirmed"}</div>
              </div>
              <div className={styles.floatBadge1}>❤️ {isAr ? "معدل الرضا 98%" : "98% Satisfaction"}</div>
              <div className={styles.floatBadge2}>⭐ 4.9/5</div>
            </div>
          </div>
          <div className={styles.searchWrap}>
            <form className={styles.searchBar} onSubmit={handleSearch}>
              <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t("searchPh")} className={styles.searchInput}/>
              <button type="submit" className={styles.searchBtn}>{t("searchBtn")}</button>
            </form>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="container">
          <div className={styles.secHead}>
            <div><h2 className={styles.secTitle}>{t("ourClinics")}</h2><p className={styles.secDesc}>{t("ourClinicsDesc")}</p></div>
            <Link to="/clinics" className={styles.viewAllBtn}>{t("viewAll")} →</Link>
          </div>
          {loading ? <Spinner /> : (
            <div className={styles.specGrid}>
              {specialties.map((s,i) => (
                <Link to={`/clinics/${s.id}`} key={s.id} className={styles.specCard} data-color={SPEC_COLORS[i%SPEC_COLORS.length]}>
                  <span className={styles.specEmoji}>{s.icon}</span>
                  <h3 className={styles.specName}>{isAr ? s.name : s.nameEn}</h3>
                  <p className={styles.specCount}>{doctors.filter(d=>d.specialtyId===s.id).length} {t("doctors")}</p>
                  <div className={styles.specArrow}>→</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={styles.sectionAlt}>
        <div className="container">
          <div className={`${styles.secHead} ${styles.secHeadCenter}`}><h2 className={styles.secTitle}>{t("howItWorks")}</h2></div>
          <div className={styles.stepsGrid}>
            {[{n:"01",k:"step1",kd:"step1Desc",icon:"🔍"},{n:"02",k:"step2",kd:"step2Desc",icon:"👨‍⚕️"},{n:"03",k:"step3",kd:"step3Desc",icon:"✅"}].map((s,i)=>(
              <div key={s.n} className={styles.stepCard}>
                <div className={styles.stepNum}>{s.n}</div>
                <div className={styles.stepIcon}>{s.icon}</div>
                <h3 className={styles.stepTitle}>{t(s.k)}</h3>
                <p className={styles.stepDesc}>{t(s.kd)}</p>
                {i<2 && <div className={styles.stepArrow}>→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="container">
          <div className={styles.secHead}>
            <div><h2 className={styles.secTitle}>{t("featuredDoctors")}</h2><p className={styles.secDesc}>{t("featuredDoctorsDesc")}</p></div>
            <Link to="/doctors" className={styles.viewAllBtn}>{t("viewAll")} →</Link>
          </div>
          {loading ? <Spinner /> : (
            <div className={styles.docsGrid}>
              {featured.map(d => (
                <div key={d.id} className={styles.docCard}>
                  <div className={styles.docAvatarWrap}>
                    <div className={styles.docAvatar}>{(isAr?d.name:d.nameEn).split(" ").slice(-1)[0]?.[0]??"د"}</div>
                    <span className={`${styles.docStatus} ${d.available?styles.docAvail:styles.docBusy}`}>{d.available?t("availableNow"):t("booked")}</span>
                  </div>
                  <h3 className={styles.docName}>{isAr?d.name:d.nameEn}</h3>
                  <p className={styles.docSpec}>{getSpecLabel(d)}</p>
                  <div className={styles.docMeta}><span>🏆 {d.exp} {t("yearsExp")}</span><StarRating rating={d.rating}/></div>
                  <div className={styles.docActions}>
                    <Link to={`/doctors/${d.id}`} className={styles.docProfile}>{t("viewProfile")}</Link>
                    <Link to={`/schedule/${d.id}`} className={styles.docBook}>{t("book")}</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={styles.hoursSection}>
        <div className="container">
          <div className={styles.hoursInner}>
            <div className={styles.hoursText}>
              <h2 className={styles.secTitleLight}>{t("workHours")}</h2>
              <p className={styles.secDescLight}>{t("workHoursDesc")}</p>
              <Link to="/contact" className={styles.contactBtn}>{t("navContact")}</Link>
            </div>
            <div className={styles.hoursCards}>
              {[
                {icon:"🗓️",dayAr:"السبت – الخميس",dayEn:"Sat – Thu",timeAr:"8:00 ص – 10:00 م",timeEn:"8:00 AM – 10:00 PM"},
                {icon:"🕐",dayAr:"الجمعة",dayEn:"Friday",timeAr:"2:00 م – 10:00 م",timeEn:"2:00 PM – 10:00 PM"},
                {icon:"🚨",dayAr:"طوارئ",dayEn:"Emergency",timeAr:"24 ساعة",timeEn:"24 Hours",accent:true},
              ].map(h=>(
                <div key={h.dayAr} className={`${styles.hourCard} ${h.accent?styles.hourAccent:""}`}>
                  <span className={styles.hourEmoji}>{h.icon}</span>
                  <div><p className={styles.hourDays}>{isAr?h.dayAr:h.dayEn}</p><p className={styles.hourTime}>{isAr?h.timeAr:h.timeEn}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.ctaBanner}>
        <div className="container">
          <div className={styles.ctaInner}>
            <div>
              <h2 className={styles.ctaTitle}>{isAr?"جاهز لحجز موعدك؟":"Ready to Book?"}</h2>
              <p className={styles.ctaDesc}>{isAr?"لا تتأخر في الاعتناء بصحتك":"Don't delay taking care of your health"}</p>
            </div>
            <Link to="/register" className={styles.ctaBtn}>{t("bookNowBtn")}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

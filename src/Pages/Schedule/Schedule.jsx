import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import { getDoctorById, getAvailableSlots, bookAppointment, getSpecialties } from "../../services/appointmentService";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./Schedule.module.css";

function buildDays(t, isAr) {
  const days = [];
  const today = new Date();
  const shortAr=["أحد","اثن","ثلا","أرب","خمي","جمع","سبت"];
  const shortEn=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const fullAr=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  const fullEn=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  for (let i=0; i<14; i++) {
    const d=new Date(today); d.setDate(today.getDate()+i);
    const dow=d.getDay();
    days.push({
      label: i===0?t("today"):i===1?t("tomorrow"):(isAr?shortAr[dow]:shortEn[dow]),
      full:  isAr?fullAr[dow]:fullEn[dow],
      date:  d.getDate(),
      month: d.toLocaleDateString(isAr?"ar-SA":"en-US",{month:"short"}),
      iso:   d.toISOString().split("T")[0],
      disabled: dow===5,
    });
  }
  return days;
}

export default function Schedule() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const isAr = i18n.language === "ar";
  const days = buildDays(t, isAr);

  const [doctor,  setDoctor]  = useState(null);
  const [specs,   setSpecs]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [slots,   setSlots]   = useState([]);
  const [booked,  setBooked]  = useState([]);
  const [selDay,  setSelDay]  = useState(0);
  const [selTime, setSelTime] = useState(null);
  const [booking, setBooking] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    Promise.all([getDoctorById(id), getSpecialties()])
      .then(([doc, sp]) => { setDoctor(doc); setSpecs(sp); })
      .catch(() => setDoctor(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!doctor) return;
    setSelTime(null);
    getAvailableSlots(doctor.id, days[selDay].iso)
      .then(data => {
        setSlots(data.availableSlots ?? data.AvailableSlots ?? []);
        setBooked(data.bookedSlots   ?? data.BookedSlots   ?? []);
      })
      .catch(() => { setSlots(doctor.slots ?? []); setBooked([]); });
  }, [doctor, selDay]);

  const getSpecName = () => {
    if (doctor?.specialty) return isAr ? (doctor.specialty.name||"") : (doctor.specialty.nameEn||"");
    const s = specs.find(s => s.id === doctor?.specialtyId);
    return s ? (isAr ? s.name : s.nameEn) : "";
  };

  const handleBook = async () => {
    if (!isLoggedIn) { toast.error(isAr?"سجّل دخولك أولاً":"Please sign in first"); navigate("/login"); return; }
    if (!selTime)    { toast.error(isAr?"اختر وقتاً للموعد":"Please select a time slot"); return; }
    setBooking(true);
    try {
      await bookAppointment({ doctorId:doctor.id, specialtyId:doctor.specialtyId, appointmentDate:days[selDay].iso, timeSlot:selTime });
      setSuccess(true);
    } catch(err) {
      toast.error(err.message || (isAr?"فشل الحجز":"Booking failed"));
    } finally { setBooking(false); }
  };

  if (loading) return <Spinner />;
  if (!doctor) return (
    <div className={styles.notFound}>
      <p>🔍 {isAr?"الطبيب غير موجود":"Doctor not found"}</p>
      <button className={styles.backBtn} onClick={()=>navigate("/doctors")}>{isAr?"العودة":"Back"}</button>
    </div>
  );

  const specName = getSpecName();

  if (success) return (
    <div className={styles.successPage}>
      <div className={styles.successCard}>
        <div className={styles.successIcon}>🎉</div>
        <h2 className={styles.successTitle}>{t("bookingSuccess")}</h2>
        <p className={styles.successDesc}>{t("bookingSuccessDesc")}</p>
        <div className={styles.successDetails}>
          {[["👨‍⚕️",isAr?doctor.name:doctor.nameEn],["🏥",specName],
            ["📅",`${days[selDay].full} ${days[selDay].date} ${days[selDay].month}`],
            ["⏰",selTime],["💰",`${doctor.consultationFee} ${t("sar")}`]
          ].map(([icon,val])=>(
            <div key={icon} className={styles.detailRow}><span>{icon}</span><span>{val}</span></div>
          ))}
        </div>
        <div className={styles.successActions}>
          <button className={styles.viewApptBtn} onClick={()=>navigate("/profile")}>{isAr?"عرض مواعيدي":"My Appointments"}</button>
          <button className={styles.homeBtn} onClick={()=>navigate("/")}>{isAr?"الرئيسية":"Home"}</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.docBanner}>
        <div className="container">
          <div className={styles.docInfo}>
            <div className={styles.docAvatar}>{(isAr?doctor.name:doctor.nameEn).split(" ").slice(-1)[0]?.[0]??"د"}</div>
            <div>
              <h2 className={styles.docName}>{isAr?doctor.name:doctor.nameEn}</h2>
              <p className={styles.docSpec}>{specName}</p>
              <div className={styles.docMeta}>
                <span>🏆 {doctor.exp} {t("yearsExp")}</span>
                <span>⭐ {doctor.rating}</span>
                <span className={styles.feeTag}>💰 {doctor.consultationFee} {t("sar")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className={styles.layout}>
          <div className={styles.picker}>
            <div className={styles.block}>
              <h3 className={styles.blockTitle}>{t("selectDate")}</h3>
              <div className={styles.daysScroll}>
                {days.map((d,i)=>(
                  <button key={d.iso} disabled={d.disabled}
                    className={`${styles.dayBtn} ${selDay===i?styles.dayActive:""} ${d.disabled?styles.dayDis:""}`}
                    onClick={()=>setSelDay(i)}>
                    <span className={styles.dayLabel}>{d.label}</span>
                    <span className={styles.dayNum}>{d.date}</span>
                    <span className={styles.dayMonth}>{d.month}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.block}>
              <h3 className={styles.blockTitle}>{t("slotTitle")}</h3>
              {slots.length===0 && booked.length===0 ? (
                <p className={styles.noSlots}>{t("noSlotsAvail")}</p>
              ) : (
                <>
                  <div className={styles.slotsGrid}>
                    {[...slots,...booked].sort().map(s => {
                      const isBook=booked.includes(s), isSel=selTime===s;
                      return (
                        <button key={s} disabled={isBook}
                          className={`${styles.slot} ${isBook?styles.slotBooked:""} ${isSel?styles.slotSel:""}`}
                          onClick={()=>!isBook&&setSelTime(s)}>
                          {s}{isBook&&<span className={styles.slotX}>✕</span>}
                        </button>
                      );
                    })}
                  </div>
                  <div className={styles.legend}>
                    <span className={styles.legItem}><span className={styles.legAvail}/>{t("available")}</span>
                    <span className={styles.legItem}><span className={styles.legBooked}/>{t("booked")}</span>
                    <span className={styles.legItem}><span className={styles.legSel}/>{isAr?"محدد":"Selected"}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className={styles.summary}>
            <div className={styles.summaryCard}>
              <h3 className={styles.sumTitle}>{t("bookingConfirm")}</h3>
              <div className={styles.sumRows}>
                {[
                  ["👨‍⚕️",t("bookingDoctor"),isAr?doctor.name:doctor.nameEn],
                  ["🏥",t("bookingSpec"),specName],
                  ["📅",t("bookingDate"),`${days[selDay].full} ${days[selDay].date} ${days[selDay].month}`],
                  ["⏰",t("selectTime"),selTime||(isAr?"لم يُختر بعد":"Not selected")],
                  ["💰",t("fees"),`${doctor.consultationFee} ${t("sar")}`],
                ].map(([icon,label,val])=>(
                  <div key={label} className={styles.sumRow}>
                    <span className={styles.sumLabel}>{icon} {label}</span>
                    <span className={`${styles.sumVal} ${!selTime&&label===t("selectTime")?styles.sumEmpty:""} ${label===t("fees")?styles.feeColor:""}`}>{val}</span>
                  </div>
                ))}
              </div>
              <button className={styles.confirmBtn} disabled={!selTime||booking} onClick={handleBook}>
                {booking?(isAr?"جاري الحجز...":"Booking..."):t("confirmBtn")}
              </button>
              {!selTime && <p className={styles.sumHint}>{isAr?"اختر وقتاً أولاً":"Select a time slot first"}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

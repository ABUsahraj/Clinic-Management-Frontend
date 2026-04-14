/**
 * ============================================================
 * صفحة الملف الشخصي — Profile.jsx
 * ============================================================
 * المواعيد تأتي من API: GET /api/Appointments/My
 * تحديث الملف: PUT /api/Auth/Profile
 * إلغاء موعد: PUT /api/Appointments/{id}/Cancel
 * 📌 لا يُستخدم localStorage هنا — كل شيء من API
 * ============================================================
 */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getMyAppointments, cancelAppointment } from "../../services/appointmentService";
import { updateProfileApi } from "../../services/authService";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./Profile.module.css";

const schema = z.object({
  name:        z.string().min(2),
  email:       z.string().email().optional().or(z.literal("")),
  bloodType:   z.string().optional(),
  dateOfBirth: z.string().optional(),
});

export default function Profile() {
  const { t, i18n }             = useTranslation();
  const { user, updateProfile, logout } = useAuth();
  const navigate                = useNavigate();
  const isAr                    = i18n.language === "ar";

  const [tab,       setTab]      = useState("upcoming");
  const [appts,     setAppts]    = useState([]);     // من API
  const [loadAppts, setLoadAppts]= useState(true);
  const [cancelId,  setCancelId] = useState(null);

  // ── جلب المواعيد من API ──
  useEffect(() => {
    getMyAppointments()
      .then(data => setAppts(Array.isArray(data) ? data : []))
      .catch(() => setAppts([]))
      .finally(() => setLoadAppts(false));
  }, []);

  const today    = new Date().toISOString().split("T")[0];
  const upcoming = appts.filter(a => a.appointmentDate >= today && a.status !== "Cancelled");
  const past     = appts.filter(a => a.appointmentDate < today  || a.status === "Cancelled");

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name:  user?.name  || "",
      email: user?.email || "",
      bloodType:   "A+",
      dateOfBirth: "",
    },
  });

  // ── حفظ تعديلات الملف الشخصي — PUT /api/Auth/Profile ──
  const onSave = async (data) => {
    try {
      await updateProfileApi({
        firstName: data.name.split(" ")[0],
        lastName:  data.name.split(" ").slice(1).join(" ") || "—",
        email:     data.email,
        bloodType: data.bloodType,
        dateOfBirth: data.dateOfBirth || null,
      });
      updateProfile({ name: data.name, email: data.email });
      toast.success(t("savedSuccess"));
    } catch (err) {
      toast.error(err.message || t("saving"));
    }
  };

  // ── إلغاء موعد — PUT /api/Appointments/{id}/Cancel ──
  const handleCancel = async (id) => {
    try {
      await cancelAppointment(id);
      // تحديث القائمة محلياً بدون إعادة تحميل
      setAppts(prev => prev.map(a =>
        (a.id === id || a.appointmentId === id)
          ? { ...a, status: "Cancelled" }
          : a
      ));
      setCancelId(null);
      toast.success(t("cancelSuccess"));
    } catch (err) {
      toast.error(err.message || "فشل الإلغاء");
    }
  };

  // دوال مساعدة للعرض
  const statusColor = (s) =>
    s === "Confirmed" || s === "confirmed" ? styles.statusConfirmed
    : s === "Cancelled" || s === "cancelled" ? styles.statusCancelled
    : styles.statusCompleted;

  const statusLabel = (s) =>
    s === "Confirmed"  || s === "confirmed"  ? t("confirmed")
    : s === "Cancelled" || s === "cancelled" ? t("cancelled")
    : t("completed");

  const getDoctorName = (a) =>
    a.doctorName ?? a.DoctorName ?? "—";

  const getSpecName = (a) =>
    isAr
      ? (a.specialtyName ?? a.SpecialtyName ?? "")
      : (a.specialtyNameEn ?? a.SpecialtyNameEn ?? a.specialtyName ?? "");

  const getDate = (a) => a.appointmentDate ?? a.AppointmentDate ?? "";
  const getTime = (a) => a.timeSlot        ?? a.TimeSlot        ?? "";
  const getFee  = (a) => a.consultationFee ?? a.ConsultationFee ?? 0;
  const getId   = (a) => a.id              ?? a.Id              ?? a.appointmentId ?? 0;

  return (
    <div className={styles.page}>
      {/* ── رأس الصفحة ── */}
      <div className={styles.header}>
        <div className="container">
          <div className={styles.profileTop}>
            <div className={styles.avatar}>{(user?.name || "U")[0].toUpperCase()}</div>
            <div>
              <h1 className={styles.name}>{user?.name}</h1>
              <p className={styles.email}>{user?.email}</p>
              <span className={styles.badge}>{t("member")}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className={styles.layout}>
          {/* ── يمين: تعديل الملف الشخصي ── */}
          <div className={styles.sidebar}>
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>{t("editProfile")}</h3>
              <form onSubmit={handleSubmit(onSave)} className={styles.form}>
                {[
                  { k:"name",        label:t("fullName"),    type:"text",  ph:t("fullNamePh") },
                  { k:"email",       label:t("email"),       type:"email", ph:t("emailPh"), dir:"ltr" },
                  { k:"dateOfBirth", label:t("dateOfBirth"), type:"date",  ph:"" },
                ].map(f => (
                  <div key={f.k} className={styles.field}>
                    <label className={styles.label}>{f.label}</label>
                    <input {...register(f.k)} type={f.type} placeholder={f.ph}
                      dir={f.dir} className={styles.input}/>
                  </div>
                ))}
                <div className={styles.field}>
                  <label className={styles.label}>{t("bloodType")}</label>
                  <select {...register("bloodType")} className={styles.input}>
                    {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(b =>
                      <option key={b}>{b}</option>
                    )}
                  </select>
                </div>
                <button type="submit" className={styles.saveBtn} disabled={isSubmitting}>
                  {isSubmitting ? t("saving") : t("saveChanges")}
                </button>
              </form>
              <button className={styles.logoutBtn} onClick={() => { logout(); navigate("/login"); }}>
                🚪 {t("logout")}
              </button>
            </div>
          </div>

          {/* ── يسار: المواعيد من API ── */}
          <div className={styles.main}>
            <div className={styles.card}>
              <div className={styles.tabs}>
                <button
                  className={`${styles.tab} ${tab==="upcoming" ? styles.tabActive : ""}`}
                  onClick={() => setTab("upcoming")}
                >
                  📅 {t("upcomingAppts")}
                  {upcoming.length > 0 && (
                    <span className={styles.badge2}>{upcoming.length}</span>
                  )}
                </button>
                <button
                  className={`${styles.tab} ${tab==="past" ? styles.tabActive : ""}`}
                  onClick={() => setTab("past")}
                >
                  🕐 {t("pastAppts")}
                </button>
              </div>

              <div className={styles.apptList}>
                {loadAppts ? (
                  <Spinner />
                ) : (tab==="upcoming" ? upcoming : past).length === 0 ? (
                  <div className={styles.empty}>
                    <span className={styles.emptyIcon}>{tab==="upcoming" ? "📅" : "🕐"}</span>
                    <p>{tab==="upcoming" ? t("noUpcoming") : t("noPast")}</p>
                  </div>
                ) : (
                  (tab==="upcoming" ? upcoming : past).map(a => (
                    <div key={getId(a)} className={styles.apptCard}>
                      <div className={styles.apptLeft}>
                        <div className={styles.apptIcon}>🏥</div>
                        <div>
                          <p className={styles.apptDoctor}>{getDoctorName(a)}</p>
                          <p className={styles.apptSpec}>{getSpecName(a)}</p>
                          <p className={styles.apptDate}>📅 {getDate(a)} — ⏰ {getTime(a)}</p>
                          <p className={styles.apptFee}>💰 {getFee(a)} {t("sar")}</p>
                        </div>
                      </div>
                      <div className={styles.apptRight}>
                        <span className={`${styles.status} ${statusColor(a.status)}`}>
                          {statusLabel(a.status)}
                        </span>
                        {tab==="upcoming" && a.status !== "Cancelled" && a.status !== "cancelled" && (
                          <button className={styles.cancelBtn} onClick={() => setCancelId(getId(a))}>
                            {t("cancelAppt")}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* نافذة تأكيد الإلغاء */}
      {cancelId && (
        <div className={styles.modalOverlay} onClick={() => setCancelId(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalIcon}>⚠️</div>
            <h3 className={styles.modalTitle}>{t("cancelConfirm")}</h3>
            <div className={styles.modalBtns}>
              <button className={styles.modalYes} onClick={() => handleCancel(cancelId)}>
                {t("yes")}
              </button>
              <button className={styles.modalNo} onClick={() => setCancelId(null)}>
                {t("no")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

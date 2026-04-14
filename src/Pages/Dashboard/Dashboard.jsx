/**
 * ============================================================
 * Admin Dashboard — Dashboard.jsx
 * ============================================================
 * 🔒 Admin فقط — محمي عبر ProtectedRoute adminOnly={true}
 *
 * أقسام الـ Sidebar:
 *  📊 overview    — إحصائيات + جداول المواعيد
 *  👨‍⚕️ doctors     — CRUD كامل للأطباء
 *  🏥 specialties — CRUD كامل للتخصصات/العيادات
 *
 * كل البيانات تأتي من API فقط — لا توجد بيانات ثابتة
 * ============================================================
 */
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate }               from "react-router-dom";
import { useTranslation }                  from "react-i18next";
import { useAuth }                         from "../../context/AuthContext";
import { apiFetch }                        from "../../services/api";
import {
  getAllDoctors,    createDoctor,    updateDoctor,    deleteDoctor,
  getAllSpecialties, createSpecialty, updateSpecialty, deleteSpecialty,
} from "../../services/adminService";
import Spinner from "../../components/Spinner/Spinner";
import styles  from "./Dashboard.module.css";

/* ──────────────────────────────────────────────────────────────
   SHARED SMALL COMPONENTS
────────────────────────────────────────────────────────────── */

/** Overlay modal يستخدم المكوّن الموجود في المشروع بنفس تصميمه */
function AdminModal({ open, onClose, title, children }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else      document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHead}>
          <h3 className={styles.modalTitle}>{title}</h3>
          <button className={styles.modalClose} onClick={onClose}>✕</button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLbl}>{label}</span>
      {children}
    </label>
  );
}

function ErrBanner({ msg }) {
  if (!msg) return null;
  return <div className={styles.errBanner}>⚠️ {msg}</div>;
}

/* ──────────────────────────────────────────────────────────────
   DOCTORS TAB
────────────────────────────────────────────────────────────── */

const DOCTOR_EMPTY = {
  fullName: "", fullNameEn: "", bio: "", bioEn: "",
  specialtyId: "", experienceYears: "", consultationFee: "", isAvailable: true,
};

function DoctorForm({ init = {}, specialties, onSave, onCancel, isAr, busy }) {
  const [f, setF] = useState({
    fullName:        init.name            ?? "",
    fullNameEn:      init.nameEn          ?? "",
    bio:             init.bio             ?? "",
    bioEn:           init.bioEn           ?? "",
    specialtyId:     init.specialtyId     ?? "",
    experienceYears: init.exp             ?? "",
    consultationFee: init.consultationFee ?? "",
    isAvailable:     init.available       ?? true,
  });
  const s = (k, v) => setF(p => ({ ...p, [k]: v }));

  return (
    <div className={styles.formGrid}>
      <Field label={isAr ? "الاسم بالعربي *" : "Name Arabic *"}>
        <input className={styles.inp} value={f.fullName}
          onChange={e => s("fullName", e.target.value)} />
      </Field>
      <Field label={isAr ? "الاسم بالإنجليزي *" : "Name English *"}>
        <input className={styles.inp} value={f.fullNameEn}
          onChange={e => s("fullNameEn", e.target.value)} />
      </Field>
      <Field label={isAr ? "التخصص *" : "Specialty *"}>
        <select className={styles.inp} value={f.specialtyId}
          onChange={e => s("specialtyId", Number(e.target.value))}>
          <option value="">{isAr ? "— اختر تخصصاً —" : "— Select specialty —"}</option>
          {specialties.map(sp => (
            <option key={sp.id} value={sp.id}>
              {sp.icon} {isAr ? sp.name : (sp.nameEn || sp.name)}
            </option>
          ))}
        </select>
      </Field>
      <Field label={isAr ? "سنوات الخبرة" : "Experience (years)"}>
        <input className={styles.inp} type="number" min={0} value={f.experienceYears}
          onChange={e => s("experienceYears", Number(e.target.value))} />
      </Field>
      <Field label={isAr ? "رسوم الاستشارة (ر.س)" : "Consultation Fee (SAR)"}>
        <input className={styles.inp} type="number" min={0} value={f.consultationFee}
          onChange={e => s("consultationFee", Number(e.target.value))} />
      </Field>
      <Field label={isAr ? "الحالة" : "Status"}>
        <select className={styles.inp} value={f.isAvailable ? "1" : "0"}
          onChange={e => s("isAvailable", e.target.value === "1")}>
          <option value="1">{isAr ? "✅ نشط ومتاح" : "✅ Active"}</option>
          <option value="0">{isAr ? "⛔ غير متاح"  : "⛔ Inactive"}</option>
        </select>
      </Field>
      <Field label={isAr ? "النبذة بالعربي" : "Bio Arabic"}>
        <textarea className={styles.inp} rows={3} value={f.bio}
          onChange={e => s("bio", e.target.value)} />
      </Field>
      <Field label={isAr ? "النبذة بالإنجليزي" : "Bio English"}>
        <textarea className={styles.inp} rows={3} value={f.bioEn}
          onChange={e => s("bioEn", e.target.value)} />
      </Field>
      <div className={styles.formActions}>
        <button className={styles.btnGhost} type="button" onClick={onCancel}>
          {isAr ? "إلغاء" : "Cancel"}
        </button>
        <button className={styles.btnPrimary} type="button" disabled={busy} onClick={() => onSave(f)}>
          {busy ? "…" : (isAr ? "💾 حفظ" : "💾 Save")}
        </button>
      </div>
    </div>
  );
}

function DoctorsTab({ isAr }) {
  const [doctors,     setDoctors]     = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [busy,        setBusy]        = useState(false);
  const [err,         setErr]         = useState(null);
  const [modal,       setModal]       = useState(null); // null | {type:"add"|"edit"|"del", item?}

  const load = useCallback(async () => {
    setLoading(true); setErr(null);
    try {
      const [docs, specs] = await Promise.all([getAllDoctors(), getAllSpecialties()]);
      setDoctors(docs); setSpecialties(specs);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const specLabel = (d) => {
    const sp = specialties.find(s => s.id === d.specialtyId) || d.specialty;
    if (!sp) return "—";
    return (sp.icon ? sp.icon + " " : "") + (isAr ? sp.name : (sp.nameEn || sp.name));
  };

  const handleSave = async (form) => {
    setBusy(true); setErr(null);
    try {
      if (modal.type === "add") await createDoctor(form);
      else                      await updateDoctor(modal.item.id, form);
      setModal(null); await load();
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  const handleDelete = async () => {
    setBusy(true); setErr(null);
    try {
      await deleteDoctor(modal.item.id);
      setModal(null); await load();
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  if (loading) return <div className={styles.loaderWrap}><Spinner /></div>;

  return (
    <div className={styles.crudWrap}>
      {/* Header */}
      <div className={styles.crudHeader}>
        <h2 className={styles.crudTitle}>
          👨‍⚕️ {isAr ? "إدارة الأطباء" : "Manage Doctors"}
          <span className={styles.badge}>{doctors.length}</span>
        </h2>
        <button className={styles.btnPrimary} onClick={() => { setErr(null); setModal({ type: "add" }); }}>
          + {isAr ? "إضافة طبيب" : "Add Doctor"}
        </button>
      </div>

      <ErrBanner msg={err} />

      {/* Table */}
      <div className={styles.tableSection}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr>
              <th>#</th>
              <th>{isAr ? "الطبيب"     : "Doctor"}</th>
              <th>{isAr ? "التخصص"     : "Specialty"}</th>
              <th>{isAr ? "الخبرة"     : "Exp."}</th>
              <th>{isAr ? "الرسوم"     : "Fee"}</th>
              <th>{isAr ? "الحالة"     : "Status"}</th>
              <th>{isAr ? "إجراءات"   : "Actions"}</th>
            </tr></thead>
            <tbody>
              {doctors.length === 0 ? (
                <tr><td colSpan={7} className={styles.emptyRow}>
                  {isAr ? "لا يوجد أطباء بعد" : "No doctors yet"}
                </td></tr>
              ) : doctors.map((d, i) => (
                <tr key={d.id}>
                  <td className={styles.tdNum}>{i + 1}</td>
                  <td>
                    <div className={styles.tdPerson}>
                      <div className={styles.avatar}>
                        {(isAr ? d.name : (d.nameEn || d.name) || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className={styles.personName}>{isAr ? d.name : (d.nameEn || d.name)}</p>
                        {d.nameEn && d.name && (
                          <p className={styles.personSub}>{isAr ? d.nameEn : d.name}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className={styles.tdSpec}>{specLabel(d)}</td>
                  <td>{d.exp} {isAr ? "سنة" : "yrs"}</td>
                  <td>
                    {d.consultationFee
                      ? `${d.consultationFee} ${isAr ? "ر.س" : "SAR"}`
                      : "—"}
                  </td>
                  <td>
                    <span className={`${styles.pill} ${d.available ? styles.pillGreen : styles.pillRed}`}>
                      {d.available
                        ? (isAr ? "نشط" : "Active")
                        : (isAr ? "غير متاح" : "Inactive")}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button className={styles.btnEdit}
                        onClick={() => { setErr(null); setModal({ type: "edit", item: d }); }}>
                        ✏️ {isAr ? "تعديل" : "Edit"}
                      </button>
                      <button className={styles.btnDel}
                        onClick={() => { setErr(null); setModal({ type: "del", item: d }); }}>
                        🗑 {isAr ? "حذف" : "Del"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT Modal */}
      <AdminModal
        open={modal?.type === "add" || modal?.type === "edit"}
        onClose={() => setModal(null)}
        title={modal?.type === "add"
          ? (isAr ? "➕ إضافة طبيب جديد" : "➕ Add New Doctor")
          : (isAr ? "✏️ تعديل بيانات الطبيب" : "✏️ Edit Doctor")}>
        <DoctorForm
          init={modal?.item ?? {}}
          specialties={specialties}
          onSave={handleSave}
          onCancel={() => setModal(null)}
          isAr={isAr}
          busy={busy}
        />
        <ErrBanner msg={err} />
      </AdminModal>

      {/* DELETE Confirm Modal */}
      <AdminModal
        open={modal?.type === "del"}
        onClose={() => setModal(null)}
        title={isAr ? "🗑 تأكيد الحذف" : "🗑 Confirm Delete"}>
        <p className={styles.confirmText}>
          {isAr
            ? `هل أنت متأكد من حذف الطبيب "${modal?.item?.name}"؟ لا يمكن التراجع.`
            : `Delete doctor "${modal?.item?.nameEn || modal?.item?.name}"? This cannot be undone.`}
        </p>
        <div className={styles.formActions}>
          <button className={styles.btnGhost} onClick={() => setModal(null)}>
            {isAr ? "إلغاء" : "Cancel"}
          </button>
          <button className={styles.btnRed} disabled={busy} onClick={handleDelete}>
            {busy ? "…" : (isAr ? "نعم، احذف" : "Yes, Delete")}
          </button>
        </div>
        <ErrBanner msg={err} />
      </AdminModal>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   SPECIALTIES TAB
────────────────────────────────────────────────────────────── */

function SpecialtyForm({ init = {}, onSave, onCancel, isAr, busy }) {
  const [f, setF] = useState({
    name:        init.name        ?? "",
    nameEn:      init.nameEn      ?? "",
    icon:        init.icon        ?? "🏥",
    description: init.description ?? "",
  });
  const s = (k, v) => setF(p => ({ ...p, [k]: v }));

  return (
    <div className={styles.formGrid}>
      <Field label={isAr ? "الاسم بالعربي *" : "Name Arabic *"}>
        <input className={styles.inp} value={f.name}
          onChange={e => s("name", e.target.value)} />
      </Field>
      <Field label={isAr ? "الاسم بالإنجليزي *" : "Name English *"}>
        <input className={styles.inp} value={f.nameEn}
          onChange={e => s("nameEn", e.target.value)} />
      </Field>
      <Field label={isAr ? "الأيقونة (إيموجي)" : "Icon (emoji)"}>
        <input className={styles.inp} value={f.icon} maxLength={4}
          onChange={e => s("icon", e.target.value)}
          style={{ fontSize: "1.4rem", textAlign: "center" }} />
      </Field>
      <Field label={isAr ? "الوصف" : "Description"}>
        <textarea className={styles.inp} rows={3} value={f.description}
          onChange={e => s("description", e.target.value)} />
      </Field>
      <div className={styles.formActions}>
        <button className={styles.btnGhost} type="button" onClick={onCancel}>
          {isAr ? "إلغاء" : "Cancel"}
        </button>
        <button className={styles.btnPrimary} type="button" disabled={busy} onClick={() => onSave(f)}>
          {busy ? "…" : (isAr ? "💾 حفظ" : "💾 Save")}
        </button>
      </div>
    </div>
  );
}

function SpecialtiesTab({ isAr }) {
  const [specialties, setSpecialties] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [busy,        setBusy]        = useState(false);
  const [err,         setErr]         = useState(null);
  const [modal,       setModal]       = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setErr(null);
    try { setSpecialties(await getAllSpecialties()); }
    catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async (form) => {
    setBusy(true); setErr(null);
    try {
      if (modal.type === "add") await createSpecialty(form);
      else                      await updateSpecialty(modal.item.id, form);
      setModal(null); await load();
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  const handleDelete = async () => {
    setBusy(true); setErr(null);
    try {
      await deleteSpecialty(modal.item.id);
      setModal(null); await load();
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  if (loading) return <div className={styles.loaderWrap}><Spinner /></div>;

  return (
    <div className={styles.crudWrap}>
      {/* Header */}
      <div className={styles.crudHeader}>
        <h2 className={styles.crudTitle}>
          🏥 {isAr ? "إدارة التخصصات / العيادات" : "Manage Specialties / Clinics"}
          <span className={styles.badge}>{specialties.length}</span>
        </h2>
        <button className={styles.btnPrimary} onClick={() => { setErr(null); setModal({ type: "add" }); }}>
          + {isAr ? "إضافة تخصص" : "Add Specialty"}
        </button>
      </div>

      <ErrBanner msg={err} />

      {/* Cards Grid */}
      {specialties.length === 0 ? (
        <p className={styles.emptyRow}>{isAr ? "لا توجد تخصصات بعد" : "No specialties yet"}</p>
      ) : (
        <div className={styles.specsGrid}>
          {specialties.map((sp) => (
            <div key={sp.id} className={styles.specCard}>
              <div className={styles.specIconBig}>{sp.icon || "🏥"}</div>
              <div className={styles.specCardInfo}>
                <p className={styles.specCardName}>
                  {isAr ? sp.name : (sp.nameEn || sp.name)}
                </p>
                {sp.description && (
                  <p className={styles.specCardDesc}>{sp.description}</p>
                )}
              </div>
              <div className={styles.specCardActions}>
                <button className={styles.btnEdit}
                  onClick={() => { setErr(null); setModal({ type: "edit", item: sp }); }}>
                  ✏️
                </button>
                <button className={styles.btnDel}
                  onClick={() => { setErr(null); setModal({ type: "del", item: sp }); }}>
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Also show as table for easier management */}
      {specialties.length > 0 && (
        <div className={styles.tableSection} style={{ marginTop: 24 }}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr>
                <th>#</th>
                <th>{isAr ? "الأيقونة" : "Icon"}</th>
                <th>{isAr ? "الاسم بالعربي" : "Arabic Name"}</th>
                <th>{isAr ? "الاسم بالإنجليزي" : "English Name"}</th>
                <th>{isAr ? "الوصف" : "Description"}</th>
                <th>{isAr ? "إجراءات" : "Actions"}</th>
              </tr></thead>
              <tbody>
                {specialties.map((sp, i) => (
                  <tr key={sp.id}>
                    <td className={styles.tdNum}>{i + 1}</td>
                    <td style={{ fontSize: "1.4rem", textAlign: "center" }}>{sp.icon}</td>
                    <td className={styles.personName}>{sp.name}</td>
                    <td>{sp.nameEn}</td>
                    <td className={styles.personSub} style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis" }}>
                      {sp.description || "—"}
                    </td>
                    <td>
                      <div className={styles.actionsCell}>
                        <button className={styles.btnEdit}
                          onClick={() => { setErr(null); setModal({ type: "edit", item: sp }); }}>
                          ✏️ {isAr ? "تعديل" : "Edit"}
                        </button>
                        <button className={styles.btnDel}
                          onClick={() => { setErr(null); setModal({ type: "del", item: sp }); }}>
                          🗑 {isAr ? "حذف" : "Del"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD / EDIT Modal */}
      <AdminModal
        open={modal?.type === "add" || modal?.type === "edit"}
        onClose={() => setModal(null)}
        title={modal?.type === "add"
          ? (isAr ? "➕ إضافة تخصص جديد" : "➕ Add New Specialty")
          : (isAr ? "✏️ تعديل التخصص" : "✏️ Edit Specialty")}>
        <SpecialtyForm
          init={modal?.item ?? {}}
          onSave={handleSave}
          onCancel={() => setModal(null)}
          isAr={isAr}
          busy={busy}
        />
        <ErrBanner msg={err} />
      </AdminModal>

      {/* DELETE Modal */}
      <AdminModal
        open={modal?.type === "del"}
        onClose={() => setModal(null)}
        title={isAr ? "🗑 تأكيد الحذف" : "🗑 Confirm Delete"}>
        <p className={styles.confirmText}>
          {isAr
            ? `هل أنت متأكد من حذف التخصص "${modal?.item?.name}"؟`
            : `Delete specialty "${modal?.item?.nameEn || modal?.item?.name}"?`}
        </p>
        <div className={styles.formActions}>
          <button className={styles.btnGhost} onClick={() => setModal(null)}>
            {isAr ? "إلغاء" : "Cancel"}
          </button>
          <button className={styles.btnRed} disabled={busy} onClick={handleDelete}>
            {busy ? "…" : (isAr ? "نعم، احذف" : "Yes, Delete")}
          </button>
        </div>
        <ErrBanner msg={err} />
      </AdminModal>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   OVERVIEW TAB (الصفحة الرئيسية للداشبورد — إحصائيات + مواعيد)
────────────────────────────────────────────────────────────── */
function OverviewTab({ isAr }) {
  const [doctors,      setDoctors]      = useState([]);
  const [specialties,  setSpecialties]  = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [activeTab,    setActiveTab]    = useState("appointments");

  useEffect(() => {
    Promise.all([
      getAllDoctors(),
      getAllSpecialties(),
      apiFetch("/api/Appointments/All").catch(() => []),
    ])
    .then(([docs, specs, appts]) => {
      setDoctors(docs);
      setSpecialties(specs);
      setAppointments(Array.isArray(appts) ? appts : []);
    })
    .catch(() => {})
    .finally(() => setLoading(false));
  }, []);

  const getSpecLabel = (d) => {
    if (d.specialty) return isAr ? (d.specialty.name || "") : (d.specialty.nameEn || "");
    const sp = specialties.find(s => s.id === d.specialtyId);
    return sp ? (isAr ? sp.name : sp.nameEn) : "—";
  };

  const apptStatus = (a) => {
    //const k = (a.status || "").toLowerCase();
    const k = ((a.status ?? "") + "").toLowerCase();
    if (k === "confirmed") return { label: isAr ? "مؤكد"  : "Confirmed", cls: styles.stConfirmed };
    if (k === "cancelled") return { label: isAr ? "ملغي"  : "Cancelled", cls: styles.stCancelled };
    return                        { label: isAr ? "مكتمل" : "Completed", cls: styles.stCompleted };
  };

  const stats = [
    { icon: "👥", ar: "المرضى",    en: "Patients",     v: appointments.length || "—", c: "blue"   },
    { icon: "👨‍⚕️", ar: "الأطباء",   en: "Doctors",      v: doctors.length      || "—", c: "cyan"   },
    { icon: "🏥",  ar: "التخصصات", en: "Specialties",  v: specialties.length  || "—", c: "purple" },
    { icon: "📅",  ar: "المواعيد", en: "Appointments", v: appointments.length || "—", c: "green"  },
  ];

  if (loading) return <Spinner />;

  return (
    <>
      {/* Stats */}
      <div className={styles.statsGrid}>
        {stats.map(s => (
          <div key={s.ar} className={`${styles.statCard} ${styles["stat" + s.c]}`}>
            <div className={styles.statTop}>
              <span className={styles.statIcon}>{s.icon}</span>
            </div>
            <p className={styles.statVal}>{s.v}</p>
            <p className={styles.statLabel}>{isAr ? s.ar : s.en}</p>
          </div>
        ))}
      </div>

      {/* Tables */}
      <div className={styles.tableSection}>
        <div className={styles.tableTabs}>
          <button
            className={`${styles.tableTab} ${activeTab === "appointments" ? styles.tableTabActive : ""}`}
            onClick={() => setActiveTab("appointments")}>
            📅 {isAr ? "المواعيد" : "Appointments"}
          </button>
          <button
            className={`${styles.tableTab} ${activeTab === "doctors" ? styles.tableTabActive : ""}`}
            onClick={() => setActiveTab("doctors")}>
            👨‍⚕️ {isAr ? "الأطباء" : "Doctors"}
          </button>
        </div>

        {activeTab === "appointments" && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr>
                <th>{isAr ? "المريض"  : "Patient"}</th>
                <th>{isAr ? "الطبيب"  : "Doctor"}</th>
                <th>{isAr ? "التاريخ" : "Date"}</th>
                <th>{isAr ? "الوقت"   : "Time"}</th>
                <th>{isAr ? "الحالة"  : "Status"}</th>
              </tr></thead>
              <tbody>
                {appointments.length === 0 && (
                  <tr><td colSpan={5} className={styles.emptyRow}>
                    {isAr ? "لا توجد مواعيد" : "No appointments yet"}
                  </td></tr>
                )}
                {appointments.slice(0, 15).map(a => {
                  const { label, cls } = apptStatus(a);
                  return (
                    <tr key={a.id ?? a.Id}>
                      <td>
                        <div className={styles.tdPerson}>
                          <div className={styles.miniAvatar}>
                            {(a.patientName || a.PatientName || "؟")[0]}
                          </div>
                          {a.patientName ?? a.PatientName ?? "—"}
                        </div>
                      </td>
                      <td>{a.doctorName ?? a.DoctorName ?? "—"}</td>
                      <td>{(a.appointmentDate ?? a.AppointmentDate ?? "").slice(0, 10)}</td>
                      <td dir="ltr">{a.timeSlot ?? a.TimeSlot ?? "—"}</td>
                      <td><span className={`${styles.statusBadge} ${cls}`}>{label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "doctors" && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr>
                <th>{isAr ? "الطبيب"  : "Doctor"}</th>
                <th>{isAr ? "التخصص"  : "Specialty"}</th>
                <th>{isAr ? "الخبرة"  : "Exp"}</th>
                <th>{isAr ? "التقييم" : "Rating"}</th>
                <th>{isAr ? "الحالة"  : "Status"}</th>
                <th>{isAr ? "إجراء"   : "Action"}</th>
              </tr></thead>
              <tbody>
                {doctors.map(d => (
                  <tr key={d.id}>
                    <td>
                      <div className={styles.tdPerson}>
                        <div className={`${styles.miniAvatar} ${styles.miniAvatarDoc}`}>
                          {((isAr ? d.name : (d.nameEn || d.name)) || "?")[0].toUpperCase()}
                        </div>
                        {isAr ? d.name : (d.nameEn || d.name)}
                      </div>
                    </td>
                    <td className={styles.tdSpec}>{getSpecLabel(d)}</td>
                    <td>{d.exp} {isAr ? "سنة" : "yrs"}</td>
                    <td>⭐ {d.rating}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${d.available ? styles.stConfirmed : styles.stCancelled}`}>
                        {d.available ? (isAr ? "نشط" : "Active") : (isAr ? "غير متاح" : "Unavailable")}
                      </span>
                    </td>
                    <td>
                      <Link to={`/schedule/${d.id}`} className={styles.actionBtn}>
                        {isAr ? "عرض" : "View"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

/* ──────────────────────────────────────────────────────────────
   MAIN DASHBOARD COMPONENT
────────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const { i18n }        = useTranslation();
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const isAr = i18n.language === "ar";

  const [section, setSection] = useState("overview");

  const navItems = [
    { key: "overview",    icon: "📊", ar: "نظرة عامة",       en: "Overview"    },
    { key: "doctors",     icon: "👨‍⚕️", ar: "إدارة الأطباء",   en: "Doctors"     },
    { key: "specialties", icon: "🏥",  ar: "إدارة التخصصات",  en: "Specialties" },
  ];

  const titles = {
    overview:    { ar: "لوحة التحكم",       en: "Dashboard"           },
    doctors:     { ar: "إدارة الأطباء",     en: "Manage Doctors"      },
    specialties: { ar: "إدارة التخصصات",   en: "Manage Specialties"  },
  };

  return (
    <div className={styles.page}>

      {/* ── Sidebar ── */}
      <aside className={styles.sidebar}>
        <div className={styles.sbTop}>

          {/* Logo */}
          <div className={styles.sbLogo}>
            <svg viewBox="0 0 44 44" fill="none" width="36" height="36">
              <rect x="13" y="4"  width="18" height="36" rx="5" fill="url(#lg)"/>
              <rect x="4"  y="13" width="36" height="18" rx="5" fill="url(#lg)"/>
              <defs>
                <linearGradient id="lg" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#4d8ef5"/>
                  <stop offset="1" stopColor="#22d3ee"/>
                </linearGradient>
              </defs>
            </svg>
            <span className={styles.sbLogoText}>Shifa</span>
          </div>

          {/* Nav */}
          <nav className={styles.sbNav}>
            {navItems.map(item => (
              <button
                key={item.key}
                className={`${styles.sbLink} ${section === item.key ? styles.sbActive : ""}`}
                onClick={() => setSection(item.key)}>
                <span className={styles.sbIcon}>{item.icon}</span>
                <span>{isAr ? item.ar : item.en}</span>
              </button>
            ))}

            <div className={styles.sbDivider} />

            <Link to="/" className={styles.sbLink}>
              <span className={styles.sbIcon}>🌐</span>
              <span>{isAr ? "عرض الموقع" : "View Site"}</span>
            </Link>
          </nav>
        </div>

        {/* User + Logout */}
        <div className={styles.sbBottom}>
          <div className={styles.sbUser}>
            <div className={styles.sbAvatar}>{(user?.name || "A")[0].toUpperCase()}</div>
            <div className={styles.sbUserInfo}>
              <p className={styles.sbUserName}>{user?.name || "Admin"}</p>
              <p className={styles.sbUserRole}>{isAr ? "مدير النظام" : "System Admin"}</p>
            </div>
          </div>
          <button
            className={styles.sbLogout}
            onClick={() => { logout(); navigate("/login"); }}
            title={isAr ? "تسجيل الخروج" : "Logout"}>
            🚪
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className={styles.main}>

        {/* Top Bar */}
        <div className={styles.topBar}>
          <div>
            <h1 className={styles.pageTitle}>
              {isAr ? titles[section].ar : titles[section].en}
            </h1>
            <p className={styles.pageDate}>
              {new Date().toLocaleDateString(
                isAr ? "ar-SA" : "en-US",
                { weekday: "long", year: "numeric", month: "long", day: "numeric" }
              )}
            </p>
          </div>
        </div>

        {/* Tab Content */}
        {section === "overview"    && <OverviewTab    isAr={isAr} />}
        {section === "doctors"     && <DoctorsTab     isAr={isAr} />}
        {section === "specialties" && <SpecialtiesTab isAr={isAr} />}
      </main>
    </div>
  );
}

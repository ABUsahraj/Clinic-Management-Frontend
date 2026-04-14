/**
 * ============================================================
 * صفحة تسجيل الدخول — Login.jsx
 * ============================================================
 * تسجيل الدخول عبر API فقط: POST /api/Auth/Login
 * Admin يُوجَّه للداشبورد، Patient للرئيسية
 * 📌 لتعديل التصميم → Login.module.css
 * ============================================================
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo/Logo";
import LangToggle from "../../components/LangToggle/LangToggle";
import ThemeToggle from "../../components/ThemeToggle/ThemeToggle";
import styles from "./Login.module.css";

const schema = (t) => z.object({
  email:    z.string().min(1, t("emailRequired")).email(t("emailInvalid")),
  password: z.string().min(1, t("passwordRequired")).min(6, t("passwordMin")),
});

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema(t)),
    defaultValues: { email: "", password: "" },
  });

  // 📌 تسجيل الدخول — POST /api/Auth/Login
  const onSubmit = async (data) => {
    try {
      const user = await login(data);
      toast.success("🎉 " + t("login"));
      // Admin → الداشبورد | Patient → الرئيسية
      const roles = user?.roles ?? [];
      const isAdmin = Array.isArray(roles) ? roles.includes("Admin") : roles === "Admin";
      navigate(isAdmin ? "/dashboard" : "/");
    } catch (err) {
      toast.error(err.message || t("emailInvalid"));
    }
  };

  return (
    <div className={styles.page}>
      {/* اللوحة اليسرى */}
      <div className={styles.leftPanel}>
        <div className={styles.leftContent}>
          <div className={styles.leftLogo}><Logo size="md" light /></div>
          <h2 className={styles.leftTitle}>
            {"احجز موعدك الطبي بكل سهولة وأمان"}
          </h2>
          <p className={styles.leftDesc}>{t("heroSub")}</p>
          <div className={styles.leftStats}>
            {[["50+", t("heroStats1")], ["10K+", t("heroStats2")], ["15+", t("heroStats3")]].map(([n, l]) => (
              <div key={l} className={styles.lStat}>
                <span className={styles.lStatN}>{n}</span>
                <span className={styles.lStatL}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* اللوحة اليمنى */}
      <div className={styles.rightPanel}>
        <div className={styles.topBar}>
          <Link to="/" className={styles.backBtn}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6"/>
            </svg>
            {t("navHome")}
          </Link>
          <div className={styles.topControls}><LangToggle /><ThemeToggle /></div>
        </div>

        <div className={styles.formWrap}>
          <div className={styles.formHead}>
            <h1 className={styles.formTitle}>{t("login")}</h1>
            <p className={styles.formSub}>{t("loginSubtitle")}</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
            {/* البريد الإلكتروني */}
            <div className={styles.field}>
              <label className={styles.label}>{t("email")}</label>
              <div className={`${styles.inputBox} ${errors.email ? styles.inputErr : ""}`}>
                <svg className={styles.iIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input {...register("email")} type="email" dir="ltr"
                  placeholder={t("emailPh")} className={styles.input} autoComplete="email"/>
              </div>
              {errors.email && <p className={styles.err}>{errors.email.message}</p>}
            </div>

            {/* كلمة المرور */}
            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label className={styles.label}>{t("password")}</label>
                <button type="button" className={styles.forgotBtn}>{t("forgotPassword")}</button>
              </div>
              <div className={`${styles.inputBox} ${errors.password ? styles.inputErr : ""}`}>
                <svg className={styles.iIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
                <input {...register("password")} type={showPass ? "text" : "password"} dir="ltr"
                  placeholder={t("passwordPh")} className={styles.input} autoComplete="current-password"/>
                <button type="button" className={styles.eyeBtn} onClick={() => setShowPass(p => !p)}>
                  {showPass
                    ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
              {errors.password && <p className={styles.err}>{errors.password.message}</p>}
            </div>

            {/* زر الدخول */}
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? t("loggingIn") : t("loginBtn2")}
            </button>
          </form>

          <p className={styles.switchHint}>
            {t("noAccount")}{" "}
            <Link to="/register" className={styles.switchLink}>{t("register")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

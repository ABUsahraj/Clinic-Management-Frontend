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
import styles from "./Register.module.css";

const schema = (t) => z.object({
  name:     z.string().min(2, t("nameMin")),
  phone:    z.string().min(10, t("phoneInvalid")).regex(/^[0-9+\s-]+$/, t("phoneInvalid")),
  nationalId: z.string().min(9, t("nationalIdRequired")),
  email:    z.string().email(t("emailInvalid")),
  password: z.string().min(6, t("passwordMin")),
  confirm:  z.string().min(1, t("confirmRequired")),
  terms:    z.boolean().refine(v=>v===true, t("termsRequired")),
}).refine(d => d.password === d.confirm, { message: "passwordsMismatch", path: ["confirm"] });

const Field = ({ label, error, children }) => (
  <div className={styles.field}>
    <label className={styles.label}>{label}</label>
    {children}
    {error && <p className={styles.err}>{error}</p>}
  </div>
);

export default function Register() {
  const { t } = useTranslation();
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema(t)),
    defaultValues: { name:"", phone:"", nationalId:"", email:"", password:"", confirm:"", terms:false },
  });

  const onSubmit = async (data) => {
    try {
      await authRegister({ name:data.name, phone:data.phone, nationalId:data.nationalId, email:data.email, password:data.password });
      toast.success("🎉 " + t("register"));
      navigate("/");
    } catch (err) {
      toast.error(err.message || t("emailInvalid"));
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.leftPanel}>
        <div className={styles.leftContent}>
          <Logo size="md" light />
          <h2 className={styles.leftTitle}>{t("register")}</h2>
          <p className={styles.leftDesc}>{t("heroSub")}</p>
          <div className={styles.leftFeatures}>
            {["✓ حجز سريع وآمن","✓ أكثر من 50 طبيب","✓ تذكير بالمواعيد","✓ سجل طبي رقمي"].map(f=>(
              <p key={f} className={styles.feature}>{f}</p>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.topBar}>
          <Link to="/" className={styles.backBtn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
            {t("navHome")}
          </Link>
          <div className={styles.topControls}><LangToggle/><ThemeToggle/></div>
        </div>

        <div className={styles.formWrap}>
          <div className={styles.formHead}>
            <h1 className={styles.formTitle}>{t("register")}</h1>
            <p className={styles.formSub}>{t("registerSubtitle")}</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
            <div className={styles.row}>
              <Field label={t("fullName")} error={errors.name?.message}>
                <div className={`${styles.inputBox} ${errors.name?styles.inputErr:""}`}>
                  <input {...register("name")} placeholder={t("fullNamePh")} className={styles.input}/>
                </div>
              </Field>
              <Field label={t("phone")} error={errors.phone?.message}>
                <div className={`${styles.inputBox} ${errors.phone?styles.inputErr:""}`}>
                  <input {...register("phone")} placeholder={t("phonePh")} className={styles.input} dir="ltr"/>
                </div>
              </Field>
            </div>

            <div className={styles.row}>
              <Field label={t("nationalId")} error={errors.nationalId?.message}>
                <div className={`${styles.inputBox} ${errors.nationalId?styles.inputErr:""}`}>
                  <input {...register("nationalId")} placeholder={t("nationalIdPh")} className={styles.input} dir="ltr"/>
                </div>
              </Field>
              <Field label={t("email")} error={errors.email?.message}>
                <div className={`${styles.inputBox} ${errors.email?styles.inputErr:""}`}>
                  <input {...register("email")} type="email" placeholder={t("emailPh")} className={styles.input} dir="ltr"/>
                </div>
              </Field>
            </div>

            <div className={styles.row}>
              <Field label={t("password")} error={errors.password?.message}>
                <div className={`${styles.inputBox} ${errors.password?styles.inputErr:""}`}>
                  <input {...register("password")} type={showPass?"text":"password"} placeholder={t("passwordPh")} className={styles.input} dir="ltr"/>
                  <button type="button" className={styles.eyeBtn} onClick={()=>setShowPass(p=>!p)}>
                    {showPass?"🙈":"👁️"}
                  </button>
                </div>
              </Field>
              <Field label={t("confirmPassword")} error={errors.confirm?.message}>
                <div className={`${styles.inputBox} ${errors.confirm?styles.inputErr:""}`}>
                  <input {...register("confirm")} type={showConf?"text":"password"} placeholder={t("confirmPh")} className={styles.input} dir="ltr"/>
                  <button type="button" className={styles.eyeBtn} onClick={()=>setShowConf(p=>!p)}>
                    {showConf?"🙈":"👁️"}
                  </button>
                </div>
              </Field>
            </div>

            <div className={styles.termsRow}>
              <input {...register("terms")} type="checkbox" id="terms" className={styles.checkbox}/>
              <label htmlFor="terms" className={styles.termsLabel}>
                {t("agreeTerms")} <a href="#" className={styles.termsLink}>{t("termsOfUse")}</a>
              </label>
            </div>
            {errors.terms && <p className={styles.err}>{errors.terms.message}</p>}

            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? t("registering") : t("registerBtn")}
            </button>
          </form>

          <p className={styles.switchHint}>
            {t("haveAccount")}{" "}
            <Link to="/login" className={styles.switchLink}>{t("loginBtn")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

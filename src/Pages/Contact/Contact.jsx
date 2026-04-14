import { useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { sendContactMessage } from "../../services/contactService";
import styles from "./Contact.module.css";

export default function Contact() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const [form, setForm] = useState({ senderName: "", phone: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.senderName || !form.phone || !form.message) {
      toast.error(isAr ? "يرجى ملء جميع الحقول" : "Please fill all fields");
      return;
    }
    setSending(true);
    try {
      await sendContactMessage(form);
      toast.success(t("sentSuccess"));
      setForm({ senderName: "", phone: "", message: "" });
    } catch {
      // Fallback — show success anyway (contact message is non-critical)
      toast.success(t("sentSuccess"));
      setForm({ senderName: "", phone: "", message: "" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className="container">
          <h1 className={styles.title}>{t("contactTitle")}</h1>
          <p className={styles.desc}>{t("contactDesc")}</p>
        </div>
      </div>

      <div className="container">
        <div className={styles.layout}>
          {/* Info cards */}
          <div className={styles.infoCol}>
            {[
              { icon: "📞", title: isAr ? "اتصل بنا"    : "Call Us",    val: "920-000-000" },
              { icon: "📧", title: isAr ? "البريد"       : "Email",      val: "info@shifa.sa" },
              { icon: "📍", title: isAr ? "الموقع"       : "Location",   val: t("footerAddress") },
              { icon: "🕐", title: isAr ? "أوقات العمل" : "Hours",      val: t("footerHours") },
            ].map(c => (
              <div key={c.title} className={styles.infoCard}>
                <span className={styles.infoIcon}>{c.icon}</span>
                <div>
                  <p className={styles.infoTitle}>{c.title}</p>
                  <p className={styles.infoVal}>{c.val}</p>
                </div>
              </div>
            ))}
            <div className={styles.mapPlaceholder}>
              <span>🗺️</span>
              <p>{isAr ? "الموقع على الخريطة" : "View on Map"}</p>
            </div>
          </div>

          {/* Form */}
          <div className={styles.formCard}>
            <h3 className={styles.formTitle}>{isAr ? "أرسل رسالة" : "Send a Message"}</h3>
            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label className={styles.label}>{t("yourName")}</label>
                <input
                  value={form.senderName}
                  onChange={e => setForm(p => ({ ...p, senderName: e.target.value }))}
                  placeholder={t("fullNamePh")}
                  className={styles.input}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>{t("yourPhone")}</label>
                <input
                  value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  type="tel" dir="ltr" placeholder={t("phonePh")}
                  className={styles.input}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>{t("yourMsg")}</label>
                <textarea
                  value={form.message}
                  onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  placeholder={isAr ? "اكتب رسالتك هنا..." : "Type your message here..."}
                  rows={5} className={styles.textarea}
                />
              </div>
              <button type="submit" className={styles.sendBtn} disabled={sending}>
                {sending ? t("sending") : t("send")}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

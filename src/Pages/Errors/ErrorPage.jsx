import { useNavigate, useRouteError, isRouteErrorResponse } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styles from "./ErrorPage.module.css";

// Error config
const ERROR_CONFIG = {
  404: {
    icon:    "🔍",
    codeAr:  "404",
    titleAr: "الصفحة غير موجودة",
    descAr:  "عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
    titleEn: "Page Not Found",
    descEn:  "Sorry, the page you're looking for doesn't exist or has been moved.",
    color:   "#4d8ef5",
  },
  403: {
    icon:    "🔒",
    codeAr:  "403",
    titleAr: "غير مصرح بالدخول",
    descAr:  "ليس لديك صلاحية للوصول إلى هذه الصفحة.",
    titleEn: "Access Denied",
    descEn:  "You don't have permission to access this page.",
    color:   "#f59e0b",
  },
  500: {
    icon:    "⚙️",
    codeAr:  "500",
    titleAr: "خطأ في الخادم",
    descAr:  "حدث خطأ داخلي في الخادم. يرجى المحاولة مرة أخرى لاحقاً.",
    titleEn: "Server Error",
    descEn:  "An internal server error occurred. Please try again later.",
    color:   "#ef4444",
  },
};

// Standalone component — can be used as <NotFound />, <Forbidden />, <ServerError />
export const ErrorPage = ({ code = 404 }) => {
  const { i18n } = useTranslation();
  const navigate  = useNavigate();
  const isAr      = i18n.language === "ar";
  const cfg       = ERROR_CONFIG[code] || ERROR_CONFIG[404];

  return (
    <div className={styles.page}>
      <div className={styles.bg}>
        <div className={styles.blob1} style={{ "--blob-color": cfg.color }}/>
        <div className={styles.blob2} style={{ "--blob-color": cfg.color }}/>
      </div>

      <div className={styles.card}>
        {/* Code */}
        <div className={styles.codeWrap} style={{ "--err-color": cfg.color }}>
          <span className={styles.code}>{cfg.codeAr}</span>
        </div>

        {/* Icon */}
        <div className={styles.icon}>{cfg.icon}</div>

        {/* Title */}
        <h1 className={styles.title}>{isAr ? cfg.titleAr : cfg.titleEn}</h1>

        {/* Desc */}
        <p className={styles.desc}>{isAr ? cfg.descAr : cfg.descEn}</p>

        {/* Actions */}
        <div className={styles.actions}>
          <button className={styles.homeBtn} onClick={() => navigate("/")}>
            🏠 {isAr ? "الرئيسية" : "Go Home"}
          </button>
          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            ← {isAr ? "رجوع" : "Go Back"}
          </button>
        </div>

        {/* Help links */}
        <div className={styles.links}>
          <span className={styles.linksLabel}>{isAr ? "روابط مفيدة:" : "Helpful links:"}</span>
          {[
            { to:"/doctors",  labelAr:"الأطباء",  labelEn:"Doctors"  },
            { to:"/clinics",  labelAr:"العيادات", labelEn:"Clinics"  },
            { to:"/contact",  labelAr:"تواصل معنا",labelEn:"Contact" },
          ].map(l => (
            <button key={l.to} className={styles.helpLink} onClick={() => navigate(l.to)}>
              {isAr ? l.labelAr : l.labelEn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Route error boundary — used by React Router's errorElement
export const RouteErrorBoundary = () => {
  const error = useRouteError();
  let code = 404;
  if (isRouteErrorResponse(error)) {
    if (error.status === 403) code = 403;
    else if (error.status === 500) code = 500;
    else code = 404;
  }
  return <ErrorPage code={code} />;
};

// Named exports for direct use
export const NotFound     = () => <ErrorPage code={404} />;
export const Forbidden    = () => <ErrorPage code={403} />;
export const ServerError  = () => <ErrorPage code={500} />;

export default ErrorPage;

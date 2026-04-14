import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import Logo from "../Logo/Logo";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import LangToggle from "../LangToggle/LangToggle";
import styles from "./Navbar.module.css";

const Navbar = () => {
  const { t } = useTranslation();
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const links = [
    { to: "/",        label: t("navHome")    },
    { to: "/clinics", label: t("navClinics") },
    { to: "/doctors", label: t("navDoctors") },
    { to: "/about",   label: t("navAbout")   },
    { to: "/contact", label: t("navContact") },
  ];

  const isActive = (to) => to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setDropOpen(false);
    setMenuOpen(false);
  };

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <div className="container">
          <div className={styles.inner}>
            <Link to="/" className={styles.logoLink}><Logo size="sm" /></Link>

            {/* Desktop links */}
            <div className={styles.links}>
              {links.map(l => (
                <Link key={l.to} to={l.to}
                  className={`${styles.link} ${isActive(l.to) ? styles.active : ""}`}>
                  {l.label}
                </Link>
              ))}
            </div>

            {/* Right controls */}
            <div className={styles.right}>
              <LangToggle />
              <ThemeToggle />

              {isLoggedIn ? (
                <div className={styles.userMenu}>
                  <button className={styles.avatarBtn} onClick={() => setDropOpen(p => !p)}>
                    <span className={styles.avatarCircle}>{(user?.name || "U")[0].toUpperCase()}</span>
                    <span className={styles.userName}>{user?.name}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </button>
                  {dropOpen && (
                    <div className={styles.drop}>
                      {isAdmin && (
                        <Link to="/dashboard" className={`${styles.dropItem} ${styles.dropAdmin}`}
                          onClick={() => setDropOpen(false)}>
                          📊 {t && "لوحة التحكم" || "Dashboard"}
                        </Link>
                      )}
                      <Link to="/profile" className={styles.dropItem} onClick={() => setDropOpen(false)}>
                        👤 {t("myProfile")}
                      </Link>
                      <Link to="/appointments" className={styles.dropItem} onClick={() => setDropOpen(false)}>
                        📅 {t("myAppointments")}
                      </Link>
                      <div className={styles.dropDivider} />
                      <button className={`${styles.dropItem} ${styles.dropDanger}`} onClick={handleLogout}>
                        🚪 {t("logout")}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className={styles.authBtns}>
                  <Link to="/login"    className={styles.loginBtn}>{t("loginBtn")}</Link>
                  <Link to="/register" className={styles.bookBtn}>{t("bookNowBtn")}</Link>
                </div>
              )}

              <button className={styles.burger} onClick={() => setMenuOpen(p => !p)}>
                {menuOpen
                  ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                }
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className={styles.mobileMenu}>
              {links.map(l => (
                <Link key={l.to} to={l.to}
                  className={`${styles.mobileLink} ${isActive(l.to) ? styles.mobileLinkActive : ""}`}
                  onClick={() => setMenuOpen(false)}>
                  {l.label}
                </Link>
              ))}
              <div className={styles.mobileDivider} />
              {isLoggedIn ? (
                <>
                  {isAdmin && (
                    <Link to="/dashboard" className={`${styles.mobileLink} ${styles.mobileDash}`}
                      onClick={() => setMenuOpen(false)}>
                      📊 لوحة التحكم
                    </Link>
                  )}
                  <Link to="/profile" className={styles.mobileLink} onClick={() => setMenuOpen(false)}>
                    👤 {t("myProfile")}
                  </Link>
                  <button className={`${styles.mobileLink} ${styles.mobileLogout}`} onClick={handleLogout}>
                    🚪 {t("logout")}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login"    className={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t("loginBtn")}</Link>
                  <Link to="/register" className={`${styles.mobileLink} ${styles.mobileBook}`} onClick={() => setMenuOpen(false)}>{t("bookNowBtn")}</Link>
                </>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;

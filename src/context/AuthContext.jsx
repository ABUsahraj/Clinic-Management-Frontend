/**
 * ============================================================
 * إدارة المصادقة — AuthContext.jsx
 * ============================================================
 * localStorage المسموح به: shifa_token فقط
 * 📌 لا يُخزَّن أي بيانات مستخدم في localStorage
 *    كل البيانات تأتي من JWT Token أو من الـ API
 * ============================================================
 */
import { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { loginApi, registerApi, revokeTokenApi, getProfileApi } from "../services/authService";

const AuthContext = createContext(null);

// فكّ تشفير الـ JWT واستخراج بيانات المستخدم
const decodeToken = (token) => {
  try {
    const d = jwtDecode(token);
    // تحقق إن التوكن ما انتهى
    if (d.exp && d.exp <= Math.floor(Date.now() / 1000)) return null;
    return {
      id:    d.uid,
      name:  d.name,
      email: d.email,
      roles: [ d["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ].filter(Boolean),
      //roles: Array.isArray(d.roles) ? d.roles : (d.roles ? [d.roles] : []),
    };
  } catch { return null; }
};

// هل المستخدم Admin؟
const checkAdmin = (user) => {
  if (!user) return false;
  const roles = user.roles ?? [];
  return Array.isArray(roles) ? roles.includes("Admin") : roles === "Admin";
};

export const AuthProvider = ({ children }) => {
  // عند التشغيل: اقرأ من shifa_token فقط
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("shifa_token");
    if (token) {
      const decoded = decodeToken(token);
      if (decoded) return decoded;
      // التوكن منتهي — امسحه
      localStorage.removeItem("shifa_token");
    }
    return null; // لا توجد جلسة → المستخدم غير مسجّل
  });

  // ── تسجيل الدخول — POST /api/Auth/Login ──────────────────
  const login = async (credentials) => {
    const data = await loginApi(credentials);
    // 📌 احفظ shifa_token فقط
    localStorage.setItem("shifa_token", data.token);
    const decoded = decodeToken(data.token) ?? {
      name:  data.fullName || data.username,
      email: data.email,
      roles: Array.isArray(data.roles) ? data.roles : (data.roles ? [data.roles] : []),
    };
    setUser(decoded);
    return decoded;
  };

  // ── التسجيل — POST /api/Auth/Register ────────────────────
  const register = async (formData) => {
    const data = await registerApi({
      firstName:   formData.name.split(" ")[0]  || formData.name,
      lastName:    formData.name.split(" ").slice(1).join(" ") || "—",
      username:    formData.email.split("@")[0],
      email:       formData.email,
      password:    formData.password,
      phoneNumber: formData.phone,
      nationalId:  formData.nationalId,
    });
    localStorage.setItem("shifa_token", data.token);
    const decoded = decodeToken(data.token) ?? {
      name:  data.fullName || data.username,
      email: data.email,
      roles: ["Patient"],
    };
    setUser(decoded);
    return decoded;
  };

  // ── تسجيل الخروج ─────────────────────────────────────────
  const logout = () => {
    revokeTokenApi().catch(() => {}); // silent
    // 📌 امسح shifa_token فقط
    localStorage.removeItem("shifa_token");
    setUser(null);
  };

  // ── تحديث الملف الشخصي (optimistic) ─────────────────────
  const updateProfile = (data) => {
    setUser(prev => prev ? { ...prev, ...data } : prev);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoggedIn: !!user,
      isAdmin:    checkAdmin(user),
      login,
      register,
      logout,
      updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};

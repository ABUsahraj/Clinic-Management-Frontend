/**
 * ============================================================
 * نقطة الدخول الرئيسية — App.jsx
 * ============================================================
 * 📌 لتغيير موضع الإشعارات → position في Toaster
 * 📌 لتغيير مدة الإشعارات → duration
 * 📌 لتغيير التصميم → index.css وvariables.css
 * ============================================================
 */
import { Toaster } from "react-hot-toast";
import { AuthProvider }  from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import AppRouter from "./routes/AppRouter";
import "./i18n/index.js";

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppRouter />
        {/* 📌 إشعارات النظام — تظهر في أعلى الوسط */}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            className: "shifa-toast",
          }}
        />
      </ThemeProvider>
    </AuthProvider>
  );
}

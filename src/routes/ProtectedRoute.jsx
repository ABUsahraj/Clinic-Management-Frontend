/**
 * ============================================================
 * حماية الصفحات — ProtectedRoute.jsx
 * ============================================================
 * 📌 adminOnly=true  → Admin فقط (مثل الداشبورد)
 * 📌 adminOnly=false → أي مستخدم مسجّل
 * ============================================================
 */
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ adminOnly = false }) => {
  const { isLoggedIn, isAdmin } = useAuth();

  // غير مسجّل → صفحة تسجيل الدخول
  if (!isLoggedIn) return <Navigate to="/login" replace />;

  // مسجّل لكن ليس Admin والصفحة تتطلب Admin → 403
  if (adminOnly && !isAdmin) return <Navigate to="/403" replace />;

  return <Outlet />;
};

export default ProtectedRoute;

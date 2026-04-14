/**
 * ============================================================
 * توجيه الصفحات — AppRouter.jsx
 * ============================================================
 * 📌 لإضافة صفحة جديدة: أضف Route هنا
 * 📌 adminOnly=true → Dashboard (Admin فقط)
 * ============================================================
 */
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import MainLayout     from "../layouts/MainLayout/MainLayout";
import Dashboard      from "../Pages/Dashboard/Dashboard";
import Home           from "../Pages/Home/Home";
import Login          from "../Pages/Login/Login";
import Register       from "../Pages/Register/Register";
import Clinics        from "../Pages/Clinics/Clinics";
import Doctors        from "../Pages/Doctors/Doctors";
import Schedule       from "../Pages/Schedule/Schedule";
import Profile        from "../Pages/Profile/Profile";
import Contact        from "../Pages/Contact/Contact";
import About          from "../Pages/About/About";
import { NotFound, Forbidden, ServerError } from "../Pages/Errors/ErrorPage";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>

        {/* 🔒 الداشبورد — Admin فقط */}
        <Route element={<ProtectedRoute adminOnly={true} />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        {/* ── صفحات الأخطاء المستقلة ── */}
        <Route path="/403" element={<Forbidden />} />
        <Route path="/500" element={<ServerError />} />

        {/* ── الموقع الرئيسي ── */}
        <Route element={<MainLayout />}>
          <Route path="/"           element={<Home />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/register"   element={<Register />} />
          <Route path="/clinics"    element={<Clinics />} />
          <Route path="/clinics/:id" element={<Clinics />} />
          <Route path="/doctors"    element={<Doctors />} />
          <Route path="/contact"    element={<Contact />} />
          <Route path="/about"      element={<About />} />
          <Route path="/schedule/:id" element={<Schedule />} />

          {/* 🔒 الملف الشخصي — أي مستخدم مسجّل */}
          <Route element={<ProtectedRoute adminOnly={false} />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* 404 — أي رابط غير موجود */}
          <Route path="*" element={<NotFound />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

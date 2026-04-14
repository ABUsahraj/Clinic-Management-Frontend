/**
 * ============================================================
 * Admin Service — adminService.js
 * ============================================================
 * CRUD كامل للأطباء والتخصصات — للأدمن فقط
 * جميع الطلبات تمر عبر apiFetch التي تضيف JWT تلقائياً
 * ============================================================
 */
import { apiFetch } from "./api";
import { normalizeDoctor, normalizeSpecialty } from "./appointmentService";

// ══════════════════════════════════════════════════════════════
// DOCTORS CRUD
// ══════════════════════════════════════════════════════════════

// GET /api/Doctors
export const getAllDoctors = () =>
  apiFetch("/api/Doctors")
    .then(data => Array.isArray(data) ? data.map(normalizeDoctor) : []);

// POST /api/Doctors
export const createDoctor = (body) =>
  apiFetch("/api/Doctors", {
    method: "POST",
    body: JSON.stringify(body),
  });

// PUT /api/Doctors/{id}
export const updateDoctor = (id, body) =>
  apiFetch(`/api/Doctors/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });

// DELETE /api/Doctors/{id}
export const deleteDoctor = (id) =>
  apiFetch(`/api/Doctors/${id}`, { method: "DELETE" });

// ══════════════════════════════════════════════════════════════
// SPECIALTIES CRUD
// ══════════════════════════════════════════════════════════════

// GET /api/Specialties
export const getAllSpecialties = () =>
  apiFetch("/api/Specialties")
    .then(data => Array.isArray(data) ? data.map(normalizeSpecialty) : []);

// POST /api/Specialties
export const createSpecialty = (body) =>
  apiFetch("/api/Specialties", {
    method: "POST",
    body: JSON.stringify(body),
  });

// PUT /api/Specialties/{id}
export const updateSpecialty = (id, body) =>
  apiFetch(`/api/Specialties/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });

// DELETE /api/Specialties/{id}
export const deleteSpecialty = (id) =>
  apiFetch(`/api/Specialties/${id}`, { method: "DELETE" });

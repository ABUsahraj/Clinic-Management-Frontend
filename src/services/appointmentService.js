import { apiFetch } from "./api";

// تطبيع حقول الطبيب من الباك إلى ما يفهمه الفرونت
export const normalizeDoctor = (d) => ({
  id:              d.id              ?? d.Id,
  name:            d.fullName        ?? d.FullName    ?? "",
  nameEn:          d.fullNameEn      ?? d.FullNameEn  ?? "",
  bio:             d.bio             ?? d.Bio         ?? "",
  bioEn:           d.bioEn           ?? d.BioEn       ?? d.bio ?? d.Bio ?? "",
  specialtyId:     d.specialtyId     ?? d.SpecialtyId ?? d.specialty?.id ?? 0,
  specialty:       d.specialty       ?? d.Specialty   ?? null,
  exp:             d.experienceYears ?? d.ExperienceYears ?? 0,
  rating:          d.rating          ?? d.Rating      ?? 4.5,
  consultationFee: d.consultationFee ?? d.ConsultationFee ?? 0,
  available:       d.isAvailable     ?? d.IsAvailable ?? true,
  slots: Array.isArray(d.slots)
    ? d.slots
    : ((d.availableSlots ?? d.AvailableSlots ?? "")
        .split(",").map(s => s.trim()).filter(Boolean)),
});

export const normalizeSpecialty = (s) => ({
  id:    s.id    ?? s.Id,
  name:  s.name  ?? s.Name  ?? "",
  nameEn:s.nameEn?? s.NameEn?? "",
  icon:  s.icon  ?? s.Icon  ?? "🏥",
  description: s.description ?? s.Description ?? "",
});

// GET /api/Specialties
export const getSpecialties = () =>
  apiFetch("/api/Specialties")
    .then(data => Array.isArray(data) ? data.map(normalizeSpecialty) : []);

// GET /api/Doctors
export const getDoctors = () =>
  apiFetch("/api/Doctors")
    .then(data => Array.isArray(data) ? data.map(normalizeDoctor) : []);

// GET /api/Doctors/BySpecialty/{id}
export const getDoctorsBySpecialty = (id) =>
  apiFetch(`/api/Doctors/BySpecialty/${id}`)
    .then(data => Array.isArray(data) ? data.map(normalizeDoctor) : []);

// GET /api/Doctors/{id}
export const getDoctorById = (id) =>
  apiFetch(`/api/Doctors/${id}`).then(normalizeDoctor);

// GET /api/Appointments/Slots
export const getAvailableSlots = (doctorId, date) =>
  apiFetch(`/api/Appointments/Slots?doctorId=${doctorId}&date=${date}`);

// POST /api/Appointments/Book
export const bookAppointment = (data) =>
  apiFetch("/api/Appointments/Book", { method: "POST", body: JSON.stringify(data) });

// GET /api/Appointments/My
export const getMyAppointments = () =>
  apiFetch("/api/Appointments/My");

// PUT /api/Appointments/{id}/Cancel
export const cancelAppointment = (id) =>
  apiFetch(`/api/Appointments/${id}/Cancel`, { method: "PUT" });

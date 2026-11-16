# Shifa: Clinic Booking (Frontend)

The React frontend of **Shifa**, a clinic appointment booking system. Patients browse
clinics and doctors, pick an available slot and manage their appointments. The data comes
live from the [Shifa ASP.NET Core API](https://github.com/ABUsahraj/Clinic-Management-Backend);
nothing is hard-coded.

## Features

- Clinics and doctors listings, doctor schedules and appointment booking
- Registration and login with JWT, plus a profile page
- Admin-only dashboard to add, edit and delete doctors and specialties
- Arabic and English UI (i18next) with a language toggle
- Light and dark themes
- Form validation with React Hook Form and Zod, and toast notifications

## Tech

React 19, Vite, React Router, React Hook Form, Zod, i18next, styled-components and
CSS Modules.

## Run it locally

You need Node.js 18+ and the backend API running.

```bash
npm install
npm run dev
```

The API address comes from `VITE_API_URL` in `.env`. Without it, the app uses
`https://localhost:7000`.

## Project layout

```
src/
  Pages/       Home, Clinics, Doctors, Schedule, Login, Register, Profile, Dashboard, ...
  components/  Reusable UI (cards, navbar, modal, toggles, ...)
  context/     Auth and theme state
  i18n/        Arabic and English strings
  services/    API client
```

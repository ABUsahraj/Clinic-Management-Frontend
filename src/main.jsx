import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

// مسح أي localStorage قديم — يُبقي فقط: shifa_token, theme, lang
const ALLOWED = ["shifa_token", "theme", "lang"];
Object.keys(localStorage).forEach(k => { if (!ALLOWED.includes(k)) localStorage.removeItem(k); });

const theme = localStorage.getItem("theme") || "light";
const lang  = localStorage.getItem("lang")  || "ar";
document.documentElement.setAttribute("data-theme", theme);
document.documentElement.dir  = lang === "ar" ? "rtl" : "ltr";
document.documentElement.lang = lang;

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);

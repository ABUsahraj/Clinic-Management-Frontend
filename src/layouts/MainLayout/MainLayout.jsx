import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import styles from "./MainLayout.module.css";

const NO_FOOTER = ["/login", "/register"];

export default function MainLayout() {
  const { pathname } = useLocation();
  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <Outlet />
      </main>
      {!NO_FOOTER.includes(pathname) && <Footer />}
    </>
  );
}

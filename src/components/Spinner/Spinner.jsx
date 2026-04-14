import styles from "./Spinner.module.css";

const Spinner = ({ size = "md" }) => (
  <div className={styles.wrap}>
    <div className={`${styles.ring} ${styles[size]}`} />
  </div>
);

export default Spinner;

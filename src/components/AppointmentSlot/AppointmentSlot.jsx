import styles from "./AppointmentSlot.module.css";

const AppointmentSlot = ({ time, isBooked, isSelected, onSelect }) => (
  <button
    disabled={isBooked}
    onClick={() => !isBooked && onSelect(time)}
    className={`${styles.slot} ${isBooked ? styles.booked : ""} ${isSelected ? styles.selected : ""}`}
  >
    {time}
    {isBooked && <span className={styles.x}>✕</span>}
  </button>
);

export default AppointmentSlot;

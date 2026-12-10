import styles from "./StatusBar.module.css";

export function StatusBar() {
  return (
    <div className={styles.bar}>
      <span className={styles.time}>16:55</span>
      <span className={styles.icons}>
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden="true">
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor" aria-hidden="true">
          <path d="M8 10.4 5.9 8.1a3 3 0 0 1 4.2 0z" />
          <path d="M8 6.6c-1.5 0-2.9.6-3.9 1.6L2.7 6.8A7.6 7.6 0 0 1 8 4.8c2 0 3.9.8 5.3 2l-1.4 1.4A5.6 5.6 0 0 0 8 6.6z" />
          <path d="M8 2.8c-2.6 0-5 1-6.8 2.7L0 4.1A11.4 11.4 0 0 1 8 1c3 0 5.9 1.2 8 3.1l-1.2 1.4A9.4 9.4 0 0 0 8 2.8z" />
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none" aria-hidden="true">
          <rect x="0.5" y="0.8" width="21" height="10.4" rx="3" stroke="currentColor" strokeOpacity="0.4" />
          <rect x="2" y="2.3" width="15" height="7.4" rx="2" fill="currentColor" />
          <path d="M23 4.2v3.6a2 2 0 0 0 0-3.6z" fill="currentColor" fillOpacity="0.5" />
        </svg>
      </span>
    </div>
  );
}

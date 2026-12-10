import styles from "./Empty.module.css";

interface EmptyProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function Empty({ title, description, action }: EmptyProps) {
  return (
    <div className={styles.empty}>
      <div className={styles.mark} />
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.desc}>{description}</p>}
      {action}
    </div>
  );
}

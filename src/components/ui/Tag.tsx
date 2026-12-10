import styles from "./Tag.module.css";

type Tone = "green" | "blue" | "orange" | "gray" | "outline";

interface TagProps {
  children: React.ReactNode;
  tone?: Tone;
}

export function Tag({ children, tone = "gray" }: TagProps) {
  return <span className={`${styles.tag} ${styles[tone]}`}>{children}</span>;
}

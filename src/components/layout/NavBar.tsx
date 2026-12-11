"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import styles from "./NavBar.module.css";

interface NavBarProps {
  title?: ReactNode;
  back?: boolean;
  right?: ReactNode;
  transparent?: boolean;
  backHref?: string;
  variant?: "default" | "reference";
}

export function NavBar({
  title,
  back = true,
  right,
  transparent = false,
  backHref,
  variant = "default",
}: NavBarProps) {
  const router = useRouter();
  const reference = variant === "reference";

  return (
    <header className={`${styles.bar} ${transparent ? styles.transparent : ""} ${reference ? styles.reference : ""}`}>
      <div className={styles.side}>
        {back &&
          (backHref ? (
            <a className={`${styles.back} ${reference ? styles.referenceBack : ""}`} href={backHref} aria-label="返回">
              <Icon name="back" size={22} />
            </a>
          ) : (
            <button className={`${styles.back} ${reference ? styles.referenceBack : ""}`} onClick={() => router.back()} aria-label="返回">
              <Icon name="back" size={22} />
            </button>
          ))}
      </div>
      <h1 className={`${styles.title} ${typeof title !== "string" ? styles.titleNode : ""}`}>{title}</h1>
      <div className={`${styles.side} ${styles.right}`}>{right}</div>
    </header>
  );
}

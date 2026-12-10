"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { NavBar } from "@/components/layout/NavBar";
import styles from "./wip.module.css";

export function WipContent() {
  const params = useSearchParams();
  const router = useRouter();
  const name = params.get("name") ?? "这个页面";
  /** 撤回入口不做交互，那张「撤回」占位页也不再展示 */
  if (name === "撤回") return null;

  return (
    <div className={styles.page}>
      <NavBar title={name} />
      <div className={styles.body}>
        <div className={styles.mark} aria-hidden="true" />
        <h2 className={styles.title}>{name}</h2>
        <p className={styles.desc}>这屏还没接入，原型里已经有了，壳子分阶段补</p>
        <button className={styles.back} type="button" onClick={() => router.back()}>
          返回上一页
        </button>
      </div>
    </div>
  );
}

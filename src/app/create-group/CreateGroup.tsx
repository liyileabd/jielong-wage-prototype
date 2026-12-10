"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { NavBar } from "@/components/layout/NavBar";
import { Icon } from "@/components/ui/Icon";
import { h } from "@/lib/nav";
import styles from "./CreateGroup.module.css";

export function CreateGroup() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [tip, setTip] = useState(false);

  const submit = () => {
    if (!name.trim()) {
      setTip(true);
      inputRef.current?.focus();
      return;
    }
    router.push(h("groups"));
  };

  return (
    <div className={styles.page}>
      <NavBar
        title="创建普通群"
        right={
          <button type="button" className={styles.iconBtn} aria-label="更多">
            <Icon name="more" size={20} />
          </button>
        }
      />

      <div className={styles.field}>
        {!name && (
          <span className={styles.ph} aria-hidden="true">
            添加群名（必填）
            <em className={styles.star}>*</em>
          </span>
        )}
        <input
          ref={inputRef}
          className={styles.input}
          value={name}
          aria-label="群名称"
          maxLength={30}
          onChange={(e) => {
            setName(e.target.value);
            if (e.target.value.trim()) setTip(false);
          }}
        />
      </div>

      <div className={styles.body}>
        <button
          type="button"
          className={`${styles.submit} ${name.trim() ? styles.submitReady : ""}`}
          onClick={submit}
        >
          创建群组
        </button>
        {tip && <p className={styles.tip}>群名不能为空</p>}
      </div>
    </div>
  );
}

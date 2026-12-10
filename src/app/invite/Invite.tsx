"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { NavBar } from "@/components/layout/NavBar";
import { Icon } from "@/components/ui/Icon";
import { groups } from "@/mocks/data";
import styles from "./Invite.module.css";

export function Invite() {
  const params = useSearchParams();
  const groupId = params.get("id") ?? "g1";
  const group = groups.find((g) => g.id === groupId) ?? groups[0];

  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const copy = () => {
    const code = group.code ?? "";
    navigator.clipboard?.writeText(code).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const share = () => {
    setShared(true);
    window.setTimeout(() => setShared(false), 2000);
  };

  return (
    <div className={styles.page}>
      <NavBar
        title="邀请加群"
        right={
          <button type="button" className={styles.iconBtn} aria-label="更多">
            <Icon name="more" size={20} />
          </button>
        }
      />

      <div className={styles.scroll}>
        <section className={styles.card}>
          <div className={styles.groupRow}>
            <span className={styles.avatar} aria-hidden="true">
              <Icon name="person" size={26} />
            </span>
            <div className={styles.groupInfo}>
              <span className={styles.name}>{group.name}</span>
              <span className={styles.meta}>
                {group.memberCount}位成员 · 群主 {group.ownerName}
              </span>
            </div>
          </div>

          <div className={styles.codeRow}>
            <span className={styles.codeLabel}>群口令</span>
            <span className={styles.code}>{group.code}</span>
            <button type="button" className={styles.copy} onClick={copy}>
              {copied ? "已复制" : "复制"}
            </button>
          </div>
        </section>

        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={share}>
            <Icon name="share" size={17} />
            分享给微信好友
          </button>
          <button type="button" className={styles.ghost} onClick={copy}>
            {copied ? "已复制群口令" : "复制群口令"}
          </button>
        </div>

        {shared && <p className={styles.toast}>原型演示：这里会拉起微信转发面板</p>}

        <section className={styles.help}>
          <p className={styles.helpTitle}>对方怎么加入</p>
          <p className={styles.helpLine}>1. 打开接龙大师，底部进入「班级 · 群组」</p>
          <p className={styles.helpLine}>2. 右上角「加入群组」，输入上面的群口令</p>
          <p className={styles.helpLine}>
            3. {group.needApproval ? "提交申请后，需管理员审核通过" : "可直接加入群组"}
          </p>
        </section>

        <p className={styles.rule}>当前邀请权限：所有人均可邀请进群</p>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { NavBar } from "@/components/layout/NavBar";
import { Icon } from "@/components/ui/Icon";
import { groups } from "@/mocks/data";
import { h } from "@/lib/nav";
import styles from "./JoinGroup.module.css";

export function JoinGroup() {
  const [q, setQ] = useState("");
  const [joined, setJoined] = useState<string[]>([]);

  const keyword = q.trim().toLowerCase();
  const result = keyword
    ? groups.filter(
        (g) =>
          g.code?.toLowerCase().includes(keyword) ||
          g.name.toLowerCase().includes(keyword),
      )
    : [];

  return (
    <div className={styles.page}>
      <NavBar
        title="加入群组"
        right={
          <button type="button" className={styles.iconBtn} aria-label="更多">
            <Icon name="more" size={20} />
          </button>
        }
      />

      <div className={styles.searchWrap}>
        <span className={styles.searchBox}>
          <Icon name="search" size={17} />
          <input
            className={styles.searchInput}
            value={q}
            placeholder="输入口令搜索"
            aria-label="输入群口令搜索"
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button
              type="button"
              className={styles.clear}
              aria-label="清空"
              onClick={() => setQ("")}
            >
              ×
            </button>
          )}
        </span>
      </div>

      <p className={styles.resultTitle}>搜索结果</p>

      <div className={styles.list}>
        {keyword && result.length === 0 && (
          <p className={styles.hint}>没有找到该口令对应的群组</p>
        )}

        {result.map((group) => {
          const isJoined = joined.includes(group.id);
          return (
            <div key={group.id} className={styles.card}>
              <span className={styles.avatar} aria-hidden="true">
                <Icon name="person" size={20} />
              </span>
              <div className={styles.info}>
                <span className={styles.name}>{group.name}</span>
                <span className={styles.meta}>
                  群口令 {group.code} · {group.memberCount}位成员
                </span>
              </div>
              {isJoined ? (
                <a href={h("group-detail", { id: group.id })} className={styles.enterBtn}>
                  进入
                </a>
              ) : (
                <button
                  type="button"
                  className={styles.joinBtn}
                  onClick={() => setJoined((prev) => [...prev, group.id])}
                >
                  加入
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

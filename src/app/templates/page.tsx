"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { templates } from "@/mocks/data";
import { h } from "@/lib/nav";
import type { TemplateCategory } from "@/types";
import styles from "./page.module.css";

const categories: { key: TemplateCategory; label: string }[] = [
  { key: "general", label: "通用" },
  { key: "k12", label: "K12" },
  { key: "college", label: "高校" },
  { key: "office", label: "职场办公" },
  { key: "store", label: "门店管理" },
];

const toneClass: Record<string, string> = {
  mint: styles.mint,
  sky: styles.sky,
  lilac: styles.lilac,
  sand: styles.sand,
  rose: styles.rose,
  teal: styles.teal,
};

export default function TemplatesPage() {
  const [cat, setCat] = useState<TemplateCategory>("general");
  const [keyword, setKeyword] = useState("");

  const list = useMemo(() => {
    const kw = keyword.trim();
    return templates.filter((t) => {
      if (kw) return t.title.includes(kw);
      return t.category === cat;
    });
  }, [cat, keyword]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>模板中心</h1>
        <div className={styles.headerIcons}>
          <button className={styles.iconBtn} type="button" aria-label="更多">
            <Icon name="more" size={22} />
          </button>
          <button className={styles.iconBtn} type="button" aria-label="设置">
            <Icon name="circle" size={23} />
          </button>
        </div>
      </header>

      <div className={styles.searchWrap}>
        <div className={styles.search}>
          <Icon name="search" size={17} className={styles.searchIcon} />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索接龙类型"
            className={styles.searchInput}
          />
        </div>
      </div>

      <div className={styles.cats}>
        {categories.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`${styles.cat} ${!keyword && cat === item.key ? styles.catActive : ""}`}
            onClick={() => {
              setKeyword("");
              setCat(item.key);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={styles.scroll}>
        {list.length === 0 ? (
          <p className={styles.empty}>没有找到相关模板</p>
        ) : (
          <div className={styles.grid}>
            {list.map((tpl) => (
              <a key={tpl.id} href={h("wip", { name: tpl.title })} className={styles.card}>
                <div className={`${styles.cover} ${toneClass[tpl.coverTone]}`}>
                  <span className={styles.coverWord}>{tpl.coverWord}</span>
                  <span className={styles.cornerTag}>{tpl.cornerLabel}</span>
                </div>
                <div className={styles.body}>
                  <p className={styles.name}>{tpl.title}</p>
                  <div className={styles.footRow}>
                    <span className={styles.views}>浏览量 {tpl.views}</span>
                    <span className={styles.useBtn}>使用</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
        <p className={styles.end}>已加载全部</p>
      </div>
    </div>
  );
}

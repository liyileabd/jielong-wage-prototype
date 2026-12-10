"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { NavBar } from "@/components/layout/NavBar";
import { Icon } from "@/components/ui/Icon";
import { ChainCard } from "@/modules/home/ChainCard";
import { AppSheet } from "@/modules/group/AppSheet";
import { FilterSheet, emptyFilter, type FilterValue } from "@/modules/group/FilterSheet";
import { chains, classes, classApps, classTools, currentUser } from "@/mocks/data";
import { h } from "@/lib/nav";
import styles from "./ClassDetail.module.css";
import tone from "@/modules/group/AppSheet.module.css";

type Tab = "all" | "mine" | "published";

const tabs: { key: Tab; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "mine", label: "我的填报" },
  { key: "published", label: "我的发布" },
];

const toolTone: Record<string, string> = {
  violet: tone.toneViolet,
  gray: tone.toneGray,
  blue: tone.toneBlue,
  sand: tone.toneSand,
};

export function ClassDetail() {
  const params = useSearchParams();
  const classId = params.get("id") ?? "cl1";
  const klass = classes.find((c) => c.id === classId) ?? classes[0];

  const [identity, setIdentity] = useState<"owner" | "member">(klass.role);
  const [tab, setTab] = useState<Tab>("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<FilterValue>(emptyFilter);

  const isTeacher = identity === "owner";
  const filterCount = filter.types.length + (filter.status === "all" ? 0 : 1);
  const list = chains
    .filter((c) => c.groupId === klass.id)
    .filter((c) => {
      if (tab === "published") return c.owner === currentUser.nickname;
      if (tab === "mine") return c.owner !== currentUser.nickname;
      return true;
    })
    .filter((c) => {
      if (filter.types.length > 0 && !filter.types.includes(c.typeName)) return false;
      if (filter.status !== "all" && c.status !== filter.status) return false;
      return true;
    });

  return (
    <div className={styles.page}>
      <NavBar
        title="班级详情"
        backHref={h("groups", { tab: "class" })}
        right={
          <button type="button" className={styles.moreBtn} aria-label="更多">
            <Icon name="more" size={20} />
          </button>
        }
      />

      <header className={styles.header}>
        <div className={styles.topRow}>
          <span className={styles.avatar} aria-hidden="true">
            <Icon name="layers" size={22} />
          </span>
          <h2 className={styles.name}>{klass.name}</h2>
          <button
            type="button"
            className={`${styles.roleBadge} ${isTeacher ? "" : styles.roleBadgeStudent}`}
            onClick={() => setIdentity(isTeacher ? "member" : "owner")}
            title="点击切换身份"
          >
            {isTeacher ? "老师" : "学生"}
          </button>
          <span className={styles.members}>
            <Icon name="users" size={13} />
            {klass.memberCount}位成员
          </span>
          <a href={h("wip", { name: "通讯录" })} className={styles.roster}>
            通讯录
            <Icon name="chevron" size={12} />
          </a>
        </div>

        {isTeacher && (
          <>
            <a href={h("wip", { name: "邀请加群" })} className={styles.invite}>
              <Icon name="plus" size={16} />
              邀请加群
            </a>

            <div className={styles.tools}>
              {classTools.map((t) => (
                <a key={t.key} href={h("wip", { name: t.label })} className={styles.tool}>
                  <span className={`${styles.toolIcon} ${toolTone[t.tone] ?? ""}`}>
                    <Icon name={t.icon} size={20} strokeWidth={1.7} />
                  </span>
                  <span className={styles.toolLabel}>{t.label}</span>
                </a>
              ))}
            </div>
          </>
        )}
      </header>

      <FilterSheet
        open={filterOpen}
        value={filter}
        onClose={() => setFilterOpen(false)}
        onConfirm={(next) => {
          setFilter(next);
          setFilterOpen(false);
        }}
      />

      <div className={styles.tabRow}>
        <div className={styles.tabs}>
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`${styles.tab} ${tab === t.key ? styles.tabActive : ""}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
          <button type="button" className={styles.tabMore}>
            更多
            <svg width="9" height="9" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M2.5 4.5 6 8l3.5-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <button
          type="button"
          className={`${styles.filter} ${filterCount > 0 || filterOpen ? styles.filterActive : ""}`}
          onClick={() => setFilterOpen((open) => !open)}
        >
          <Icon name="filter" size={14} />
          筛选{filterCount > 0 ? `·${filterCount}` : ""}
        </button>
      </div>

      <div className={styles.scroll}>
        {list.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyArt} aria-hidden="true" />
            <p className={styles.emptyText}>当前筛选下暂无班级接龙</p>
          </div>
        ) : (
          <div className={styles.list}>
            {list.map((chain) => (
              <ChainCard key={chain.id} chain={chain} from={`class:${klass.id}`} />
            ))}
            <p className={styles.end}>------ 已加载全部 ------</p>
          </div>
        )}
      </div>

      {isTeacher && !filterOpen && (
        <button
          type="button"
          className={styles.fab}
          aria-label="发起"
          onClick={() => setSheetOpen(true)}
        >
          <Icon name="plusBare" size={26} strokeWidth={2} />
        </button>
      )}

      <AppSheet
        open={sheetOpen}
        title="班级应用"
        apps={classApps}
        payrollHref={h("wage", { from: `class:${klass.id}` })}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}

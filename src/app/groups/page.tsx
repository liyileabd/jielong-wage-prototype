"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { DecisionPoint } from "@/components/decision/DecisionPoint";
import { groups, classes, currentUser } from "@/mocks/data";
import { h } from "@/lib/nav";
import type { Group, GroupFilter } from "@/types";
import styles from "./page.module.css";

const filters: { key: GroupFilter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "managed", label: "管理的" },
  { key: "joined", label: "加入的" },
];

const wip = (name: string) => h("wip", { name });

/** 创建 / 加入 两张入口卡，班级和群组共用一套样式 */
function EntryCard({
  href,
  title,
  desc,
  kind,
}: {
  href: string;
  title: string;
  desc: string;
  kind: "create" | "join";
}) {
  return (
    <a href={href} className={styles.entryCard}>
      {kind === "create" ? (
        <span className={styles.entryGlyph}>
          <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
            <rect x="3" y="4" width="34" height="5.4" rx="2.7" fill="currentColor" />
            <rect x="10.5" y="8" width="5" height="7" fill="currentColor" />
            <rect x="25" y="8" width="5" height="7" fill="currentColor" />
            <rect x="5" y="14" width="30" height="22" rx="4" fill="currentColor" />
            <rect x="10" y="20.5" width="13" height="4.4" rx="2.2" fill="#fff" />
            <rect x="10" y="27.5" width="13" height="4.4" rx="2.2" fill="#fff" />
          </svg>
          <span className={styles.entryPlus}>+</span>
        </span>
      ) : (
        <span className={styles.entryIcon}>
          <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
            <circle cx="19" cy="16.5" r="5.4" fill="#fff" />
            <rect x="11.6" y="24.4" width="15" height="8.6" rx="4.3" fill="#fff" />
          </svg>
          <span className={styles.entrySpark} aria-hidden="true">
            +
          </span>
        </span>
      )}
      <span className={styles.entryText}>
        <span className={styles.entryTitle}>{title}</span>
        <span className={styles.entryDesc}>{desc}</span>
      </span>
    </a>
  );
}

function GroupCard({ group }: { group: Group }) {
  const href =
    group.kind === "class"
      ? h("class-detail", { id: group.id })
      : h("group-detail", { id: group.id });

  const isClass = group.kind === "class";
  const inviteHref = isClass
    ? h("wip", { name: "邀请加入班级" })
    : h("invite", { id: group.id });
  const manageHref = isClass
    ? h("wip", { name: "班级管理" })
    : h("group-manage", { id: group.id });

  return (
    <div className={styles.groupCard} data-tour={group.id === "g1" ? "group-card" : undefined}>
      <a href={href} className={styles.cardLink}>
        <div className={styles.groupInfo}>
          <span className={styles.groupName}>{group.name}</span>
          <span className={styles.groupMeta}>{group.memberCount}位成员</span>
        </div>
      </a>

      <div className={styles.groupActions}>
        <a href={inviteHref} className={styles.pillPrimary}>
          邀请
        </a>
        {group.role === "owner" ? (
          <a href={manageHref} className={styles.pillGhost}>
            管理
          </a>
        ) : (
          <a
            href={h("wip", { name: isClass ? "退出班级" : "退出群组" })}
            className={styles.pillGhost}
          >
            退出
          </a>
        )}
      </div>
    </div>
  );
}

function FilterRow({
  value,
  onChange,
}: {
  value: GroupFilter;
  onChange: (key: GroupFilter) => void;
}) {
  return (
    <div className={styles.filters}>
      {filters.map((f) => (
        <button
          key={f.key}
          type="button"
          className={`${styles.filter} ${value === f.key ? styles.filterActive : ""}`}
          onClick={() => onChange(f.key)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

export default function GroupsPage() {
  return (
    <Suspense fallback={null}>
      <GroupsView />
    </Suspense>
  );
}

function GroupsView() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"class" | "group">(
    params.get("tab") === "class" ? "class" : "group",
  );
  const [filter, setFilter] = useState<GroupFilter>("all");

  const pick = (source: Group[]) =>
    source.filter((g) => {
      if (filter === "managed") return g.role === "owner";
      if (filter === "joined") return g.role === "member";
      return true;
    });

  const list = tab === "class" ? pick(classes) : pick(groups);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.userRow}>
          <span className={styles.avatar} aria-hidden="true" />
          <span className={styles.name}>{currentUser.nickname}</span>
          <div className={styles.userIcons}>
            {/* 文档「待决策事项」第 2 条：工资条发布后要不要推通知 */}
            <DecisionPoint
              index={2}
              label="通知"
              title="发布工资条后，是否推送到员工的通知消息中"
              tagPlace="left"
            >
              <button className={styles.iconBtn} type="button" aria-label="消息">
                <Icon name="bell" size={21} />
              </button>
            </DecisionPoint>
            <button className={styles.iconBtn} type="button" aria-label="更多">
              <Icon name="more" size={22} />
            </button>
            <button className={styles.iconBtn} type="button" aria-label="设置">
              <Icon name="circle" size={23} />
            </button>
          </div>
        </div>

        {/* 文档「待决策事项」第 1 条：工作群要不要单列成一种类型 */}
        <DecisionPoint
          index={1}
          label="工作群"
          title="是否要单独做一个「工作群」类型，与班级、群组同级"
          tagPlace="start"
        >
          <div className={styles.tabs}>
            <button
              type="button"
              className={`${styles.tab} ${tab === "class" ? styles.tabActive : ""}`}
              onClick={() => setTab("class")}
            >
              班级
            </button>
            <button
              type="button"
              className={`${styles.tab} ${tab === "group" ? styles.tabActive : ""}`}
              onClick={() => setTab("group")}
            >
              群组
            </button>
          </div>
        </DecisionPoint>
      </header>

      <div className={styles.scroll}>
        <section className={styles.entryRow}>
          {tab === "group" ? (
            <>
              <EntryCard
                href={h("create-group")}
                title="创建群组"
                desc="建立自己的群组"
                kind="create"
              />
              <EntryCard
                href={h("join-group")}
                title="加入群组"
                desc="加入已存在的群组"
                kind="join"
              />
            </>
          ) : (
            <>
              <EntryCard href={wip("创建班级")} title="创建班级" desc="建立自己的班级" kind="create" />
              <EntryCard href={wip("加入班级")} title="加入班级" desc="加入已存在的班级" kind="join" />
            </>
          )}
        </section>

        <FilterRow value={filter} onChange={setFilter} />

        <div className={styles.list}>
          {list.length === 0 ? (
            <p className={styles.end}>
              {tab === "class" ? "------ 暂无班级 ------" : "------ 暂无群组 ------"}
            </p>
          ) : (
            <>
              {list.map((group) => (
                <GroupCard key={group.id} group={group} />
              ))}
              <p className={styles.end}>------ 已加载全部 ------</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

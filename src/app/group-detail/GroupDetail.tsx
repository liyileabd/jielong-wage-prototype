"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { WAGE_TOUR_SHEET_EVENT } from "@/components/tour/WageTour";
import { NavBar } from "@/components/layout/NavBar";
import { Icon } from "@/components/ui/Icon";
import { ChainCard } from "@/modules/home/ChainCard";
import { AppSheet } from "@/modules/group/AppSheet";
import { CardSheet } from "@/modules/chain/CardSheet";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FilterSheet, emptyFilter, type FilterValue } from "@/modules/group/FilterSheet";
import { MoreSheet, type MoreKey } from "@/modules/group/MoreSheet";
import { chains, groups, groupApps, currentUser, wageBatches } from "@/mocks/data";
import { h } from "@/lib/nav";
import { batchIdOfTitle, revokeBatchRows, useDeletedChains, useRevokedBatches } from "@/lib/revoked";
import type { Chain, Identity } from "@/types";
import styles from "./GroupDetail.module.css";

type Tab = "all" | "mine" | "published" | MoreKey;

const tabs: { key: Tab; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "mine", label: "我的填报" },
  { key: "published", label: "我的发布" },
];

const moreLabels: Record<MoreKey, string> = {
  fav: "收藏的",
  managed: "管理的",
};

export function GroupDetail() {
  const params = useSearchParams();
  const router = useRouter();
  const groupId = params.get("id") ?? "g1";
  const group = groups.find((g) => g.id === groupId) ?? groups[0];

  const [identity, setIdentity] = useState<Identity>(group.role);
  const [tab, setTab] = useState<Tab>("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<FilterValue>(emptyFilter);
  const [moreChain, setMoreChain] = useState<Chain | null>(null);
  /** 整份撤回：卡片外观不变，数据留在发放记录里 */
  const [revokeTarget, setRevokeTarget] = useState<Chain | null>(null);
  const { findRevoked, markRevoked } = useRevokedBatches();
  const { deletedIds } = useDeletedChains();
  const [copied, setCopied] = useState(false);

  /** 跨页引导走到「工资条」那一步时，自动展开应用面板 */
  useEffect(() => {
    const onSheet = (e: Event) => {
      const open = Boolean((e as CustomEvent<{ open?: boolean }>).detail?.open);
      setSheetOpen(open);
    };
    window.addEventListener(WAGE_TOUR_SHEET_EVENT, onSheet);
    return () => window.removeEventListener(WAGE_TOUR_SHEET_EVENT, onSheet);
  }, []);

  const isOwner = identity === "owner";

  const list = useMemo(() => {
    return chains
      .filter((c) => c.groupId === group.id)
      .filter((c) => !deletedIds.includes(c.id))
      .filter((c) => {
        if (tab === "published" || tab === "managed") return c.owner === currentUser.nickname;
        if (tab === "mine") return c.owner !== currentUser.nickname;
        if (tab === "fav") return Boolean(c.fav);
        return true;
      })
      .filter((c) => {
        if (filter.types.length > 0 && !filter.types.includes(c.typeName)) return false;
        if (filter.status !== "all" && c.status !== filter.status) return false;
        return true;
      });
  }, [group.id, tab, filter, deletedIds]);

  const isMoreTab = tab === "fav" || tab === "managed";
  const filterCount = filter.types.length + (filter.status === "all" ? 0 : 1);

  const copyCode = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  /**
   * 撤回不再是一种状态：撤回过的那份卡片外观和正常卡一样，
   * 点进去只按它自己的那份数据打开（wageRevoked 时带 sheet=revoked）。
   */

  /** 工资条卡片的「···」：撤回 / 查看数据 / 导出数据 / 加入文件夹 */
  const pickCardAction = (key: string) => {
    const chain = moreChain;
    setMoreChain(null);
    if (!chain) return;
    /** 24h 内的整份撤回：先弹确认，确认后卡片从群里消失 */
    if (key === "撤回") {
      setRevokeTarget(chain);
      return;
    }
    if (key === "查看数据") {
      router.push(
        h(chain.title.includes("10月") ? "wage-status-oct" : "wage-status", {
          from: `group:${group.id}`,
          title: chain.title,
        }),
      );
      return;
    }
    if (key === "导出数据") {
      router.push(
        h("wage-export", {
          from: `group:${group.id}`,
          id: chain.title.includes("10月") ? "wage-2026-10" : "wage-2026-11",
          title: chain.title,
        }),
      );
      return;
    }
    /** 加入文件夹等仍未接入的入口，保持占位跳转 */
    router.push(h("wip", { name: key }));
  };

  const pickMore = (key: MoreKey) => {
    setTab(key);
    setMoreOpen(false);
  };

  return (
    <div className={styles.page}>
      <NavBar
        title="群组详情"
        backHref={h("groups", { tab: "group" })}
        right={
          <button
            type="button"
            className={styles.moreBtn}
            aria-label="更多"
            onClick={() => setMoreOpen(true)}
          >
            <Icon name="more" size={20} />
          </button>
        }
      />

      <header className={styles.header}>
        <div className={styles.topRow}>
          <div className={styles.nameWrap}>
            <div className={styles.nameRow}>
              <h2 className={styles.name}>{group.name}</h2>
              <button
                type="button"
                className={`${styles.ownerBadge} ${isOwner ? "" : styles.memberBadge}`}
                onClick={() => setIdentity(isOwner ? "member" : "owner")}
                title="点击切换身份"
              >
                {isOwner ? "群主" : "成员"}
              </button>
            </div>
            <button type="button" className={styles.codeRow} onClick={copyCode}>
              <span>群口令 {copied ? "已复制" : group.code}</span>
              <Icon name="copy" size={12} />
            </button>
          </div>

          <span className={styles.members}>
            <Icon name="users" size={13} />
            {group.memberCount}位成员
          </span>
        </div>

        <div className={styles.actions}>
          {isOwner && (
            <a href={h("group-manage", { id: group.id })} className={styles.btn}>
              <Icon name="circle" size={15} />
              群组管理
            </a>
          )}
          <a href={h("invite", { id: group.id })} className={styles.btn}>
            <Icon name="plus" size={15} />
            邀请加群
          </a>
        </div>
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
          <button
            type="button"
            className={`${styles.tabMore} ${isMoreTab ? styles.tabMoreActive : ""}`}
            onClick={() => setMoreOpen(true)}
          >
            {isMoreTab ? moreLabels[tab as MoreKey] : "更多"}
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
            <p className={styles.emptyText}>当前筛选下暂无群接龙</p>
          </div>
        ) : (
          <div className={styles.list}>
            {list.map((chain) => (
              <ChainCard
                key={chain.id}
                chain={chain}
                from={`group:${group.id}`}
                onMore={() => setMoreChain(chain)}
              />
            ))}
            <p className={styles.end}>------ 已加载全部 ------</p>
          </div>
        )}
      </div>

      {!filterOpen && (
      <button
        type="button"
        className={styles.fab}
        aria-label="发起接龙"
        data-tour="group-fab"
        onClick={() => setSheetOpen(true)}
      >
        <Icon name="plusBare" size={26} strokeWidth={2} />
      </button>
      )}

      <AppSheet
        open={sheetOpen}
        title="接龙应用"
        apps={groupApps}
        payrollHref={h("wage", { from: `group:${group.id}` })}
        onClose={() => setSheetOpen(false)}
      />

      <MoreSheet
        open={moreOpen}
        active={isMoreTab ? (tab as MoreKey) : undefined}
        onClose={() => setMoreOpen(false)}
        onPick={pickMore}
      />

      <CardSheet
        open={Boolean(moreChain)}
        allowRevoke={!moreChain?.title.includes("9月") && !findRevoked(batchIdOfTitle(moreChain?.title ?? ""))}
        onClose={() => setMoreChain(null)}
        onPick={pickCardAction}
      />

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        title="撤回这份工资条？"
        message="撤回后成员无法再查看，全员退回「未发送」，可改完再发。数据不会删除，仍保留在发放记录里，可查可导出。"
        confirmText="撤回"
        danger
        onCancel={() => setRevokeTarget(null)}
        onConfirm={() => {
          const batchId = revokeTarget ? batchIdOfTitle(revokeTarget.title) : null;
          if (batchId) {
            const target = wageBatches.find((item) => item.id === batchId);
            markRevoked(batchId, { by: currentUser.nickname, count: target?.employees.length });
            /** 撤回即时生效：全员退回未发送，卡片外观不变 */
            if (target) revokeBatchRows(batchId, target.employees);
          }
          setRevokeTarget(null);
        }}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { Empty } from "@/components/ui/Empty";
import { ChainCard } from "@/modules/home/ChainCard";
import { CardSheet, revokedSheetItems } from "@/modules/chain/CardSheet";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TourLayer } from "@/components/tour/TourLayer";
import { FilterSheet, emptyFilter, type FilterValue } from "@/modules/group/FilterSheet";
import { chains, currentUser, wageBatches } from "@/mocks/data";
import { h } from "@/lib/nav";
import { batchIdOfTitle, revokeBatchRows, useDeletedChains, useRevokedBatches } from "@/lib/revoked";
import type { Chain, ChainTab } from "@/types";
import styles from "./page.module.css";

const tabs: { key: ChainTab; label: string }[] = [
  { key: "published", label: "发布的" },
  { key: "joined", label: "参与的" },
  { key: "fav", label: "收藏的" },
  { key: "managed", label: "管理的" },
];

const lists: Record<ChainTab, Chain[]> = {
  published: chains.filter((c) => c.owner === currentUser.nickname),
  joined: chains.filter((c) => c.owner !== currentUser.nickname),
  fav: chains.filter((c) => c.id === "c9" || c.id === "c10"),
  managed: chains.filter((c) => c.groupId === "g1" || c.groupId === "g3"),
};

const emptyText: Record<ChainTab, { title: string; description: string }> = {
  published: { title: "还没有发布过接龙", description: "点底部中间的「创建发布」发起第一条" },
  joined: { title: "还没有参与过接龙", description: "被邀请或扫码加入后，会出现在这里" },
  fav: { title: "还没有收藏的接龙", description: "在接龙详情页点收藏，之后就能快速找到" },
  managed: { title: "还没有可管理的接龙", description: "你创建或管理的群组里的接龙会出现在这里" },
};

export default function HomePage() {
  const [tab, setTab] = useState<ChainTab>("published");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<FilterValue>(emptyFilter);
  const [moreChain, setMoreChain] = useState<Chain | null>(null);
  /** 整份撤回：卡片外观不变，数据留在发放记录里 */
  const [revokeTarget, setRevokeTarget] = useState<Chain | null>(null);
  const { findRevoked, markRevoked } = useRevokedBatches();
  const { deletedIds } = useDeletedChains();
  const router = useRouter();

  /** 工资条卡片的「···」 */
  const pickCardAction = (key: string) => {
    const chain = moreChain;
    setMoreChain(null);
    if (!chain) return;
    /** 24h 内的整份撤回：先弹确认，确认后卡片从列表消失 */
    if (key === "撤回") {
      setRevokeTarget(chain);
      return;
    }
    if (key === "查看数据") {
      router.push(
        h(chain.title.includes("10月") ? "wage-status-oct" : "wage-status", {
          from: "home",
          title: chain.title,
        }),
      );
      return;
    }
    if (key === "导出数据") {
      router.push(
        h("wage-export", {
          from: "home",
          id: chain.title.includes("10月") ? "wage-2026-10" : "wage-2026-11",
          title: chain.title,
        }),
      );
      return;
    }
    router.push(h("wip", { name: key }));
  };

  const filterCount = filter.types.length + (filter.status === "all" ? 0 : 1);
  const list = lists[tab]
    .filter((c) => !deletedIds.includes(c.id))
    .filter((c) => filter.types.length === 0 || filter.types.includes(c.typeName))
    .filter((c) => filter.status === "all" || c.status === filter.status);

  return (
    <div className={styles.page}>
      <TourLayer page="home" />
      <header className={styles.header}>
        <div className={styles.userRow}>
          <span className={styles.avatar} aria-hidden="true" />
          <span className={styles.name}>{currentUser.nickname}</span>
          <div className={styles.userIcons}>
            <button className={styles.iconBtn} type="button" aria-label="更多">
              <Icon name="more" size={22} />
            </button>
            <button className={styles.iconBtn} type="button" aria-label="设置">
              <Icon name="circle" size={23} />
            </button>
          </div>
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

      <div className={styles.tabs} data-tour="tabs">
        <div className={styles.tabList}>
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${styles.tab} ${tab === item.key ? styles.tabActive : ""}`}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={styles.toolIcons}>
          <button className={styles.iconBtn} type="button" aria-label="搜索">
            <Icon name="search" size={20} />
          </button>
          <button
            className={`${styles.iconBtn} ${filterCount > 0 || filterOpen ? styles.iconBtnActive : ""}`}
            type="button"
            aria-label="筛选"
            onClick={() => setFilterOpen((open) => !open)}
          >
            <Icon name="filter" size={19} />
          </button>
          <a className={styles.iconBtn} href={h("publish")} aria-label="新建" data-tour="publish">
            <Icon name="edit" size={20} />
          </a>
        </div>
      </div>

      <div className={styles.list}>
        {list.length === 0 ? (
          <Empty title={emptyText[tab].title} description={emptyText[tab].description} />
        ) : (
          <>
            {list.map((chain, i) => (
              <div key={chain.id} data-tour={i === 0 ? "card" : undefined}>
                <ChainCard chain={chain} from="home" onMore={() => setMoreChain(chain)} />
              </div>
            ))}
            <p className={styles.end}>已加载全部</p>
          </>
        )}
      </div>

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

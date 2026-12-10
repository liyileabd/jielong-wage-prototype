"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { ChainBanner } from "@/modules/chain/ChainBanner";
import { ManageSheet } from "@/modules/chain/ManageSheet";
import { chains, groups } from "@/mocks/data";
import { h } from "@/lib/nav";
import styles from "./ChainDetail.module.css";

const CHECK_IN_TYPES = ["打卡", "签到"];

const MANAGE_TITLE: Record<string, string> = {
  编辑: "修改内容",
  统计: "数据统计",
  导出: "导出数据",
  文件夹: "加入文件夹",
  结束: "提前结束",
  清空: "清空数据",
};

function Empty({ text }: { text: string }) {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyArt} aria-hidden="true" />
      <p className={styles.emptyText}>{text}</p>
    </div>
  );
}

export function ChainDetail() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id") ?? "c1";
  const chain = chains.find((c) => c.id === id) ?? chains[0];
  const group = groups.find((g) => g.id === chain.groupId);

  const [joined, setJoined] = useState(false);
  const [ruleOpen, setRuleOpen] = useState(true);
  const [week, setWeek] = useState("本周");
  const [sheetOpen, setSheetOpen] = useState(params.get("more") === "1");
  const [saved, setSaved] = useState(Boolean(chain.fav));
  const [toast, setToast] = useState("");

  const isCheckIn = CHECK_IN_TYPES.includes(chain.typeName);
  const members = group?.members ?? [chain.owner];
  const total = members.length;
  const done = Math.min(chain.participantCount, total);
  const pending = Math.max(total - done, 0);

  const ruleTitle = isCheckIn ? "打卡规则" : "接龙规则";
  const ruleLines = isCheckIn
    ? ["*打卡频率：每周打卡", "*打卡时间：00:00 ~ 23:59", "*隐私设置：公开"]
    : ["*填写内容相互可见", "*每人最多参与次数：不限", "*接龙后不允许修改和删除"];

  const flash = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 1600);
  };

  const onPick = (key: string) => {
    if (key === "邀请" && group) {
      router.push(h("invite", { id: group.id }));
      return;
    }
    if (key === "收藏") {
      setSaved((v) => !v);
      setSheetOpen(false);
      flash(saved ? "已取消收藏" : "已收藏");
      return;
    }
    setSheetOpen(false);
    router.push(h("wip", { name: key === "删除" ? "删除接龙" : (MANAGE_TITLE[key] ?? key) }));
  };

  return (
    <div className={styles.page}>
      <div className={styles.bannerWrap}>
        <ChainBanner typeName={chain.typeName} />
        <div className={styles.topBar}>
          <button
            type="button"
            className={styles.circleBtn}
            aria-label="返回"
            onClick={() => router.back()}
          >
            <Icon name="back" size={20} />
          </button>
          <div className={styles.topRight}>
            <button
              type="button"
              className={styles.circleBtn}
              aria-label="邀请填写"
              onClick={() => group && router.push(h("invite", { id: group.id }))}
            >
              <Icon name="share" size={18} />
            </button>
            <button
              type="button"
              className={styles.circleBtn}
              aria-label="更多"
              onClick={() => setSheetOpen(true)}
            >
              <Icon name="more" size={19} />
            </button>
          </div>
        </div>
      </div>

      <div className={styles.scroll}>
        <section className={styles.intro}>
          <h1 className={styles.title}>{chain.title}</h1>
          {chain.desc && <p className={styles.desc}>{chain.desc}</p>}
          {chain.deadline && (
            <p className={styles.timeBar}>
              {isCheckIn ? "打卡时间" : "结束时间"}：2026-11-26 11:29 ~ {chain.deadline}
            </p>
          )}
        </section>

        <section className={styles.ruleBlock}>
          {chain.groupName && (
            <a href={h("group-detail", { id: chain.groupId })} className={styles.groupTag}>
              <Icon name="person" size={12} />
              {chain.groupName}
            </a>
          )}

          <button
            type="button"
            className={styles.ruleHead}
            onClick={() => setRuleOpen((v) => !v)}
          >
            <span>{ruleTitle}</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              aria-hidden="true"
              className={ruleOpen ? "" : styles.ruleChevron}
            >
              <path
                d="M2 7.5 6 3.5l4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {ruleOpen && (
            <div className={styles.ruleBody}>
              {ruleLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </section>

        {isCheckIn ? (
          <>
            <div className={styles.statBar}>
              <span className={styles.statText}>
                打卡2026年11月的第4周，累计打卡 <em>{done}</em> 次
              </span>
              <span className={styles.statRight}>已有{done}人参与</span>
            </div>

            <section className={styles.people}>
              <div className={styles.weekTabs}>
                {["本周", "上周", "选择时间"].map((w) => (
                  <button
                    key={w}
                    type="button"
                    className={`${styles.weekChip} ${week === w ? styles.weekChipActive : ""}`}
                    onClick={() => setWeek(w)}
                  >
                    {w}
                  </button>
                ))}
              </div>

              <div className={styles.doneRow}>
                <h2 className={styles.doneTitle}>
                  打卡完成情况 ({done}/{total})
                </h2>
                <div className={styles.doneActions}>
                  <button type="button" className={styles.searchBtn} aria-label="搜索成员">
                    <Icon name="search" size={16} />
                  </button>
                  {pending > 0 && (
                    <button
                      type="button"
                      className={styles.noticeBtn}
                      onClick={() => flash(`已通知 ${pending} 位未打卡成员`)}
                    >
                      通知未打卡人员
                    </button>
                  )}
                </div>
              </div>

              <div className={styles.memberList}>
                {members.slice(0, pending).map((name) => (
                  <span key={name} className={styles.member}>
                    {name}
                  </span>
                ))}
                {pending === 0 && <span className={styles.member}>全部已打卡</span>}
              </div>

              <div className={styles.split} />

              <div className={styles.filterRow}>
                <div className={styles.filterLeft}>
                  {["全部", "本周", "上周", "选择时间"].map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`${styles.filterChip} ${f === "全部" ? styles.filterChipActive : ""}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <span className={styles.sort}>
                  提交时间倒序
                  <svg width="9" height="9" viewBox="0 0 12 12" aria-hidden="true">
                    <path
                      d="M6 2.5v7M3 6.5 6 9.5l3-3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </div>

              <Empty text="暂无打卡记录" />
            </section>
          </>
        ) : (
          <section className={styles.people}>
            <div className={styles.joinedTabs}>
              <button type="button" className={`${styles.joinedTab} ${styles.joinedTabActive}`}>
                已接龙 ({done})
              </button>
              <button type="button" className={styles.joinedTab}>
                未接龙 ({total - done})
              </button>
              <span className={styles.sort}>
                提交时间倒序
                <svg width="9" height="9" viewBox="0 0 12 12" aria-hidden="true">
                  <path
                    d="M6 2.5v7M3 6.5 6 9.5l3-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            <Empty text="还没有人接龙" />
          </section>
        )}
      </div>

      {toast && <p className={styles.toast}>{toast}</p>}

      <div className={styles.bottomBar}>
        <button type="button" className={styles.manageBtn} onClick={() => setSheetOpen(true)}>
          <Icon name="grid" size={19} />
          管理
        </button>
        <button
          type="button"
          className={`${styles.primaryBtn} ${joined ? styles.primaryDone : ""}`}
          onClick={() => {
            setJoined((v) => !v);
            flash(joined ? "已取消提交" : "提交成功");
          }}
        >
          {joined ? "已提交" : isCheckIn ? "立即打卡" : "我要接龙"}
        </button>
      </div>

      <ManageSheet
        open={sheetOpen}
        saved={saved}
        onClose={() => setSheetOpen(false)}
        onPick={onPick}
      />
    </div>
  );
}

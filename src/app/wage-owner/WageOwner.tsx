"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { NavBar } from "@/components/layout/NavBar";
import { Icon } from "@/components/ui/Icon";
import { groups } from "@/mocks/data";
import { h, backTo } from "@/lib/nav";
import { getWageOwners, setWageOwners } from "@/lib/wage-owners";
import styles from "./WageOwner.module.css";

/** 原型假数据的拼音首字母 / 全拼，用于微信式联系人分组排序 */
const INITIALS: Record<string, string> = {
  张三: "Z", 王敏: "W", 李伟: "L", 赵蕾: "Z", 陈晨: "C",
};
const SPELL: Record<string, string> = {
  张三: "zhangsan", 王敏: "wangmin", 李伟: "liwei", 赵蕾: "zhaolei", 陈晨: "chenchen",
};
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const initialOf = (name: string) => INITIALS[name] ?? "";
const spellOf = (name: string) => SPELL[name] ?? name;

export function WageOwner() {
  const params = useSearchParams();
  const groupId = params.get("id") ?? "g1";
  const from = params.get("from");
  const group = groups.find((g) => g.id === groupId) ?? groups[0];

  const backHref = from ? backTo(from, "group-manage") : h("group-manage", { id: group.id });
  const members = group.members ?? [];
  // 进入时回显上次选的负责人；没有记录时默认群主本人
  // 静态导出构建时会预渲染，初始值里的 localStorage 读不到，放 effect 里客户端再读
  const [checked, setChecked] = useState<string[]>([group.ownerName]);
  const [hydrated, setHydrated] = useState(false);
  const [keyword, setKeyword] = useState("");
  useEffect(() => {
    setChecked(getWageOwners(group.id, [group.ownerName]));
    setHydrated(true);
  }, [group.id, group.ownerName]);

  // 勾选状态一旦变化就落盘。不能把 setWageOwners 写在 setChecked 的 updater 里：
  // React 会重放/丢弃 updater 的副作用，导致勾选结果没保存、外面仍只显示群主一人。
  useEffect(() => {
    if (!hydrated) return;
    setWageOwners(group.id, checked);
  }, [checked, group.id, hydrated]);

  const toggle = (name: string) => {
    setChecked((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const confirm = () => {
    setWageOwners(group.id, checked);
    window.location.href = backHref;
  };

  const shown = members
    .filter((m) => m.includes(keyword.trim()))
    .sort((a, b) => spellOf(a).localeCompare(spellOf(b)));
  const grouped = LETTERS.map((letter) => ({
    letter,
    items: shown.filter((m) => initialOf(m) === letter),
  })).filter((g) => g.items.length > 0);

  const jumpTo = (letter: string) => {
    document.getElementById(`letter-${letter}`)?.scrollIntoView({ block: "start" });
  };

  return (
    <div className={styles.page}>
      <NavBar title="工资条负责人" backHref={backHref} />

      <div className={styles.searchWrap}>
        <span className={styles.searchIcon}>
          <Icon name="search" size={16} />
        </span>
        <input
          className={styles.search}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索群成员"
          aria-label="搜索群成员"
        />
      </div>

      <div className={styles.listWrap}>
        <div className={styles.scroll}>
          <p className={styles.hint}>选择可以发放工资条的人，可多选，默认群主本人</p>

          <section className={styles.card} data-tour="wage-owner-list">
            {grouped.map((groupItem) => (
              <div key={groupItem.letter} id={`letter-${groupItem.letter}`}>
                <p className={styles.letter}>{groupItem.letter}</p>
                {groupItem.items.map((member) => {
                  const on = checked.includes(member);
                  return (
                    <button
                      type="button"
                      key={member}
                      className={styles.memberRow}
                      onClick={() => toggle(member)}
                    >
                      <span className={styles.memberName}>{member}</span>
                      {member === group.ownerName && <span className={styles.ownerTag}>群主</span>}
                      <span className={`${styles.check} ${on ? styles.checkOn : ""}`}>
                        {on && <Icon name="check" size={12} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </section>
        </div>

        <div className={styles.index}>
          {grouped.map((groupItem) => (
            <button
              type="button"
              key={groupItem.letter}
              className={styles.indexBtn}
              onClick={() => jumpTo(groupItem.letter)}
            >
              {groupItem.letter}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        <button type="button" className={styles.primary} onClick={confirm}>
          确认
        </button>
      </div>
    </div>
  );
}

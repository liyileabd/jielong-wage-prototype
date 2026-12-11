"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { NavBar } from "@/components/layout/NavBar";
import { Icon } from "@/components/ui/Icon";
import { groups } from "@/mocks/data";
import { h } from "@/lib/nav";
import { getWageOwners } from "@/lib/wage-owners";
import styles from "./GroupManage.module.css";

export function GroupManage() {
  const router = useRouter();
  const params = useSearchParams();
  const groupId = params.get("id") ?? "g1";
  const group = groups.find((g) => g.id === groupId) ?? groups[0];

  const [needApproval, setNeedApproval] = useState(group.needApproval);
  const [inviteRule, setInviteRule] = useState(0);
  const [publishRule, setPublishRule] = useState(0);
  const [joinReason, setJoinReason] = useState(0);
  const [saved, setSaved] = useState(false);
  // 工资条负责人：展示选中的全部人（默认群主本人）
  // 静态导出会在构建时预渲染，useState 初始值里的 localStorage 读不到；
  // 放到 effect 里、客户端挂载后再读，避免 hydration 时被写死成群主一人。
  const [owners, setOwners] = useState<string[]>([group.ownerName]);
  useEffect(() => {
    setOwners(getWageOwners(group.id, [group.ownerName]));
  }, [group.id, group.ownerName]);

  const inviteOptions = ["所有人均可邀请进群", "仅管理员可邀请"];
  const publishOptions = ["所有人均可发布群接龙", "仅管理员可发布"];
  const reasonOptions = ["无须加群理由", "需填写加群理由"];

  const save = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  return (
    <div className={styles.page}>
      <NavBar
        title="群组管理"
        backHref={h("group-detail", { id: group.id })}
        right={
          <div className={styles.capsule} aria-label="小程序菜单">
            <button type="button" className={styles.capsuleBtn} aria-label="更多">
              <span className={styles.capsuleDots}>
                <i />
                <i />
                <i />
              </span>
            </button>
            <span className={styles.capsuleLine} />
            <button type="button" className={styles.capsuleBtn} aria-label="关闭">
              <span className={styles.capsuleTarget} />
            </button>
          </div>
        }
      />

      <div className={styles.scroll}>
        <p className={styles.sectionTitle}>群组信息</p>

        <section className={styles.card}>
          <div className={styles.row}>
            <span className={styles.label}>群头像</span>
            <span className={styles.avatar} aria-hidden="true">
              <span className={styles.avatarFigure}>
                <i className={styles.avatarHead} />
                <i className={styles.avatarBody} />
              </span>
            </span>
          </div>

          <div className={styles.row}>
            <span className={styles.label}>群名称</span>
            <span className={styles.nameValue}>{group.name}</span>
          </div>

          <button
            type="button"
            className={styles.row}
            onClick={() => setInviteRule((v) => (v + 1) % inviteOptions.length)}
          >
            <span className={styles.label}>邀请权限</span>
            <span className={styles.value}>
              {inviteOptions[inviteRule]}
              <Icon name="chevron" size={13} className={styles.chev} />
            </span>
          </button>

          <button
            type="button"
            className={styles.row}
            onClick={() => setPublishRule((v) => (v + 1) % publishOptions.length)}
          >
            <span className={styles.label}>发布权限</span>
            <span className={styles.value}>
              {publishOptions[publishRule]}
              <Icon name="chevron" size={13} className={styles.chev} />
            </span>
          </button>

          <div className={`${styles.row} ${styles.rowTall}`}>
            <div className={styles.switchText}>
              <span className={styles.label}>
                加群需
                <br />
                要审核
              </span>
              <span className={styles.switchDesc}>
                开启后，成员提交申请后需管理员审核通过。
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={needApproval}
              aria-label="加群需要审核"
              className={`${styles.switch} ${needApproval ? styles.switchOn : ""}`}
              onClick={() => setNeedApproval((v) => !v)}
            >
              <span className={styles.knob} />
            </button>
          </div>

          <button
            type="button"
            className={styles.row}
            onClick={() => setJoinReason((v) => (v + 1) % reasonOptions.length)}
          >
            <span className={styles.label}>加群理由</span>
            <span className={styles.value}>
              {reasonOptions[joinReason]}
              <Icon name="chevron" size={13} className={styles.chev} />
            </span>
          </button>

          <a href={h("wip", { name: "功能管理" })} className={styles.row}>
            <span className={styles.label}>功能管理</span>
            <span className={styles.value}>
              去设置
              <Icon name="chevron" size={13} className={styles.chev} />
            </span>
          </a>

          <a href={h("wage-owner", { id: group.id })} className={styles.row} data-tour="wage-owner-entry">
            <span className={styles.label}>工资条负责人</span>
            <span className={styles.value}>
              <span className={styles.owners}>{owners.join("，")}</span>
              <Icon name="chevron" size={13} className={styles.chev} />
            </span>
          </a>
        </section>

        <div className={styles.listHead}>
          <span>群员列表</span>
          <span className={styles.count}>{group.memberCount}人</span>
        </div>

        <section className={styles.card}>
          <a href={h("invite", { id: group.id })} className={styles.invite}>
            <span className={styles.inviteSign}>+</span>
            邀请成员
          </a>

          {(group.members ?? []).map((member, i) => (
            <div className={styles.memberRow} key={member}>
              <span className={styles.index}>{i + 1}</span>
              <span className={styles.memberName}>{member}</span>
              {member === group.ownerName && <span className={styles.ownerTag}>群主</span>}
              <button type="button" className={styles.moreBtn} aria-label="成员操作">
                <Icon name="more" size={18} />
              </button>
            </div>
          ))}
        </section>
      </div>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.danger}
          onClick={() => router.push(h("groups"))}
        >
          解散群组
        </button>
        <button type="button" className={styles.primary} onClick={save}>
          {saved ? "已保存" : "保存"}
        </button>
      </div>
    </div>
  );
}

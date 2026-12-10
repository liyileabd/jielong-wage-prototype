import { Icon } from "@/components/ui/Icon";
import { currentUser } from "@/mocks/data";
import { h } from "@/lib/nav";
import styles from "./page.module.css";

const wip = (name: string) => h("wip", { name });

const vipBenefits = [
  { icon: "cloud" as const, label: "100G空间" },
  { icon: "circle" as const, label: "免广告" },
  { icon: "download" as const, label: "导出100次" },
  { icon: "layers" as const, label: "加速导出" },
];

const quadEntries = [
  { key: "member", icon: "star" as const, label: "我的会员", to: "我的会员" },
  { key: "cloud", icon: "cloud" as const, label: "云空间", to: "云空间" },
  { key: "order", icon: "doc" as const, label: "会员订单", to: "我的卡券" },
  { key: "gift", icon: "gift" as const, label: "赠送好友", to: "赠送好友" },
];

const listEntries = [
  { key: "notice", icon: "bell" as const, label: "消息通知" },
  { key: "guide", icon: "doc" as const, label: "使用教程" },
  { key: "help", icon: "library" as const, label: "帮助中心" },
];

export default function MePage() {
  return (
    <div className={styles.page}>
      <div className={styles.scroll}>
        <div className={styles.hero}>
          <span className={styles.avatar} aria-hidden="true" />
          <div className={styles.profileInfo}>
            <div className={styles.nameRow}>
              <span className={styles.nickname}>{currentUser.nickname}</span>
              <Icon name="chevron" size={14} className={styles.nameChevron} />
              <span className={styles.roleTag}>{currentUser.roleLabel}</span>
            </div>
            <div className={styles.uidRow}>
              <span className={styles.uid}>用户ID：{currentUser.uid}</span>
              <a href={wip("复制用户ID")} className={styles.copy}>
                复制
              </a>
            </div>
          </div>
        </div>

        {/* 会员卡 */}
        <section className={styles.vipCard}>
          <div className={styles.vipTop}>
            <span className={styles.vipBadge}>
              <Icon name="diamond" size={15} />
            </span>
            <div className={styles.vipTitleWrap}>
              <p className={styles.vipTitle}>超级会员</p>
              <p className={styles.vipDesc}>大空间 · 加速导出 · 导出次数提升 · 免广告</p>
            </div>
            <a href={wip("立即开通")} className={styles.vipBtn}>
              立即开通
            </a>
          </div>

          <div className={styles.vipBenefits}>
            {vipBenefits.map((item) => (
              <div key={item.label} className={styles.vipBenefit}>
                <span className={styles.vipIcon}>
                  <Icon name={item.icon} size={17} />
                </span>
                <span className={styles.vipBenefitLabel}>{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 云空间 + AI 次数 */}
        <section className={styles.meterCard}>
          <div className={styles.meterRow}>
            <span className={styles.meterLabel}>云空间</span>
            <span className={styles.meterValue}>
              已用 {currentUser.storageUsed} · {currentUser.storageTotal}额量
            </span>
          </div>
          <div className={styles.meterTrack}>
            <span className={styles.meterFill} style={{ width: `${Math.max(currentUser.storagePercent, 2)}%` }} />
          </div>

          <div className={`${styles.meterRow} ${styles.meterRowSecond}`}>
            <span className={styles.meterLabel}>今日 AI 生成</span>
            <span className={styles.meterValue}>
              {currentUser.aiUsed}/{currentUser.aiTotal}次
            </span>
          </div>
          <div className={styles.meterTrack}>
            <span
              className={styles.meterFill}
              style={{ width: `${Math.max((currentUser.aiUsed / currentUser.aiTotal) * 100, 1.5)}%` }}
            />
          </div>
        </section>

        {/* 四宫格 */}
        <section className={styles.quadCard}>
          {quadEntries.map((item) => (
            <a
              key={item.key}
              href={item.key === "order" ? h("coupons") : wip(item.to)}
              className={styles.quadItem}
            >
              <Icon name={item.icon} size={26} />
              <span className={styles.quadLabel}>{item.label}</span>
            </a>
          ))}
        </section>

        {/* 列表 */}
        <section className={styles.listCard}>
          {listEntries.map((item) => (
            <a key={item.key} href={wip(item.label)} className={styles.listRow}>
              <Icon name={item.icon} size={19} className={styles.listIcon} />
              <span className={styles.listLabel}>{item.label}</span>
              <Icon name="chevron" size={15} className={styles.listChevron} />
            </a>
          ))}
        </section>

        <p className={styles.version}>接龙大师 v1.1.0</p>
        {/* 新手引导重播：home 页读到 ?tour=1 会清缓存并重播 */}
        <a href={h("home", { tour: 1 })} className={styles.tourReplay}>
          重新查看新手引导
        </a>
      </div>
    </div>
  );
}

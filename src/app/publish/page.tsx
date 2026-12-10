import { Icon } from "@/components/ui/Icon";
import { publishMainTypes, publishQuickTypes, quickCreate, classFeatures, publishTemplates } from "@/mocks/data";
import { h } from "@/lib/nav";
import styles from "./page.module.css";

const wip = (name: string) => h("wip", { name });

const quickToneClass: Record<string, string> = {
  blue: styles.toneBlue,
  orange: styles.toneOrange,
  amber: styles.toneAmber,
  violet: styles.toneViolet,
  teal: styles.toneTeal,
};

export default function PublishPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.avatar} aria-hidden="true" />
        <span className={styles.name}>接龙大师</span>
        <div className={styles.userIcons}>
          <button className={styles.iconBtn} type="button" aria-label="更多">
            <Icon name="more" size={22} />
          </button>
          <button className={styles.iconBtn} type="button" aria-label="设置">
            <Icon name="circle" size={23} />
          </button>
        </div>
      </header>

      <div className={styles.scroll}>
        {/* 四个主入口 */}
        <section className={styles.mainGrid}>
          {publishMainTypes.map((item) => (
            <a key={item.key} href={wip(item.label)} className={`${styles.mainCard} ${styles[item.tone]}`}>
              <span className={styles.mainText}>
                <span className={styles.mainLabel}>{item.label}</span>
                <span className={styles.mainDesc}>{item.desc}</span>
              </span>
              <span className={styles.mainGlyph} aria-hidden="true">
                <Icon name={item.glyph} size={40} strokeWidth={1.3} />
              </span>
            </a>
          ))}
        </section>

        {/* 横滑次级入口 */}
        <section className={styles.quickRow}>
          {publishQuickTypes.map((item) => (
            <a key={item.key} href={wip(item.label)} className={styles.quickItem}>
              <span className={`${styles.quickIcon} ${quickToneClass[item.tone] ?? styles.toneBlue}`}>
                <Icon name={item.icon} size={17} />
              </span>
              <span className={styles.quickLabel}>{item.label}</span>
            </a>
          ))}
        </section>

        {/* 快速创建 */}
        <section className={styles.block}>
          <p className={styles.blockTitle}>快速创建</p>
          <div className={styles.col4}>
            {quickCreate.map((item) => (
              <a key={item.key} href={wip(item.label)} className={styles.colItem}>
                <span className={styles.colIcon}>
                  <Icon name={item.glyph === "ai" ? "sparkle" : item.glyph === "copy" ? "copy" : item.glyph === "record" ? "doc" : "library"} size={26} />
                </span>
                <span className={styles.colLabel}>{item.label}</span>
              </a>
            ))}
          </div>
        </section>

        {/* 班级专用 */}
        <section className={styles.block}>
          <p className={styles.blockTitle}>班级专用</p>
          <div className={styles.col5}>
            {classFeatures.map((item) => (
              <a key={item.key} href={wip(item.label)} className={styles.colItem}>
                <span className={`${styles.tileIcon} ${quickToneClass[item.tone] ?? styles.toneBlue}`}>
                  <Icon name="doc" size={20} />
                </span>
                <span className={styles.colLabel}>{item.label}</span>
              </a>
            ))}
          </div>
        </section>

        {/* 模板 */}
        <div className={styles.templateHead}>
          <p className={styles.blockTitleFlush}>模板</p>
          <div className={styles.templateLinks}>
            <a href={wip("接龙教程")}>
              <Icon name="doc" size={13} />
              接龙教程
            </a>
            <span className={styles.divider} />
            <a href={wip("联系客服")}>
              <Icon name="users" size={13} />
              联系客服
            </a>
          </div>
        </div>

        <section className={styles.templateGrid}>
          {publishTemplates.map((tpl) => (
            <a key={tpl.id} href={wip(tpl.to)} className={styles.templateCard}>
              <span className={styles.templateTitle}>{tpl.title}</span>
              <Icon name="chevron" size={14} className={styles.templateChevron} />
            </a>
          ))}
        </section>

        <p className={styles.end}>已加载全部</p>
      </div>
    </div>
  );
}

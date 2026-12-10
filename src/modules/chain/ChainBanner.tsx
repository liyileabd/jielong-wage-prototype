"use client";

import styles from "./ChainBanner.module.css";

interface Theme {
  main: string;
  sub: string;
  accent: string;
  from: string;
  to: string;
}

const themes: Record<string, Theme> = {
  签到: { main: "#1b4b8f", sub: "到场签到 · 拍照确认", accent: "#ffd23f", from: "#cdeeff", to: "#8fd0f7" },
  打卡: { main: "#145e63", sub: "按时打卡 · 一键提交", accent: "#ffe066", from: "#c9f2f0", to: "#8ad9dc" },
  接龙: { main: "#16506f", sub: "在线接龙 · 报名登记", accent: "#ffd23f", from: "#d6efff", to: "#9bdcf5" },
  填表: { main: "#8a4a17", sub: "在线填表 · 一键提交", accent: "#ffd23f", from: "#ffeccc", to: "#ffd08a" },
  投票: { main: "#4c3b8f", sub: "匿名投票 · 实时统计", accent: "#ffe066", from: "#e6ddff", to: "#b9a6f5" },
  评分: { main: "#7a3a7a", sub: "在线评分 · 结果汇总", accent: "#ffd23f", from: "#ffdcf0", to: "#f3a9d6" },
  活动: { main: "#1b4b8f", sub: "活动报名 · 名单统计", accent: "#ffd23f", from: "#cdeeff", to: "#8fd0f7" },
};

const fallback: Theme = themes.签到;

/** 头图上的主标题：按接龙类型取短词，避免长标题撑破排版 */
const shortTitle: Record<string, string> = {
  签到: "现场签到",
  打卡: "出勤打卡",
  接龙: "接龙报名",
  填表: "在线填表",
  投票: "投票评选",
  评分: "在线评分",
  活动: "活动报名",
};

export function ChainBanner({ typeName }: { typeName: string }) {
  const theme = themes[typeName] ?? fallback;
  const title = shortTitle[typeName] ?? "在线接龙";

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 375 208"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bannerBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.from} />
            <stop offset="100%" stopColor={theme.to} />
          </linearGradient>
          <filter id="paperShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#1b3b57" floodOpacity="0.16" />
          </filter>
        </defs>

        <rect width="375" height="208" fill="url(#bannerBg)" />

        {/* 放射光束 */}
        <g opacity="0.16" fill="#ffffff">
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            const spread = 0.085;
            const r = 320;
            const cx = 187;
            const cy = 104;
            const x1 = cx + Math.cos(a - spread) * r;
            const y1 = cy + Math.sin(a - spread) * r;
            const x2 = cx + Math.cos(a + spread) * r;
            const y2 = cy + Math.sin(a + spread) * r;
            return (
              <path
                key={i}
                d={`M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} Z`}
              />
            );
          })}
        </g>

        {/* 右上角小卡片 */}
        <g opacity="0.9" transform="translate(0 26)">
          <rect x="286" y="20" width="62" height="46" rx="7" fill="#ffffff" transform="rotate(9 317 43)" />
          <rect x="292" y="28" width="34" height="4" rx="2" fill="#c9dcec" transform="rotate(9 317 43)" />
          <rect x="292" y="38" width="46" height="4" rx="2" fill="#dfe9f2" transform="rotate(9 317 43)" />
          <circle cx="330" cy="56" r="8" fill="#5b9d88" transform="rotate(9 317 43)" />
          <path d="m326 56 2.8 2.8 5-5.6" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" transform="rotate(9 317 43)" />
        </g>

        {/* 左下角装饰 */}
        <g opacity="0.85">
          <path d="M18 178l24-12v24z" fill="#ffc94d" />
          <circle cx="62" cy="168" r="5" fill="#ff8a4c" />
          <circle cx="78" cy="196" r="3" fill="#ffffff" opacity="0.8" />
        </g>

        {/* 中央纸片 */}
        <g transform="rotate(-2.2 187 108)">
          <rect x="52" y="44" width="270" height="112" rx="9" fill="#ffffff" filter="url(#paperShadow)" />
          <rect x="52" y="44" width="270" height="112" rx="9" fill="none" stroke="#e8eef4" />
          <text
            x="187"
            y="104"
            textAnchor="middle"
            fontSize="40"
            fontWeight="800"
            letterSpacing="2"
            fill={theme.main}
            fontFamily="-apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
          >
            {title}
          </text>
          <rect x="97" y="118" width="180" height="24" rx="12" fill={theme.accent} transform="rotate(-1.4 187 130)" />
          <text
            x="187"
            y="135"
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="#5a4310"
            transform="rotate(-1.4 187 130)"
            fontFamily="-apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
          >
            {theme.sub}
          </text>
        </g>

      </svg>
    </div>
  );
}

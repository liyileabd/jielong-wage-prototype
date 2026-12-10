import type { ReactNode } from "react";

type IconName =
  | "home"
  | "grid"
  | "plus"
  | "plusBare"
  | "template"
  | "person"
  | "search"
  | "filter"
  | "edit"
  | "more"
  | "circle"
  | "back"
  | "share"
  | "chevron"
  | "clock"
  | "users"
  | "bell"
  | "star"
  | "cloud"
  | "doc"
  | "report"
  | "gift"
  | "diamond"
  | "download"
  | "upload"
  | "layers"
  | "calendar"
  | "file"
  | "box"
  | "sparkle"
  | "copy"
  | "library"
  | "check"
  | "chart"
  | "folder"
  | "power"
  | "trash"
  | "eraser";

const paths: Record<IconName, ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />,
  grid: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
    </>
  ),
  plus: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  plusBare: <path d="M12 5.5v13M5.5 12h13" strokeWidth="2.2" />,
  template: (
    <>
      <path d="M12 3.6a8.4 8.4 0 1 1-6 2.5" />
      <path d="M12 12V3.6" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.8 20c.6-3.9 3.6-5.8 7.2-5.8s6.6 1.9 7.2 5.8" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.2" />
      <path d="M15.4 15.4 20 20" />
    </>
  ),
  filter: <path d="M4 6.5h16L13.6 13v5.4l-3.2 1.8V13z" />,
  edit: (
    <>
      <path d="M4.5 19.5h4l10-10a2.4 2.4 0 0 0-3.4-3.4l-10 10z" />
      <path d="M13.6 7.4 16.9 10.7" />
    </>
  ),
  more: (
    <>
      <circle cx="6" cy="12" r="1.3" />
      <circle cx="12" cy="12" r="1.3" />
      <circle cx="18" cy="12" r="1.3" />
    </>
  ),
  circle: (
    <>
      <circle cx="12" cy="12" r="8.2" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  back: <path d="M14.5 5 8 12l6.5 7" />,
  share: (
    <>
      <path d="M14 4.5h5.5V10" />
      <path d="M19.5 4.5 11 13" />
      <path d="M17 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 5 18.5v-9A1.5 1.5 0 0 1 6.5 8H11" />
    </>
  ),
  chevron: <path d="M9.5 5.5 16 12l-6.5 6.5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 7.2V12l3.2 2" />
    </>
  ),
  users: (
    <>
      <circle cx="9.4" cy="8.4" r="3.2" />
      <path d="M3.6 19.4c.5-3.4 3-5 5.8-5s5.3 1.6 5.8 5" />
      <path d="M16 5.6a3 3 0 0 1 0 5.7M17.6 14.4c1.9.6 3 2.2 3.3 5" />
    </>
  ),
  bell: (
    <>
      <path d="M6.4 9.6a5.6 5.6 0 1 1 11.2 0c0 3.2.8 4.6 1.6 5.4H4.8c.8-.8 1.6-2.2 1.6-5.4Z" />
      <path d="M10.2 18.2a1.9 1.9 0 0 0 3.6 0" />
    </>
  ),
  star: (
    <path d="m12 3.8 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.9l5.8-.8z" />
  ),
  cloud: (
    <path d="M7.4 19a4.4 4.4 0 0 1-.3-8.8 5.6 5.6 0 0 1 10.6-1.1 4 4 0 0 1 .9 7.9 4 4 0 0 1-.9.1z" />
  ),
  doc: (
    <>
      <path d="M6 3.6h7l5 5v11.8H6z" />
      <path d="M13 3.6v5h5" />
      <path d="M8.8 12.6h6.4M8.8 16h4.6" />
    </>
  ),
  /** 带 A 的成绩单，对应原图「学生查看成绩」 */
  report: (
    <>
      <path d="M6 3.6h7l5 5v11.8H6z" />
      <path d="M13 3.6v5h5" />
      <path d="m9.4 18.2 2.6-6.4 2.6 6.4" />
      <path d="M10.4 15.9h3.2" />
    </>
  ),
  gift: (
    <>
      <rect x="3.8" y="8.6" width="16.4" height="4" rx="1.2" />
      <path d="M5.4 12.6h13.2V20H5.4z" />
      <path d="M12 8.6V20" />
      <path d="M12 8.6C9.6 8.6 7.4 7.6 7.4 6.1a2 2 0 0 1 3.7-1.1L12 8.6Zm0 0c2.4 0 4.6-1 4.6-2.5a2 2 0 0 0-3.7-1.1L12 8.6Z" />
    </>
  ),
  diamond: <path d="M12 3.4 20 9l-8 11.6L4 9z" />,
  download: (
    <>
      <path d="M12 4v10.4" />
      <path d="m8 11 4 4 4-4" />
      <path d="M4.6 18.4h14.8" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15.4V4.6" />
      <path d="m8 8.6 4-4 4 4" />
      <path d="M4.6 18.4h14.8" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3.6 8 4.4-8 4.4-8-4.4z" />
      <path d="m4 12.6 8 4.4 8-4.4" />
      <path d="m4 16.6 8 4.4 8-4.4" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.6" width="16" height="14.4" rx="2.4" />
      <path d="M4 10h16M8.4 3.6v3.4M15.6 3.6v3.4" />
    </>
  ),
  file: (
    <>
      <rect x="4.4" y="3.6" width="15.2" height="16.8" rx="2" />
      <path d="M8 8.4h8M8 12h8M8 15.6h5" />
    </>
  ),
  box: (
    <>
      <path d="M4 8.4 12 4.6l8 3.8v7.2L12 19.4 4 15.6z" />
      <path d="M4 8.4 12 12l8-3.6M12 12v7.4" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 4.2 13.5 9 18 10.5 13.5 12 12 16.8 10.5 12 6 10.5 10.5 9z" />
      <path d="M17.6 15.4 18.4 17.6 20.6 18.4 18.4 19.2 17.6 21.4 16.8 19.2 14.6 18.4 16.8 17.6z" />
    </>
  ),
  copy: (
    <>
      <rect x="8.4" y="8.4" width="11.2" height="11.2" rx="2.2" />
      <path d="M15.6 8.4V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.6a2 2 0 0 0 2 2h2.4" />
    </>
  ),
  library: (
    <>
      <rect x="4" y="4" width="6.4" height="16" rx="1.4" />
      <rect x="13.6" y="4" width="6.4" height="16" rx="1.4" />
    </>
  ),
  check: <path d="m5.4 12.6 4.4 4.4 8.8-9.6" />,
  chart: (
    <>
      <path d="M4.2 19.8h15.6" />
      <rect x="5.6" y="12.4" width="3.4" height="7.4" rx="1" />
      <rect x="10.3" y="7.6" width="3.4" height="12.2" rx="1" />
      <rect x="15" y="10.2" width="3.4" height="9.6" rx="1" />
    </>
  ),
  folder: (
    <path d="M3.8 7.6A1.6 1.6 0 0 1 5.4 6h3.5l2.1 2.4h7.6a1.6 1.6 0 0 1 1.6 1.6v8a1.6 1.6 0 0 1-1.6 1.6H5.4a1.6 1.6 0 0 1-1.6-1.6z" />
  ),
  power: (
    <>
      <path d="M12 3.8v8.4" />
      <path d="M7.4 7.1a7 7 0 1 0 9.2 0" />
    </>
  ),
  trash: (
    <>
      <path d="M4.6 6.9h14.8" />
      <path d="M9.6 6.9V5.1A1.3 1.3 0 0 1 10.9 3.8h2.2a1.3 1.3 0 0 1 1.3 1.3v1.8" />
      <path d="m6.5 6.9.8 11.6A1.9 1.9 0 0 0 9.2 20.3h5.6a1.9 1.9 0 0 0 1.9-1.8l.8-11.6" />
    </>
  ),
  eraser: (
    <>
      <path d="M9.8 20.2h9.4" />
      <path d="M14.6 4.9 4.9 14.6a1.6 1.6 0 0 0 0 2.3l2.2 2.2a1.6 1.6 0 0 0 2.3 0l9.7-9.7a1.6 1.6 0 0 0 0-2.3l-2.2-2.2a1.6 1.6 0 0 0-2.3 0z" />
    </>
  ),
};

interface IconProps {
  name: IconName;
  size?: number;
  filled?: boolean;
  className?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 22, filled = false, className, strokeWidth = 1.6 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

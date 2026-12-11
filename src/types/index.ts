export type ChainStatus = "ongoing" | "ended";

export type ChainTab = "published" | "joined" | "fav" | "managed";

export interface Chain {
  id: string;
  typeName: string;
  typeTone: "green" | "blue" | "orange" | "gray";
  title: string;
  owner: string;
  timeAgo: string;
  participantCount: number;
  desc?: string;
  status: ChainStatus;
  groupId?: string;
  groupName?: string;
  deadline?: string;
  fields?: string[];
  /** 是否被我收藏 */
  fav?: boolean;
  /** 工资条卡片：预置为「已整份撤回」状态（同月多发时只保留一条有效） */
  wageRevoked?: boolean;
  /** 工资条卡片：撤回时间，用于已撤回卡片展示 */
  wageRevokedAt?: string;
  /** 工资条卡片：这张卡对应的工资批次 id；缺省按标题里的年月解析（已撤回的旧卡标题可能不是它的月份） */
  wageBatchId?: string;
  /** 工资条卡片：定时发送中——卡片显示「待发送」，详情页顶部给出灰色定时提示 */
  wageScheduled?: boolean;
  /** 定时发送的时间点（如 2026-12-12 09:00） */
  wageScheduledAt?: string;
}

export interface Group {
  id: string;
  kind: "group" | "class";
  name: string;
  memberCount: number;
  capacity: number;
  needApproval: boolean;
  chainCount: number;
  ownerName: string;
  /** 群口令，班级没有 */
  code?: string;
  /** 群成员昵称，群主排第一 */
  members?: string[];
  /** 当前用户在这个组里的身份 */
  role: "owner" | "member";
}

export type GroupFilter = "all" | "managed" | "joined";

export type Identity = "owner" | "member";

export interface User {
  id: string;
  uid: string;
  nickname: string;
  roleLabel: string;
  isVip: boolean;
  storageUsed: string;
  storageTotal: string;
  storagePercent: number;
  aiUsed: number;
  aiTotal: number;
}

/** 模板中心的分类 */
export type TemplateCategory = "general" | "k12" | "college" | "office" | "store";

export interface Template {
  id: string;
  title: string;
  views: number;
  category: TemplateCategory;
  /** 卡片右上角的角标，如「填表问卷」「签到接龙」 */
  cornerLabel: string;
  /** 封面主色，用渐变模拟插画封面 */
  coverTone: "mint" | "sky" | "lilac" | "sand" | "rose" | "teal";
  /** 封面上的一行小字 */
  coverWord: string;
}

export interface ChainTypeEntry {
  key: string;
  label: string;
  description: string;
}

export type WageDeliveryState = "unsent" | "unread" | "read" | "revoked";

export interface WageEmployee {
  id: string;
  name: string;
  dept: string;
  job: string;
  no: string;
  state: WageDeliveryState;
  previousState?: Exclude<WageDeliveryState, "revoked">;
  baseSalary: number;
  positionAllowance: number;
  attendanceDays: number;
  personalLeave: number;
  sickLeave: number;
  personalLeaveDeduction: number;
  sickLeaveDeduction: number;
  socialSecurity: number;
  housingFund: number;
}

export interface WageBatch {
  id: string;
  month: string;
  title: string;
  anomalyCount?: number;
  employees: WageEmployee[];
}

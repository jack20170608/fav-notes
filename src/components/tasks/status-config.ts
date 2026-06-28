import type { TaskStatus } from "@/types";

interface StatusConfig {
  label: string;
  /** 状态条颜色 */
  barClass: string;
  /** 状态徽章背景 */
  badgeClass: string;
  /** 节点边框 */
  borderClass: string;
  /** 详情面板状态点颜色 */
  dotClass: string;
}

export const STATUS_CONFIG: Record<TaskStatus, StatusConfig> = {
  DONE: {
    label: "已完成",
    barClass: "bg-brand",
    badgeClass: "bg-brand text-brand-foreground",
    borderClass: "hover:border-brand",
    dotClass: "bg-brand",
  },
  WIP: {
    label: "进行中",
    barClass: "bg-amber-500",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
    borderClass: "hover:border-amber-500",
    dotClass: "bg-amber-500 animate-pulse",
  },
  TODO: {
    label: "待办",
    barClass: "bg-outline-variant",
    badgeClass: "bg-surface-container-highest text-on-surface-variant",
    borderClass: "hover:border-brand",
    dotClass: "bg-outline",
  },
  BLOCKED: {
    label: "已阻塞",
    barClass: "bg-destructive",
    badgeClass: "bg-destructive/10 text-destructive",
    borderClass: "hover:border-destructive",
    dotClass: "bg-destructive",
  },
};

export const STATUS_ORDER: TaskStatus[] = ["TODO", "WIP", "DONE", "BLOCKED"];

/** 循环切换到下一个状态 */
export function nextStatus(status: TaskStatus): TaskStatus {
  const idx = STATUS_ORDER.indexOf(status);
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
}

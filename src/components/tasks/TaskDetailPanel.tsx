"use client";

import { X, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconAction } from "@/components/ui/icon-action";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Task, TaskWithDeps } from "@/types";
import { cn } from "@/lib/utils";
import { STATUS_CONFIG } from "@/components/tasks/status-config";

interface TaskDetailPanelProps {
  task: TaskWithDeps | null;
  /** 所有任务,用于依赖选择 */
  allTasks: Task[];
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onCycleStatus: (id: string) => void;
  onAddDependency: (taskId: string, dependsOnId: string) => void;
  onRemoveDependency: (taskId: string, dependsOnId: string) => void;
}

export function TaskDetailPanel({
  task,
  allTasks,
  onClose,
  onEdit,
  onDelete,
  onCycleStatus,
  onAddDependency,
  onRemoveDependency,
}: TaskDetailPanelProps) {
  if (!task) return null;

  const cfg = STATUS_CONFIG[task.status];

  // 依赖来源(本任务依赖哪些)
  const dependsOnTasks = task.dependencies
    .map((d) => allTasks.find((t) => t.id === d.dependsOnId))
    .filter(Boolean) as Task[];
  // 被谁依赖
  const dependentTasks = task.dependents
    .map((d) => allTasks.find((t) => t.id === d.taskId))
    .filter(Boolean) as Task[];
  // 可添加的依赖(排除自身和已依赖的)
  const existingDependsOn = new Set(task.dependencies.map((d) => d.dependsOnId));
  const availableTasks = allTasks.filter(
    (t) => t.id !== task.id && !existingDependsOn.has(t.id)
  );

  return (
    <aside className="absolute right-0 top-0 z-30 flex h-full w-80 flex-col border-l border-outline-variant bg-surface-container-lowest shadow-2xl">
      <div className="flex items-center justify-between border-b border-outline-variant px-5 py-4">
        <h2 className="text-base font-semibold text-primary">任务详情</h2>
        <IconAction label="关闭" variant="ghost" size="icon-sm" onClick={onClose} side="left">
          <X className="size-4" />
        </IconAction>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-5 p-5">
          {/* 标题 */}
          <div>
            <label className="mb-1 block text-[10px] font-medium uppercase tracking-widest text-outline">
              任务标题
            </label>
            <p className="text-sm font-semibold text-primary">{task.title || "无标题"}</p>
          </div>

          {/* 状态 */}
          <div>
            <label className="mb-2 block text-[10px] font-medium uppercase tracking-widest text-outline">
              状态
            </label>
            <button
              onClick={() => onCycleStatus(task.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold transition-colors hover:opacity-80",
                cfg.badgeClass
              )}
            >
              <span className={cn("size-2 rounded-full", cfg.dotClass)} />
              {cfg.label} · 点击切换
            </button>
          </div>

          {/* 进度 */}
          {task.progress > 0 && (
            <div>
              <label className="mb-2 block text-[10px] font-medium uppercase tracking-widest text-outline">
                进度
              </label>
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container-highest">
                  <div
                    className={cn("h-full rounded-full", cfg.barClass)}
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
                <span className="text-xs text-on-surface-variant">{task.progress}%</span>
              </div>
            </div>
          )}

          {/* 描述 */}
          <div>
            <label className="mb-2 block text-[10px] font-medium uppercase tracking-widest text-outline">
              描述
            </label>
            <div className="rounded-lg bg-surface-container p-3 text-sm leading-relaxed text-on-surface-variant">
              {task.description || "暂无描述"}
            </div>
          </div>

          {/* 依赖来源 */}
          <div>
            <label className="mb-2 block text-[10px] font-medium uppercase tracking-widest text-outline">
              依赖来源({dependsOnTasks.length})
            </label>
            {dependsOnTasks.length > 0 ? (
              <div className="space-y-1.5">
                {dependsOnTasks.map((dep) => (
                  <div
                    key={dep.id}
                    className="flex items-center justify-between rounded-md border border-outline-variant bg-surface-container-low px-2 py-1.5"
                  >
                    <span className="truncate text-sm text-primary">{dep.title}</span>
                    <IconAction
                      label="移除依赖"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => onRemoveDependency(task.id, dep.id)}
                      className="text-destructive"
                    >
                      <X className="size-3" />
                    </IconAction>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-outline">无依赖</p>
            )}
            {availableTasks.length > 0 && (
              <select
                className="mt-2 h-8 w-full rounded-md border border-outline-variant bg-background px-2 text-xs text-on-surface-variant"
                value=""
                onChange={(e) => {
                  if (e.target.value) onAddDependency(task.id, e.target.value);
                }}
              >
                <option value="">+ 添加依赖...</option>
                {availableTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* 被依赖 */}
          {dependentTasks.length > 0 && (
            <div>
              <label className="mb-2 block text-[10px] font-medium uppercase tracking-widest text-outline">
                被依赖({dependentTasks.length})
              </label>
              <div className="flex flex-wrap gap-1.5">
                {dependentTasks.map((dep) => (
                  <Badge key={dep.id} variant="secondary" className="text-xs">
                    {dep.title}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <Separator />
      <div className="space-y-2 p-4">
        <Button className="w-full" size="sm" onClick={() => onEdit(task)}>
          <Edit className="size-3.5" />
          编辑任务
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="w-full text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(task.id)}
        >
          <Trash2 className="size-3.5" />
          删除任务
        </Button>
      </div>
    </aside>
  );
}

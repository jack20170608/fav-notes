"use client";

import { useRef, useCallback } from "react";
import { Task } from "@/types";
import { cn } from "@/lib/utils";
import { STATUS_CONFIG } from "@/components/tasks/status-config";

const NODE_WIDTH = 288; // w-72

interface DagNodeProps {
  task: Task;
  selected: boolean;
  /** 显示用的依赖来源标题(被依赖的任务名) */
  dependsOnTitles?: string[];
  onSelect: (id: string) => void;
  onDragStart: (id: string) => void;
  onDrag: (id: string, dx: number, dy: number) => void;
  onDragEnd: () => void;
  onCycleStatus: (id: string) => void;
}

export function DagNode({
  task,
  selected,
  dependsOnTitles = [],
  onSelect,
  onDragStart,
  onDrag,
  onDragEnd,
  onCycleStatus,
}: DagNodeProps) {
  const cfg = STATUS_CONFIG[task.status];
  const draggingRef = useRef(false);
  const startRef = useRef<{ x: number; y: number; nodeX: number; nodeY: number } | null>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // 不拦截状态条点击
      if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
      e.preventDefault();
      draggingRef.current = true;
      startRef.current = {
        x: e.clientX,
        y: e.clientY,
        nodeX: task.x,
        nodeY: task.y,
      };
      onSelect(task.id);
      onDragStart(task.id);

      const handleMove = (ev: MouseEvent) => {
        if (!draggingRef.current || !startRef.current) return;
        // 传屏幕位移(相对拖拽起点),由 DagCanvas 补偿 scale
        onDrag(
          task.id,
          ev.clientX - startRef.current.x,
          ev.clientY - startRef.current.y
        );
      };
      const handleUp = () => {
        draggingRef.current = false;
        startRef.current = null;
        onDragEnd();
        window.removeEventListener("mousemove", handleMove);
        window.removeEventListener("mouseup", handleUp);
      };
      window.addEventListener("mousemove", handleMove);
      window.addEventListener("mouseup", handleUp);
    },
    [task.id, task.x, task.y, onSelect, onDragStart, onDrag, onDragEnd]
  );

  return (
    <div
      data-node-id={task.id}
      onMouseDown={handleMouseDown}
      className={cn(
        "absolute w-72 cursor-grab rounded-lg border bg-surface-container-lowest shadow-sm transition-colors active:cursor-grabbing",
        cfg.borderClass,
        selected ? "border-brand ring-2 ring-brand/30" : "border-outline-variant"
      )}
      style={{ left: task.x, top: task.y, width: NODE_WIDTH }}
    >
      {/* 状态条 */}
      <button
        data-no-drag
        onClick={() => onCycleStatus(task.id)}
        className={cn("h-1.5 w-full rounded-t-lg", cfg.barClass)}
        title="点击切换状态"
      />
      <div className="p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <span
            className={cn(
              "rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-tight",
              cfg.badgeClass
            )}
          >
            {task.status}
          </span>
        </div>
        <h3 className="mb-1 line-clamp-2 text-sm font-semibold text-primary">
          {task.title || "无标题"}
        </h3>
        {task.description && (
          <p className="mb-3 line-clamp-2 text-xs text-on-surface-variant">
            {task.description}
          </p>
        )}

        {/* 进度条 */}
        {task.progress > 0 && (
          <div className="mb-3 flex items-center gap-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-container-highest">
              <div
                className={cn("h-full rounded-full", cfg.barClass)}
                style={{ width: `${task.progress}%` }}
              />
            </div>
            <span className="text-[10px] text-outline">{task.progress}%</span>
          </div>
        )}

        {/* 依赖来源 */}
        {dependsOnTitles.length > 0 && (
          <div className="border-t border-outline-variant pt-2">
            <p className="text-[11px] text-on-surface-variant">
              阻塞于: {dependsOnTitles.join(", ")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

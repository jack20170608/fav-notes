"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Task, TaskWithDeps } from "@/types";
import { DagNode } from "@/components/tasks/DagNode";
import { cn } from "@/lib/utils";

const NODE_WIDTH = 288;
const NODE_HEIGHT = 120; // 估算高度,用于连线端点

interface DagCanvasProps {
  tasks: TaskWithDeps[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onDragEnd: (id: string, x: number, y: number) => void;
  onCycleStatus: (id: string) => void;
  /** 显示用的实时位置(拖拽中覆盖) */
  livePositions: Record<string, { x: number; y: number }>;
  onDrag: (id: string, dx: number, dy: number) => void;
  onDragStart: (id: string) => void;
}

export function DagCanvas({
  tasks,
  selectedId,
  onSelect,
  onDragEnd,
  onCycleStatus,
  livePositions,
  onDrag,
  onDragStart,
}: DagCanvasProps) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  // 同步 livePositions 到 ref,使拖拽结束的回调能读到最新值(避免闭包过期)
  const livePositionsRef = useRef(livePositions);
  useEffect(() => {
    livePositionsRef.current = livePositions;
  }, [livePositions]);

  // 用 livePositions 覆盖任务位置
  const positionOf = (task: Task) => livePositions[task.id] ?? { x: task.x, y: task.y };

  // 依赖连线:taskId 依赖 dependsOnId → 从 dependsOn 到 taskId
  const edges = tasks.flatMap((t) =>
    t.dependencies.map((dep) => {
      const source = tasks.find((x) => x.id === dep.dependsOnId);
      const target = t;
      return source ? { source, target } : null;
    })
  ).filter(Boolean) as { source: Task; target: Task }[];

  // 用原生 non-passive wheel 监听,使 preventDefault 生效(React onWheel 是 passive)
  const canvasRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setScale((s) => Math.min(2, Math.max(0.3, s + delta)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // 点空白处取消选中 + 开始平移
      if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.canvas === "true") {
        onSelect(null);
        setIsPanning(true);
        panStart.current = {
          x: e.clientX,
          y: e.clientY,
          panX: pan.x,
          panY: pan.y,
        };
        const handleMove = (ev: MouseEvent) => {
          if (!panStart.current) return;
          setPan({
            x: panStart.current.panX + (ev.clientX - panStart.current.x),
            y: panStart.current.panY + (ev.clientY - panStart.current.y),
          });
        };
        const handleUp = () => {
          setIsPanning(false);
          panStart.current = null;
          window.removeEventListener("mousemove", handleMove);
          window.removeEventListener("mouseup", handleUp);
        };
        window.addEventListener("mousemove", handleMove);
        window.addEventListener("mouseup", handleUp);
      }
    },
    [pan.x, pan.y, onSelect]
  );

  // 为 DagNode 构建依赖来源标题
  const dependsOnTitlesOf = (task: TaskWithDeps) =>
    task.dependencies
      .map((d) => tasks.find((t) => t.id === d.dependsOnId)?.title)
      .filter(Boolean) as string[];

  return (
    <div
      ref={canvasRef}
      data-canvas="true"
      onMouseDown={handleCanvasMouseDown}
      className={cn(
        "relative h-full w-full overflow-hidden bg-surface-bright",
        isPanning ? "cursor-grabbing" : "cursor-grab"
      )}
      style={{
        backgroundImage:
          "radial-gradient(var(--outline-variant) 1px, transparent 1px)",
        backgroundSize: `${24 * scale}px ${24 * scale}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
      }}
    >
      {/* 缩放控件 */}
      <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-container-lowest p-1 shadow-lg">
        <button
          onClick={() => setScale((s) => Math.min(2, s + 0.1))}
          className="flex size-8 items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high"
          title="放大"
        >
          +
        </button>
        <button
          onClick={() => setScale((s) => Math.max(0.3, s - 0.1))}
          className="flex size-8 items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high"
          title="缩小"
        >
          −
        </button>
        <button
          onClick={() => {
            setScale(1);
            setPan({ x: 0, y: 0 });
          }}
          className="flex size-8 items-center justify-center rounded text-[10px] text-on-surface-variant hover:bg-surface-container-high"
          title="重置视图"
        >
          1:1
        </button>
      </div>

      {/* 缩放比例提示 */}
      <div className="absolute left-4 top-4 z-20 rounded-md border border-outline-variant bg-surface-container-lowest px-2 py-1 text-xs text-on-surface-variant">
        {Math.round(scale * 100)}%
      </div>

      {/* 可缩放平移的内容层 */}
      <div
        data-canvas="true"
        className="absolute left-0 top-0 origin-top-left"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
        }}
      >
        {/* SVG 连线层 */}
        <svg
          className="pointer-events-none absolute left-0 top-0"
          style={{ width: 10000, height: 10000, overflow: "visible" }}
        >
          {edges.map(({ source, target }, i) => {
            const sp = positionOf(source);
            const tp = positionOf(target);
            // 源右侧中点 → 目标左侧中点
            const x1 = sp.x + NODE_WIDTH;
            const y1 = sp.y + NODE_HEIGHT / 2;
            const x2 = tp.x;
            const y2 = tp.y + NODE_HEIGHT / 2;
            const dx = Math.abs(x2 - x1) / 2;
            const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
            return (
              <g key={i}>
                <path
                  d={path}
                  fill="none"
                  stroke="var(--outline)"
                  strokeWidth={1.5}
                  strokeDasharray="5 5"
                />
                {/* 箭头 */}
                <polygon
                  points={`${x2},${y2} ${x2 - 8},${y2 - 4} ${x2 - 8},${y2 + 4}`}
                  fill="var(--outline)"
                />
              </g>
            );
          })}
        </svg>

        {/* 节点层 */}
        {tasks.map((task) => (
          <DagNode
            key={task.id}
            task={{ ...task, ...positionOf(task) }}
            selected={selectedId === task.id}
            dependsOnTitles={dependsOnTitlesOf(task)}
            onSelect={onSelect}
            onDragStart={onDragStart}
            onDrag={(id, dx, dy) => {
              // 屏幕位移 → 画布坐标位移(补偿缩放)
              onDrag(id, dx / scale, dy / scale);
            }}
            onDragEnd={() => {
              // 读最新 livePosition(ref,避免闭包捕获过期值)
              const p = livePositionsRef.current[task.id] ?? positionOf(task);
              onDragEnd(task.id, p.x, p.y);
            }}
            onCycleStatus={onCycleStatus}
          />
        ))}

        {tasks.length === 0 && (
          <div className="flex h-64 w-96 items-center justify-center text-sm text-outline">
            画布为空,点击右下角 + 新建任务
          </div>
        )}
      </div>
    </div>
  );
}

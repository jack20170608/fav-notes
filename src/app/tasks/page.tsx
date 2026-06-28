"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import { Plus, ListChecks } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { DagCanvas } from "@/components/tasks/DagCanvas";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { TaskDialog } from "@/components/tasks/TaskDialog";
import { IconAction } from "@/components/ui/icon-action";
import { Task, TaskStatus, TaskWithDeps } from "@/types";
import { nextStatus } from "@/components/tasks/status-config";

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskWithDeps[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [livePositions, setLivePositions] = useState<Record<string, { x: number; y: number }>>({});

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/tasks");
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTasks();
  }, []);

  const refresh = () => {
    fetchTasks();
    setLivePositions({});
  };

  // New Entry → 新建任务(打开弹窗)
  const handleNewEntry = useCallback(() => {
    setEditingTask(null);
    setDialogOpen(true);
  }, []);

  const handleSaveTask = async (data: {
    title: string;
    description: string;
    status: TaskStatus;
    progress: number;
  }) => {
    try {
      if (editingTask) {
        const res = await fetch(`/api/tasks/${editingTask.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          toast.success("任务已更新");
          refresh();
        } else {
          toast.error("更新失败");
        }
      } else {
        // 新建:放在一个不重叠的位置
        const offset = tasks.length * 40;
        const res = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, x: 80 + offset, y: 80 + offset }),
        });
        if (res.ok) {
          const created = await res.json();
          toast.success("任务已创建");
          setSelectedId(created.id);
          refresh();
        } else {
          toast.error("创建失败");
        }
      }
    } catch (error) {
      toast.error("操作失败");
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("任务已删除");
        if (selectedId === id) setSelectedId(null);
        refresh();
      } else {
        toast.error("删除失败");
      }
    } catch (error) {
      toast.error("删除失败");
    }
  };

  const handleCycleStatus = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const next = nextStatus(task.status);
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) {
        refresh();
      }
    } catch (error) {
      toast.error("状态切换失败");
    }
  };

  // 拖拽起点:记录拖拽开始时节点的真实位置(livePosition ?? 原始坐标)
  // 避免二次拖拽时用数据库原始坐标导致跳回
  const dragStartRef = useRef<Record<string, { x: number; y: number }>>({});

  const handleDragStart = useCallback((id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const start = livePositions[id] ?? { x: task.x, y: task.y };
    dragStartRef.current[id] = start;
  }, [tasks, livePositions]);

  // 拖拽:实时更新本地位置,不调 API
  // dx/dy 是相对拖拽起点的屏幕位移(已由 DagCanvas 补偿缩放),
  // 用拖拽起点的真实位置 + 位移,避免用数据库原始坐标导致二次拖拽跳回
  const handleDrag = useCallback((id: string, dx: number, dy: number) => {
    setLivePositions((prev) => {
      const start = dragStartRef.current[id];
      if (!start) return prev;
      return { ...prev, [id]: { x: start.x + dx, y: start.y + dy } };
    });
  }, []);

  // 拖拽结束:持久化坐标
  const handleDragEnd = async (id: string, x: number, y: number) => {
    try {
      await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ x, y }),
      });
    } catch (error) {
      toast.error("位置保存失败");
    }
  };

  // 依赖管理
  const handleAddDependency = async (taskId: string, dependsOnId: string) => {
    try {
      const res = await fetch("/api/tasks/dependencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, dependsOnId }),
      });
      if (res.ok) {
        toast.success("依赖已添加");
        refresh();
      } else {
        const err = await res.json();
        toast.error(err.error || "添加失败");
      }
    } catch (error) {
      toast.error("添加失败");
    }
  };

  const handleRemoveDependency = async (taskId: string, dependsOnId: string) => {
    try {
      const res = await fetch(
        `/api/tasks/dependencies?taskId=${taskId}&dependsOnId=${dependsOnId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        toast.success("依赖已移除");
        refresh();
      }
    } catch (error) {
      toast.error("移除失败");
    }
  };

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task);
    setDialogOpen(true);
  }, []);

  const selectedTask = tasks.find((t) => t.id === selectedId) ?? null;

  return (
    <AppShell onNewEntry={handleNewEntry}>
      {/* 工具栏 */}
      <div className="flex shrink-0 items-center justify-between border-b border-outline-variant bg-surface-container-low px-4 py-2">
        <div className="flex items-center gap-2 text-sm text-on-surface-variant">
          <ListChecks className="size-4" />
          <span>
            {isLoading
              ? "加载中..."
              : `${tasks.length} 个任务节点`}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-outline">
          滚轮缩放 · 空白拖拽平移 · 点击状态条切换状态
        </div>
      </div>

      {/* 画布 + 详情面板 */}
      <div className="relative flex-1 overflow-hidden">
        <DagCanvas
          tasks={tasks}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onDrag={handleDrag}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onCycleStatus={handleCycleStatus}
          livePositions={livePositions}
        />

        {selectedTask && (
          <TaskDetailPanel
            task={selectedTask}
            allTasks={tasks}
            onClose={() => setSelectedId(null)}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onCycleStatus={handleCycleStatus}
            onAddDependency={handleAddDependency}
            onRemoveDependency={handleRemoveDependency}
          />
        )}

        {/* 新建 FAB */}
        <IconAction
          label="新建任务"
          variant="default"
          size="icon-lg"
          onClick={handleNewEntry}
          side="left"
          className="absolute bottom-6 left-6 z-20 rounded-full shadow-lg"
        >
          <Plus className="size-5" />
        </IconAction>
      </div>

      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editingTask}
        onSave={handleSaveTask}
      />
    </AppShell>
  );
}

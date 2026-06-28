"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Task, TaskStatus } from "@/types";

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "待办" },
  { value: "WIP", label: "进行中" },
  { value: "DONE", label: "已完成" },
  { value: "BLOCKED", label: "已阻塞" },
];

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task | null;
  onSave: (data: {
    title: string;
    description: string;
    status: TaskStatus;
    progress: number;
  }) => void;
}

export function TaskDialog({
  open,
  onOpenChange,
  task,
  onSave,
}: TaskDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("TODO");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setProgress(task.progress);
    } else {
      setTitle("");
      setDescription("");
      setStatus("TODO");
      setProgress(0);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [task, open]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), description, status, progress });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{task ? "编辑任务" : "新建任务"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="task-title">标题</Label>
            <Input
              id="task-title"
              placeholder="任务标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
              }}
              autoFocus
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="task-desc">描述</Label>
            <Textarea
              id="task-desc"
              placeholder="任务描述(可选)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[80px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="task-status">状态</Label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="task-progress">进度: {progress}%</Label>
              <input
                id="task-progress"
                type="range"
                min={0}
                max={100}
                step={10}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="h-9 accent-brand"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSave} disabled={!title.trim()}>
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

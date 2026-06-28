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
import { Button } from "@/components/ui/button";
import { Notebook, NotebookTreeNode } from "@/types";

interface NotebookDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notebook: NotebookTreeNode | null;
  parentId: string | null;
  onSave: (name: string, parentId: string | null) => void;
}

export function NotebookDialog({
  open,
  onOpenChange,
  notebook,
  parentId,
  onSave,
}: NotebookDialogProps) {
  const [name, setName] = useState("");
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [allNotebooks, setAllNotebooks] = useState<Notebook[]>([]);

  useEffect(() => {
    // prop→本地草稿同步:打开编辑实体时初始化表单属合法场景
    /* eslint-disable react-hooks/set-state-in-effect */
    if (notebook) {
      setName(notebook.name);
      setSelectedParentId(notebook.parentId);
    } else {
      setName("");
      setSelectedParentId(parentId);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [notebook, parentId, open]);

  // Fetch all notebooks for parent selection
  useEffect(() => {
    if (open) {
      fetch("/api/notebooks")
        .then((res) => res.json())
        .then((data) => setAllNotebooks(data))
        .catch(console.error);
    }
  }, [open]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name.trim(), selectedParentId);
    onOpenChange(false);
  };

  // Build flat list for parent selector
  const getAvailableParents = (): Notebook[] => {
    // Filter out self and descendants to prevent circular reference
    const excludeIds = new Set<string>();
    const addIdsRecursively = (nb: NotebookTreeNode) => {
      excludeIds.add(nb.id);
      nb.children?.forEach(addIdsRecursively);
    };
    if (notebook) {
      addIdsRecursively(notebook);
    }
    return allNotebooks.filter((c) => !excludeIds.has(c.id));
  };

  const availableParents = getAvailableParents();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>
            {notebook ? "编辑笔记本" : "新建笔记本"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Input
            placeholder="笔记本名称"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
            }}
          />
          {availableParents.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-sm text-muted-foreground">父笔记本 (可选)</label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={selectedParentId || ""}
                onChange={(e) => setSelectedParentId(e.target.value || null)}
              >
                <option value="">无 (顶级笔记本)</option>
                {availableParents.map((nb) => (
                  <option key={nb.id} value={nb.id}>
                    {nb.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSave} disabled={!name.trim()}>
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

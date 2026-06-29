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
import { Category, CategoryTreeNode } from "@/types";

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: CategoryTreeNode | null;
  parentId: string | null;
  onSave: (name: string, parentId: string | null) => void;
  type?: "note" | "bookmark";
}

export function CategoryDialog({
  open,
  onOpenChange,
  category,
  parentId,
  onSave,
  type = "note",
}: CategoryDialogProps) {
  const [name, setName] = useState("");
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [allCategories, setAllCategories] = useState<Category[]>([]);

  useEffect(() => {
    // prop→本地草稿同步:打开编辑实体时初始化表单属合法场景
    /* eslint-disable react-hooks/set-state-in-effect */
    if (category) {
      setName(category.name);
      setSelectedParentId(category.parentId);
    } else {
      setName("");
      setSelectedParentId(parentId);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [category, parentId, open]);

  // Fetch all categories for parent selection
  useEffect(() => {
    if (open) {
      fetch(`/api/categories?type=${type}`)
        .then((res) => res.json())
        .then((data) => setAllCategories(data))
        .catch(console.error);
    }
  }, [open, type]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name.trim(), selectedParentId);
    onOpenChange(false);
  };

  // Build flat list for parent selector
  const getAvailableParents = (): Category[] => {
    // Filter out self and descendants to prevent circular reference
    const excludeIds = new Set<string>();
    const addIdsRecursively = (cat: CategoryTreeNode) => {
      excludeIds.add(cat.id);
      cat.children?.forEach(addIdsRecursively);
    };
    if (category) {
      addIdsRecursively(category);
    }
    return allCategories.filter((c) => !excludeIds.has(c.id));
  };

  const availableParents = getAvailableParents();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>
            {category ? "编辑分类" : "新建分类"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Input
            placeholder="分类名称"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
            }}
          />
          {availableParents.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-sm text-muted-foreground">父分类 (可选)</label>
              <select
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={selectedParentId || ""}
                onChange={(e) => setSelectedParentId(e.target.value || null)}
              >
                <option value="">无 (顶级分类)</option>
                {availableParents.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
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
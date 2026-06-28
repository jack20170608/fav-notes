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
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { Bookmark, CategoryTreeNode, FetchMetadata } from "@/types";

interface BookmarkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookmark: Bookmark | null;
  categories: CategoryTreeNode[];
  defaultCategoryId: string | null;
  onSave: (bookmark: Partial<Bookmark>) => void;
}

export function BookmarkDialog({
  open,
  onOpenChange,
  bookmark,
  categories,
  defaultCategoryId,
  onSave,
}: BookmarkDialogProps) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [favicon, setFavicon] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // prop→本地草稿同步:打开编辑实体时初始化表单属合法场景
    /* eslint-disable react-hooks/set-state-in-effect */
    if (bookmark) {
      setUrl(bookmark.url);
      setTitle(bookmark.title);
      setDescription(bookmark.description || "");
      setFavicon(bookmark.favicon || "");
      setCategoryId(bookmark.categoryId);
      let parsedTags: string[] = [];
      try {
        parsedTags = JSON.parse(bookmark?.tags || "[]");
      } catch {
        parsedTags = [];
      }
      setTags(parsedTags);
    } else {
      setUrl("");
      setTitle("");
      setDescription("");
      setFavicon("");
      setCategoryId(defaultCategoryId);
      setTags([]);
    }
    setTagInput("");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [bookmark, defaultCategoryId, open]);

  const handleFetchMetadata = async () => {
    if (!url) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/bookmarks/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (response.ok) {
        const data: FetchMetadata = await response.json();
        if (!title) setTitle(data.title);
        if (!description) setDescription(data.description);
        if (!favicon) setFavicon(data.favicon);
      }
    } catch (error) {
      console.error("Failed to fetch metadata:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleSave = () => {
    onSave({
      ...(bookmark?.id && { id: bookmark.id }),
      url,
      title,
      description: description || null,
      favicon: favicon || null,
      tags: JSON.stringify(tags),
      categoryId,
    });
    onOpenChange(false);
  };

  // Flatten categories for select
  const flattenCategories = (cats: CategoryTreeNode[], prefix = ""): { id: string; name: string }[] => {
    return cats.reduce<{ id: string; name: string }[]>((acc, cat) => {
      acc.push({ id: cat.id, name: prefix + cat.name });
      if (cat.children?.length) {
        acc.push(...flattenCategories(cat.children, prefix + "  "));
      }
      return acc;
    }, []);
  };

  const flatCategories = flattenCategories(categories);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{bookmark ? "编辑书签" : "新建书签"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex gap-2">
            <Input
              placeholder="输入 URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={handleFetchMetadata}
              disabled={!url || isLoading}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "获取信息"}
            </Button>
          </div>
          {favicon && (
            <div className="flex items-center gap-2">
              <img src={favicon} alt="" className="h-6 w-6" onError={(e) => {(e.target as HTMLImageElement).style.display = "none"}} />
              <span className="text-sm text-muted-foreground">{new URL(url).hostname}</span>
            </div>
          )}
          <Input
            placeholder="标题"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            placeholder="描述 (可选)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="space-y-1.5">
            <label className="text-sm text-muted-foreground">分类 (可选)</label>
            <select
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              value={categoryId || ""}
              onChange={(e) => setCategoryId(e.target.value || null)}
            >
              <option value="">未分类</option>
              {flatCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => handleRemoveTag(tag)}>
                {tag} ×
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="添加标签 (回车确认)"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <Button type="button" variant="secondary" onClick={handleAddTag}>
              添加
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button onClick={handleSave} disabled={!url || !title}>
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
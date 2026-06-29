"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bold,
  Italic,
  Link as LinkIcon,
  Code,
  Image as ImageIcon,
  ListChecks,
  Save,
  Eye,
  Pencil,
  Pin,
  Star,
  Trash2,
  FileText,
  Tags,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { IconAction } from "@/components/ui/icon-action";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Note, Category } from "@/types";

interface MarkdownEditorProps {
  note: Note | null;
  onSave: (note: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onTogglePin: (note: Note) => void;
  onToggleStar: (note: Note) => void;
  categories?: Category[];
}

type ViewMode = "edit" | "preview";

export function MarkdownEditor({
  note,
  onSave,
  onDelete,
  onTogglePin,
  onToggleStar,
  categories = [],
}: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("edit");
  const [dirty, setDirty] = useState(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setSelectedCategoryIds(note.categoryIds || []);
    } else {
      setTitle("");
      setContent("");
      setSelectedCategoryIds([]);
    }
    setDirty(false);
    setViewMode("edit");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [note]);

  const wrapSelection = useCallback(
    (before: string, after: string = before, placeholder = "") => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selected = content.slice(start, end) || placeholder;
      const next =
        content.slice(0, start) + before + selected + after + content.slice(end);
      setContent(next);
      setDirty(true);
      requestAnimationFrame(() => {
        textarea.focus();
        const pos = start + before.length + selected.length + after.length;
        textarea.setSelectionRange(pos, pos);
      });
    },
    [content],
  );

  const insertLinePrefix = useCallback(
    (prefix: string) => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const lineStart = content.lastIndexOf("\n", start - 1) + 1;
      const next = content.slice(0, lineStart) + prefix + content.slice(lineStart);
      setContent(next);
      setDirty(true);
      requestAnimationFrame(() => textarea.focus());
    },
    [content],
  );

  const insertLink = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.slice(start, end) || "链接文本";
    const next =
      content.slice(0, start) + `[${selected}](https://)` + content.slice(end);
    setContent(next);
    setDirty(true);
    requestAnimationFrame(() => {
      textarea.focus();
      const pos = start + selected.length + 3;
      textarea.setSelectionRange(pos, pos + 8);
    });
  }, [content]);

  const handleSave = () => {
    if (!note) return;
    onSave({
      ...note,
      title: title || "无标题",
      content,
      categoryIds: selectedCategoryIds,
    });
    setDirty(false);
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
    setDirty(true);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  if (!note) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-surface-container-lowest p-12 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-surface-container-high text-outline">
          <FileText className="size-8" />
        </div>
        <div>
          <p className="text-sm font-medium text-on-surface-variant">未选中笔记</p>
          <p className="mt-1 text-xs text-outline">
            从左侧选择一篇笔记,或点击 New Entry 新建
          </p>
        </div>
      </div>
    );
  }

  // 获取选中的分类对象
  const selectedCategories = categories.filter((c) =>
    selectedCategoryIds.includes(c.id),
  );

  return (
    <section className="flex flex-1 flex-col overflow-hidden bg-surface-container-lowest">
      {/* 工具栏 */}
      <div className="flex h-11 shrink-0 items-center gap-1 border-b border-outline-variant bg-surface-container-low px-3">
        <IconAction label="加粗 (Ctrl+B)" variant="ghost" size="icon-sm" onClick={() => wrapSelection("**")}>
          <Bold className="size-4" />
        </IconAction>
        <IconAction label="斜体" variant="ghost" size="icon-sm" onClick={() => wrapSelection("*")}>
          <Italic className="size-4" />
        </IconAction>
        <Separator orientation="vertical" className="mx-1 h-5" />
        <IconAction label="链接" variant="ghost" size="icon-sm" onClick={insertLink}>
          <LinkIcon className="size-4" />
        </IconAction>
        <IconAction label="行内代码" variant="ghost" size="icon-sm" onClick={() => wrapSelection("`")}>
          <Code className="size-4" />
        </IconAction>
        <IconAction label="图片" variant="ghost" size="icon-sm" onClick={() => wrapSelection("![", "](https://)", "图片描述")}>
          <ImageIcon className="size-4" />
        </IconAction>
        <IconAction label="清单" variant="ghost" size="icon-sm" onClick={() => insertLinePrefix("- ")}>
          <ListChecks className="size-4" />
        </IconAction>

        <div className="flex-1" />

        {/* 视图切换 segmented control */}
        <div className="mr-1 flex rounded-lg bg-surface-container-high p-0.5">
          <button
            onClick={() => setViewMode("edit")}
            className={cn(
              "flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-all",
              viewMode === "edit"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-primary",
            )}
          >
            <Pencil className="size-3" /> 编辑
          </button>
          <button
            onClick={() => setViewMode("preview")}
            className={cn(
              "flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-all",
              viewMode === "preview"
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-text-primary",
            )}
          >
            <Eye className="size-3" /> 预览
          </button>
        </div>

        <Separator orientation="vertical" className="mx-1 h-5" />

        {/* 分类按钮 */}
        <div className="relative">
          <IconAction
            label="分类"
            variant="ghost"
            size="icon-sm"
            onClick={() => setShowCategoryPicker(!showCategoryPicker)}
          >
            <Tags className={cn("size-4", selectedCategoryIds.length > 0 && "text-brand")} />
          </IconAction>
          {showCategoryPicker && categories.length > 0 && (
            <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-lg border bg-surface p-2 shadow-lg">
              <div className="mb-2 text-xs text-outline">选择分类</div>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryToggle(category.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded px-2 py-1 text-sm hover:bg-surface-container-high",
                    selectedCategoryIds.includes(category.id) && "bg-surface-container-high",
                  )}
                >
                  <div
                    className={cn(
                      "size-4 rounded border",
                      selectedCategoryIds.includes(category.id)
                        ? "bg-primary border-primary"
                        : "border-outline",
                    )}
                  >
                    {selectedCategoryIds.includes(category.id) && (
                      <svg className="size-full text-on-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                  {category.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <Separator orientation="vertical" className="mx-1 h-5" />

        <IconAction
          label={note.isPinned ? "取消置顶" : "置顶"}
          variant="ghost"
          size="icon-sm"
          onClick={() => onTogglePin(note)}
        >
          <Pin className={cn("size-4", note.isPinned && "fill-current text-brand")} />
        </IconAction>
        <IconAction
          label={note.isStarred ? "取消收藏" : "收藏"}
          variant="ghost"
          size="icon-sm"
          onClick={() => onToggleStar(note)}
        >
          <Star className={cn("size-4", note.isStarred && "fill-yellow-500 text-yellow-500")} />
        </IconAction>
        <IconAction
          label="删除"
          variant="ghost"
          size="icon-sm"
          onClick={() => onDelete(note.id)}
          className="text-destructive"
        >
          <Trash2 className="size-4" />
        </IconAction>
        <Separator orientation="vertical" className="mx-1 h-5" />
        <Button size="sm" onClick={handleSave} disabled={!dirty} title="保存 (Ctrl+S)">
          <Save className="size-3.5" />
          保存
        </Button>
      </div>

      {/* 标题 */}
      <div className="border-b border-outline-variant px-6 py-3">
        <Input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setDirty(true);
          }}
          placeholder="笔记标题"
          className="h-9 border-0 px-0 text-xl font-semibold shadow-none focus-visible:ring-0"
        />
        {/* 显示已选分类 */}
        {selectedCategories.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {selectedCategories.map((cat) => (
              <Badge key={cat.id} variant="secondary" className="text-xs">
                {cat.name}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* 编辑区 / 预览区 */}
      <div className="flex-1 overflow-hidden">
        {viewMode === "edit" ? (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setDirty(true);
            }}
            placeholder="在此输入 Markdown 内容..."
            spellCheck={false}
            className="size-full resize-none bg-transparent px-6 py-4 font-mono text-sm leading-relaxed text-on-surface focus:outline-none"
          />
        ) : (
          <ScrollArea className="size-full">
            <div className="px-6 py-4">
              <div className="prose prose-sm max-w-none dark:prose-invert">
                {content ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {content}
                  </ReactMarkdown>
                ) : (
                  <span className="text-muted-foreground">预览区域为空</span>
                )}
              </div>
            </div>
          </ScrollArea>
        )}
      </div>

      {/* 状态栏 */}
      <div className="flex h-7 shrink-0 items-center justify-between border-t border-outline-variant bg-surface-container-low px-4 text-[11px] text-outline">
        <span>{content.length} 字符</span>
        <span className={cn(dirty && "font-medium text-brand")}>
          {dirty ? "未保存的更改" : "已保存"}
        </span>
      </div>
    </section>
  );
}
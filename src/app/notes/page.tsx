"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { CategoryTree } from "@/components/bookmarks/CategoryTree";
import { CategoryDialog } from "@/components/bookmarks/CategoryDialog";
import { MarkdownEditor } from "@/components/notes/MarkdownEditor";
import { Note, CategoryTreeNode, Category } from "@/types";
import { Plus, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

type CategoryFilter = string | "null" | "uncategorized" | undefined;

const ITEMS_PER_PAGE = 20;

export default function NotesPage() {
  const [tree, setTree] = useState<CategoryTreeNode[]>([]);
  const [allNotes, setAllNotes] = useState<Note[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryFilter>(undefined);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);

  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryTreeNode | null>(null);
  const [newCategoryParentId, setNewCategoryParentId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  // 获取选中的笔记
  const selectedNote = allNotes.find((n) => n.id === selectedNoteId) || null;

  const fetchTree = async () => {
    try {
      const response = await fetch("/api/categories/tree?type=note");
      if (response.ok) {
        const data = await response.json();
        setTree(data);
      }
    } catch (error) {
      console.error("Failed to fetch category tree:", error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories?type=note");
      if (response.ok) {
        const data = await response.json();
        setAllCategories(data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchAllNotes = async () => {
    try {
      const response = await fetch("/api/notes");
      if (response.ok) {
        const data = await response.json();
        setAllNotes(data);
      }
    } catch (error) {
      console.error("Failed to fetch notes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTree();
    fetchCategories();
    fetchAllNotes();
  }, []);

  // 重置分页当分类改变时
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategoryId, searchQuery]);

  const refresh = () => {
    fetchTree();
    fetchCategories();
    fetchAllNotes();
  };

  // 过滤笔记
  const filteredNotes = useMemo(() => {
    let notes = allNotes;

    // 按分类过滤
    if (!selectedCategoryId || selectedCategoryId === "uncategorized") {
      if (selectedCategoryId === "uncategorized" || selectedCategoryId === "null") {
        notes = notes.filter((n) => !n.categoryIds || n.categoryIds.length === 0);
      }
    } else if (selectedCategoryId) {
      notes = notes.filter((n) => n.categoryIds?.includes(selectedCategoryId));
    }

    // 按搜索词过滤
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      notes = notes.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query)
      );
    }

    // 按更新时间排序（置顶优先）
    return notes.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [allNotes, selectedCategoryId, searchQuery]);

  // 分页
  const totalPages = Math.ceil(filteredNotes.length / ITEMS_PER_PAGE);
  const paginatedNotes = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredNotes.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredNotes, currentPage]);

  // ---- 笔记操作 ----
  const handleSaveNote = async (note: Partial<Note>) => {
    try {
      const method = note.id ? "PUT" : "POST";
      const url = note.id ? `/api/notes/${note.id}` : "/api/notes";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(note),
      });
      if (response.ok) {
        const saved = await response.json();
        toast.success(note.id ? "笔记已更新" : "笔记已创建");
        setSelectedNoteId(saved.id);
        refresh();
      } else {
        toast.error("操作失败");
      }
    } catch (error) {
      toast.error("操作失败");
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      const response = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast.success("笔记已删除");
        if (selectedNoteId === id) setSelectedNoteId(null);
        refresh();
      } else {
        toast.error("删除失败");
      }
    } catch (error) {
      toast.error("删除失败");
    }
  };

  const handleTogglePin = async (note: Note) => {
    await handleSaveNote({ ...note, isPinned: !note.isPinned });
  };

  const handleToggleStar = async (note: Note) => {
    await handleSaveNote({ ...note, isStarred: !note.isStarred });
  };

  // New Entry → 新建笔记
  const handleNewNote = useCallback(() => {
    handleSaveNote({ title: "无标题", content: "" });
  }, []);

  // ---- 分类操作 ----
  const handleAddCategory = useCallback((parentId: string | null = null) => {
    setEditingCategory(null);
    setNewCategoryParentId(parentId);
    setCategoryDialogOpen(true);
  }, []);

  const handleEditCategory = useCallback((category: CategoryTreeNode) => {
    setEditingCategory(category);
    setNewCategoryParentId(null);
    setCategoryDialogOpen(true);
  }, []);

  const handleDeleteCategory = async (id: string) => {
    try {
      const response = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast.success("分类已删除");
        if (selectedCategoryId === id) setSelectedCategoryId(undefined);
        refresh();
      } else {
        toast.error("删除失败");
      }
    } catch (error) {
      toast.error("删除失败");
    }
  };

  const handleSaveCategory = async (name: string, parentId: string | null) => {
    try {
      const method = editingCategory?.id ? "PUT" : "POST";
      const url = editingCategory?.id
        ? `/api/categories/${editingCategory.id}`
        : "/api/categories";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, parentId, type: "note" }),
      });
      if (response.ok) {
        toast.success(editingCategory?.id ? "分类已更新" : "分类已创建");
        refresh();
      } else {
        toast.error("操作失败");
      }
    } catch (error) {
      toast.error("操作失败");
    }
  };

  const leftPanel = (
    <aside className="w-56 shrink-0 overflow-hidden border-r border-outline-variant bg-surface-container-low">
      <CategoryTree
        categories={tree}
        selectedId={selectedCategoryId}
        onSelect={(id) => setSelectedCategoryId(id ?? undefined)}
        onEdit={handleEditCategory}
        onDelete={handleDeleteCategory}
        onAddChild={handleAddCategory}
        type="note"
        showUncategorized
        onSelectUncategorized={() => setSelectedCategoryId("uncategorized")}
      />
    </aside>
  );

  return (
    <AppShell leadingPanel={leftPanel} onNewEntry={handleNewNote}>
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* 左侧：笔记列表区域 */}
        <div className="w-80 shrink-0 border-r border-outline-variant flex flex-col bg-surface">
          {/* 搜索栏 + 新建按钮 */}
          <div className="flex items-center gap-2 border-b border-outline-variant p-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索笔记..."
              className="flex-1 h-9 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-sm focus:border-primary focus:outline-none"
            />
            <Button size="sm" onClick={handleNewNote} className="shrink-0">
              <Plus className="size-4" />
            </Button>
          </div>

          {/* 笔记列表 */}
          <div className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="text-center text-sm text-outline py-8">加载中...</div>
            ) : paginatedNotes.length === 0 ? (
              <div className="text-center text-sm text-outline py-8">
                {searchQuery ? "没有匹配的笔记" : "暂无笔记"}
              </div>
            ) : (
              <div className="divide-y divide-outline-variant">
                {paginatedNotes.map((note) => (
                  <button
                    key={note.id}
                    onClick={() => setSelectedNoteId(note.id)}
                    className={`w-full text-left px-3 py-2.5 hover:bg-surface-container-high transition-colors ${
                      selectedNoteId === note.id
                        ? "bg-secondary-container"
                        : ""
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <FileText className="size-4 mt-0.5 shrink-0 text-outline" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">
                          {note.isPinned && <span className="text-brand mr-1">📌</span>}
                          {note.title || "无标题"}
                        </div>
                        <div className="text-xs text-outline truncate mt-0.5">
                          {note.content?.slice(0, 50) || "无内容"}
                        </div>
                        <div className="text-xs text-outline mt-1">
                          {new Date(note.updatedAt).toLocaleDateString("zh-CN")}
                          {note.categoryIds && note.categoryIds.length > 0 && (
                            <span className="ml-2 text-brand">
                              {note.categoryIds.length} 个分类
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-outline-variant px-3 py-2 bg-surface-container-low">
              <span className="text-xs text-outline">
                第 {currentPage}/{totalPages} 页
              </span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* 右侧：编辑器区域 */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <MarkdownEditor
            note={selectedNote}
            onSave={handleSaveNote}
            onDelete={handleDeleteNote}
            onTogglePin={handleTogglePin}
            onToggleStar={handleToggleStar}
            categories={allCategories}
          />
        </div>
      </div>

      <CategoryDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        category={editingCategory}
        parentId={newCategoryParentId}
        onSave={handleSaveCategory}
      />
    </AppShell>
  );
}
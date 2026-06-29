"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { BookmarkCard } from "@/components/bookmarks/BookmarkCard";
import { BookmarkDialog } from "@/components/bookmarks/BookmarkDialog";
import { CategoryTree } from "@/components/bookmarks/CategoryTree";
import { CategoryDialog } from "@/components/bookmarks/CategoryDialog";
import { Bookmark, CategoryTreeNode } from "@/types";

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [categories, setCategories] = useState<CategoryTreeNode[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);

  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryTreeNode | null>(null);
  const [newCategoryParentId, setNewCategoryParentId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories/tree?type=bookmark");
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchBookmarks = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("q", searchQuery);
      if (selectedCategoryId && selectedCategoryId !== "uncategorized") {
        params.set("categoryId", selectedCategoryId);
      }

      const endpoint = searchQuery
        ? `/api/bookmarks/search?${params.toString()}`
        : `/api/bookmarks${params.toString() ? `?${params.toString()}` : ""}`;

      const response = await fetch(endpoint);
      if (response.ok) {
        let data = await response.json();

        // Handle "uncategorized" filter
        if (selectedCategoryId === "uncategorized") {
          data = data.filter((b: Bookmark) => !b.categoryId);
        }

        setBookmarks(data);
      }
    } catch (error) {
      console.error("Failed to fetch bookmarks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // 数据加载:拉取分类树属合法同步场景
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCategories();
  }, []);

  useEffect(() => {
    // 数据加载:按搜索/分类拉取书签属合法同步场景
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBookmarks();
  }, [searchQuery, selectedCategoryId]);

  // 监听 SideNav 的 New Entry 广播
  const handleNewBookmark = useCallback(() => {
    setEditingBookmark(null);
    setBookmarkDialogOpen(true);
  }, []);

  const handleSaveBookmark = async (bookmark: Partial<Bookmark>) => {
    try {
      const method = bookmark.id ? "PUT" : "POST";
      const url = bookmark.id ? `/api/bookmarks/${bookmark.id}` : "/api/bookmarks";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookmark),
      });

      if (response.ok) {
        toast.success(bookmark.id ? "书签已更新" : "书签已创建");
        fetchBookmarks();
      } else {
        toast.error("操作失败");
      }
    } catch (error) {
      toast.error("操作失败");
    }
  };

  const handleDeleteBookmark = async (id: string) => {
    try {
      const response = await fetch(`/api/bookmarks/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("书签已删除");
        fetchBookmarks();
      } else {
        toast.error("删除失败");
      }
    } catch (error) {
      toast.error("删除失败");
    }
  };

  const handleToggleArchive = async (bookmark: Bookmark) => {
    await handleSaveBookmark({ ...bookmark, isArchived: !bookmark.isArchived });
  };

  const handleEditBookmark = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setBookmarkDialogOpen(true);
  };

  // Category handlers
  const handleAddCategory = (parentId: string | null = null) => {
    setEditingCategory(null);
    setNewCategoryParentId(parentId);
    setCategoryDialogOpen(true);
  };

  const handleEditCategory = (category: CategoryTreeNode) => {
    setEditingCategory(category);
    setNewCategoryParentId(null);
    setCategoryDialogOpen(true);
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("分类已删除");
        fetchCategories();
        if (selectedCategoryId === id) {
          setSelectedCategoryId(null);
        }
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
        body: JSON.stringify({ name, parentId }),
      });

      if (response.ok) {
        toast.success(editingCategory?.id ? "分类已更新" : "分类已创建");
        fetchCategories();
      } else {
        toast.error("操作失败");
      }
    } catch (error) {
      toast.error("操作失败");
    }
  };

  const categoryTreePanel = (
    <div className="w-56 shrink-0 overflow-y-auto border-r border-outline-variant bg-surface">
      <CategoryTree
        categories={categories}
        selectedId={selectedCategoryId}
        onSelect={(id) => setSelectedCategoryId(id ?? null)}
        onEdit={handleEditCategory}
        onDelete={handleDeleteCategory}
        onAddChild={handleAddCategory}
        type="bookmark"
      />
    </div>
  );

  return (
    <AppShell leadingPanel={categoryTreePanel} onNewEntry={handleNewBookmark}>
      <div className="flex items-center gap-2 border-b border-outline-variant px-4 py-3">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索书签..."
          className="h-9 flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-sm focus:border-primary focus:outline-none"
        />
      </div>
      <div className="flex-1 overflow-auto p-4">
        {isLoading ? (
          <div className="text-center text-muted-foreground">加载中...</div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center text-muted-foreground">
            {searchQuery ? "没有找到匹配的书签" : "暂无书签，点击上方按钮创建"}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((bookmark) => (
              <BookmarkCard
                key={bookmark.id}
                bookmark={bookmark}
                onEdit={handleEditBookmark}
                onDelete={handleDeleteBookmark}
                onToggleArchive={handleToggleArchive}
              />
            ))}
          </div>
        )}
      </div>

      <BookmarkDialog
        open={bookmarkDialogOpen}
        onOpenChange={setBookmarkDialogOpen}
        bookmark={editingBookmark}
        categories={categories}
        defaultCategoryId={selectedCategoryId === "uncategorized" ? null : selectedCategoryId}
        onSave={handleSaveBookmark}
      />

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
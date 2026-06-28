"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { NotebookTree } from "@/components/notes/NotebookTree";
import { NotebookDialog } from "@/components/notes/NotebookDialog";
import { MarkdownEditor } from "@/components/notes/MarkdownEditor";
import { Note, NotebookTreeNode } from "@/types";

type NotebookFilter = string | "null" | undefined;

export default function NotesPage() {
  const [tree, setTree] = useState<NotebookTreeNode[]>([]);
  const [unfiledNotes, setUnfiledNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedNotebookId, setSelectedNotebookId] = useState<NotebookFilter>(undefined);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

  const [notebookDialogOpen, setNotebookDialogOpen] = useState(false);
  const [editingNotebook, setEditingNotebook] = useState<NotebookTreeNode | null>(null);
  const [newNotebookParentId, setNewNotebookParentId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const selectedNote = useFindNote(tree, unfiledNotes, selectedNoteId);

  const fetchTree = async () => {
    try {
      const response = await fetch("/api/notebooks/tree");
      if (response.ok) {
        const data = await response.json();
        setTree(data);
      }
    } catch (error) {
      console.error("Failed to fetch notebook tree:", error);
    }
  };

  const fetchUnfiledNotes = async () => {
    try {
      const response = await fetch("/api/notes?notebookId=null");
      if (response.ok) {
        const data = await response.json();
        setUnfiledNotes(data);
      }
    } catch (error) {
      console.error("Failed to fetch unfiled notes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // 数据加载:拉取笔记本树属合法同步场景
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTree();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUnfiledNotes();
  }, []);

  const refresh = () => {
    fetchTree();
    fetchUnfiledNotes();
  };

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
        // 新建笔记:根据其 notebookId 选中对应笔记本,让树自动展开并高亮新笔记
        if (!note.id) {
          setSelectedNotebookId(saved.notebookId ?? "null");
        }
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

  // New Entry → 新建笔记到当前选中的笔记本(或未归类)
  const handleNewNote = useCallback(() => {
    const notebookId =
      selectedNotebookId === undefined || selectedNotebookId === "null"
        ? null
        : selectedNotebookId;
    handleSaveNote({
      title: "无标题",
      content: "",
      notebookId,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNotebookId]);

  // 左栏点"新建笔记"按钮 → 指定笔记本
  const handleAddNote = useCallback(
    (notebookId: string | null) => {
      handleSaveNote({ title: "无标题", content: "", notebookId });
      setSelectedNotebookId(notebookId ?? "null");
    },
    [],
  );

  // ---- 笔记本操作 ----
  const handleAddNotebook = useCallback((parentId: string | null = null) => {
    setEditingNotebook(null);
    setNewNotebookParentId(parentId);
    setNotebookDialogOpen(true);
  }, []);

  const handleEditNotebook = useCallback((notebook: NotebookTreeNode) => {
    setEditingNotebook(notebook);
    setNewNotebookParentId(null);
    setNotebookDialogOpen(true);
  }, []);

  const handleDeleteNotebook = async (id: string) => {
    try {
      const response = await fetch(`/api/notebooks/${id}`, { method: "DELETE" });
      if (response.ok) {
        toast.success("笔记本已删除");
        if (selectedNotebookId === id) setSelectedNotebookId(undefined);
        refresh();
      } else {
        toast.error("删除失败");
      }
    } catch (error) {
      toast.error("删除失败");
    }
  };

  const handleSaveNotebook = async (name: string, parentId: string | null) => {
    try {
      const method = editingNotebook?.id ? "PUT" : "POST";
      const url = editingNotebook?.id
        ? `/api/notebooks/${editingNotebook.id}`
        : "/api/notebooks";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, parentId }),
      });
      if (response.ok) {
        toast.success(editingNotebook?.id ? "笔记本已更新" : "笔记本已创建");
        refresh();
      } else {
        toast.error("操作失败");
      }
    } catch (error) {
      toast.error("操作失败");
    }
  };

  const leftPanel = (
    <aside className="w-72 shrink-0 overflow-hidden border-r border-outline-variant bg-surface-container-low">
      <NotebookTree
        notebooks={tree}
        unfiledNotes={unfiledNotes}
        selectedNotebookId={selectedNotebookId}
        selectedNoteId={selectedNoteId}
        onSelectNotebook={setSelectedNotebookId}
        onSelectNote={(note) => setSelectedNoteId(note.id)}
        onAddNotebook={handleAddNotebook}
        onEditNotebook={handleEditNotebook}
        onDeleteNotebook={handleDeleteNotebook}
        onAddNote={handleAddNote}
      />
    </aside>
  );

  return (
    <AppShell leadingPanel={leftPanel} onNewEntry={handleNewNote}>
      {/* 搜索栏 */}
      <div className="flex shrink-0 items-center gap-2 border-b border-outline-variant px-4 py-2">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索笔记... (功能将在选中后过滤)"
          className="h-8 flex-1 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-sm focus:border-primary focus:outline-none"
        />
        {!selectedNote && (
          <span className="text-xs text-outline">
            {isLoading ? "加载中..." : "请从左侧选择笔记"}
          </span>
        )}
      </div>

      {/* 中间:编辑器 / 空状态 */}
      <MarkdownEditor
        note={selectedNote}
        onSave={handleSaveNote}
        onDelete={handleDeleteNote}
        onTogglePin={handleTogglePin}
        onToggleStar={handleToggleStar}
      />

      <NotebookDialog
        open={notebookDialogOpen}
        onOpenChange={setNotebookDialogOpen}
        notebook={editingNotebook}
        parentId={newNotebookParentId}
        onSave={handleSaveNotebook}
      />
    </AppShell>
  );
}

/** 从树+未归类中按 id 查找选中的笔记 */
function useFindNote(
  tree: NotebookTreeNode[],
  unfiledNotes: Note[],
  noteId: string | null,
): Note | null {
  if (!noteId) return null;
  const search = (nodes: NotebookTreeNode[]): Note | null => {
    for (const nb of nodes) {
      const found = nb.notes.find((n) => n.id === noteId);
      if (found) return found;
      const inChild = search(nb.children);
      if (inChild) return inChild;
    }
    return null;
  };
  return search(tree) ?? unfiledNotes.find((n) => n.id === noteId) ?? null;
}

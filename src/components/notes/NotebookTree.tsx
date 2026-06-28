"use client";

import { useState, useCallback } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  FolderIcon,
  FolderOpenIcon,
  Plus,
  Pencil,
  Trash2,
  Pin,
  Star,
  MoreHorizontal,
} from "lucide-react";
import { IconAction } from "@/components/ui/icon-action";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { NotebookTreeNode, Note } from "@/types";

const UNFILED_KEY = "__unfiled__";

interface NotebookTreeProps {
  notebooks: NotebookTreeNode[];
  unfiledNotes: Note[];
  selectedNotebookId: string | "null" | undefined;
  selectedNoteId: string | null;
  onSelectNotebook: (id: string | "null" | undefined) => void;
  onSelectNote: (note: Note) => void;
  onAddNotebook: (parentId: string | null) => void;
  onEditNotebook: (notebook: NotebookTreeNode) => void;
  onDeleteNotebook: (id: string) => void;
  onAddNote: (notebookId: string | null) => void;
}

export function NotebookTree({
  notebooks,
  unfiledNotes,
  selectedNotebookId,
  selectedNoteId,
  onSelectNotebook,
  onSelectNote,
  onAddNotebook,
  onEditNotebook,
  onDeleteNotebook,
  onAddNote,
}: NotebookTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const expandedKeys = ensureAncestorsExpanded(
    expanded,
    notebooks,
    selectedNotebookId,
  );

  const toggle = useCallback((key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const expand = useCallback((key: string) => {
    setExpanded((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }, []);

  const totalNotes = unfiledNotes.length + countAllNotes(notebooks);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <h3 className="text-[10px] font-medium uppercase tracking-widest text-outline">
          Notebooks
        </h3>
        <IconAction
          label="新建笔记本"
          variant="ghost"
          size="icon-xs"
          onClick={() => onAddNotebook(null)}
        >
          <Plus className="size-3.5" />
        </IconAction>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-0.5 px-2 pb-4">
          {/* 全部笔记 */}
          <TreeNodeButton
            label="全部笔记"
            icon={<FileText className="size-4 shrink-0" />}
            active={selectedNotebookId === undefined}
            onClick={() => onSelectNotebook(undefined)}
            count={totalNotes}
          />

          {/* 未归类 */}
          <UnfiledGroup
            notes={unfiledNotes}
            expanded={expandedKeys.has(UNFILED_KEY)}
            active={selectedNotebookId === "null"}
            selectedNoteId={selectedNoteId}
            onToggle={() => toggle(UNFILED_KEY)}
            onExpand={() => expand(UNFILED_KEY)}
            onSelectNotebook={() => {
              onSelectNotebook("null");
              expand(UNFILED_KEY);
            }}
            onSelectNote={onSelectNote}
            onAddNote={() => onAddNote(null)}
          />

          {/* Notebook 树 */}
          {notebooks.map((notebook) => (
            <NotebookTreeItem
              key={notebook.id}
              notebook={notebook}
              depth={0}
              expandedKeys={expandedKeys}
              selectedNotebookId={selectedNotebookId}
              selectedNoteId={selectedNoteId}
              onToggle={toggle}
              onExpand={expand}
              onSelectNotebook={onSelectNotebook}
              onSelectNote={onSelectNote}
              onAddNotebook={onAddNotebook}
              onEditNotebook={onEditNotebook}
              onDeleteNotebook={onDeleteNotebook}
              onAddNote={onAddNote}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function countAllNotes(notebooks: NotebookTreeNode[]): number {
  return notebooks.reduce(
    (sum, nb) => sum + nb.notes.length + countAllNotes(nb.children),
    0,
  );
}

function ensureAncestorsExpanded(
  expanded: Set<string>,
  notebooks: NotebookTreeNode[],
  selectedNotebookId: string | "null" | undefined,
): Set<string> {
  if (typeof selectedNotebookId !== "string") return expanded;
  const ancestors = new Set<string>();
  const find = (
    nodes: NotebookTreeNode[],
    target: string,
    path: string[],
  ): boolean => {
    for (const nb of nodes) {
      const cur = [...path, nb.id];
      if (nb.id === target) {
        cur.slice(0, -1).forEach((id) => ancestors.add(id));
        return true;
      }
      if (find(nb.children, target, cur)) return true;
    }
    return false;
  };
  find(notebooks, selectedNotebookId, []);
  if (ancestors.size === 0) return expanded;
  return new Set([...expanded, ...ancestors]);
}

function TreeNodeButton({
  label,
  icon,
  active,
  onClick,
  count,
}: {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors",
        active
          ? "bg-secondary-fixed font-medium text-on-secondary-fixed"
          : "text-on-surface-variant hover:bg-surface-container-high",
      )}
    >
      {icon}
      <span className="flex-1 truncate text-left">{label}</span>
      {count !== undefined && count > 0 && (
        <span className="rounded-full bg-surface-container-high px-1.5 text-[10px] text-on-surface-variant">
          {count}
        </span>
      )}
    </button>
  );
}

function NoteItem({
  note,
  selected,
  onSelect,
}: {
  note: Note;
  selected: boolean;
  onSelect: (note: Note) => void;
}) {
  return (
    <button
      onClick={() => onSelect(note)}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
        selected
          ? "bg-secondary-fixed font-medium text-on-secondary-fixed"
          : "text-on-surface-variant hover:bg-surface-container-high",
      )}
    >
      <FileText className="size-3.5 shrink-0" />
      <span className="flex-1 truncate text-left">
        {note.title || "无标题"}
      </span>
      {note.isPinned && <Pin className="size-3 shrink-0 fill-current" />}
      {note.isStarred && (
        <Star className="size-3 shrink-0 fill-yellow-500 text-yellow-500" />
      )}
    </button>
  );
}

interface GroupSharedProps {
  selectedNoteId: string | null;
  onSelectNote: (note: Note) => void;
  onAddNote: () => void;
}

function UnfiledGroup({
  notes,
  expanded,
  active,
  onToggle,
  onExpand,
  onSelectNotebook,
  ...rest
}: {
  notes: Note[];
  expanded: boolean;
  active: boolean;
  onToggle: () => void;
  onExpand: () => void;
  onSelectNotebook: () => void;
} & GroupSharedProps) {
  const { selectedNoteId, onSelectNote, onAddNote } = rest;
  return (
    <div className="px-1">
      <FolderRow
        label="未归类"
        active={active}
        expanded={expanded}
        hasChildren={notes.length > 0}
        onToggle={onToggle}
        onSelect={onSelectNotebook}
        onAdd={onAddNote}
        count={notes.length}
      />
      {expanded &&
        notes.map((note) => (
          <div key={note.id} className="pl-4">
            <NoteItem
              note={note}
              selected={selectedNoteId === note.id}
              onSelect={onSelectNote}
            />
          </div>
        ))}
    </div>
  );
}

function FolderRow({
  label,
  active,
  expanded,
  hasChildren,
  onToggle,
  onSelect,
  onAdd,
  count,
}: {
  label: string;
  active: boolean;
  expanded: boolean;
  hasChildren: boolean;
  onToggle: () => void;
  onSelect: () => void;
  onAdd: () => void;
  count?: number;
}) {
  return (
    <div
      className={cn(
        "group flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm transition-colors",
        active
          ? "bg-secondary-fixed font-medium text-on-secondary-fixed"
          : "text-on-surface-variant hover:bg-surface-container-high",
      )}
    >
      {hasChildren ? (
        <button onClick={onToggle} className="rounded p-0.5 hover:bg-accent">
          {expanded ? (
            <ChevronDown className="size-3.5" />
          ) : (
            <ChevronRight className="size-3.5" />
          )}
        </button>
      ) : (
        <span className="w-[18px]" />
      )}
      <button onClick={onSelect} className="flex flex-1 items-center gap-2">
        {expanded ? (
          <FolderOpenIcon className="size-4 shrink-0 text-brand" />
        ) : (
          <FolderIcon className="size-4 shrink-0 text-brand" />
        )}
        <span className="truncate">{label}</span>
        {count !== undefined && count > 0 && (
          <span className="rounded-full bg-surface-container-high px-1.5 text-[10px] text-on-surface-variant">
            {count}
          </span>
        )}
      </button>
      <IconAction
        label="新建笔记"
        variant="ghost"
        size="icon-xs"
        onClick={(e) => {
          e?.stopPropagation();
          onAdd();
        }}
        className="opacity-0 transition-opacity group-hover:opacity-100"
      >
        <Plus className="size-3.5" />
      </IconAction>
    </div>
  );
}

interface NotebookTreeItemProps {
  notebook: NotebookTreeNode;
  depth: number;
  expandedKeys: Set<string>;
  selectedNotebookId: string | "null" | undefined;
  selectedNoteId: string | null;
  onToggle: (key: string) => void;
  onExpand: (key: string) => void;
  onSelectNotebook: (id: string | "null" | undefined) => void;
  onSelectNote: (note: Note) => void;
  onAddNotebook: (parentId: string | null) => void;
  onEditNotebook: (notebook: NotebookTreeNode) => void;
  onDeleteNotebook: (id: string) => void;
  onAddNote: (notebookId: string | null) => void;
}

function NotebookTreeItem({
  notebook,
  depth,
  expandedKeys,
  selectedNotebookId,
  selectedNoteId,
  onToggle,
  onExpand,
  onSelectNotebook,
  onSelectNote,
  onAddNotebook,
  onEditNotebook,
  onDeleteNotebook,
  onAddNote,
}: NotebookTreeItemProps) {
  const hasChildren = notebook.children.length > 0;
  const hasNotes = notebook.notes.length > 0;
  const isExpanded = expandedKeys.has(notebook.id);
  const isSelected = selectedNotebookId === notebook.id;
  const totalChildren = notebook.notes.length + notebook.children.length;

  const indentStyle = { paddingLeft: `${depth * 12}px` };

  return (
    <div style={indentStyle}>
      <div
        className={cn(
          "group flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm transition-colors",
          isSelected
            ? "bg-secondary-fixed font-medium text-on-secondary-fixed"
            : "text-on-surface-variant hover:bg-surface-container-high",
        )}
      >
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle(notebook.id);
            }}
            className="rounded p-0.5 hover:bg-accent"
          >
            {isExpanded ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
          </button>
        ) : (
          <span className="w-[18px]" />
        )}

        <button
          onClick={() => {
            onSelectNotebook(notebook.id);
            onExpand(notebook.id);
          }}
          className="flex flex-1 items-center gap-2"
        >
          {isExpanded ? (
            <FolderOpenIcon className="size-4 shrink-0 text-brand" />
          ) : (
            <FolderIcon className="size-4 shrink-0 text-brand" />
          )}
          <span className="truncate">{notebook.name}</span>
          {totalChildren > 0 && (
            <span className="rounded-full bg-surface-container-high px-1.5 text-[10px] text-on-surface-variant">
              {totalChildren}
            </span>
          )}
        </button>

        <IconAction
          label="新建笔记"
          variant="ghost"
          size="icon-xs"
          onClick={(e) => {
            e?.stopPropagation();
            onAddNote(notebook.id);
          }}
          className="opacity-0 transition-opacity group-hover:opacity-100"
        >
          <Plus className="size-3.5" />
        </IconAction>

        <DropdownMenu>
          <DropdownMenuTrigger>
            <div
              onClick={(e) => e.stopPropagation()}
              className="cursor-pointer rounded p-0.5 opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100"
            >
              <MoreHorizontal className="size-3.5" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAddNote(notebook.id)}>
              <Plus className="mr-2 size-3.5" />
              新建笔记
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddNotebook(notebook.id)}>
              <FolderIcon className="mr-2 size-3.5" />
              新建子笔记本
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEditNotebook(notebook)}>
              <Pencil className="mr-2 size-3.5" />
              重命名
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDeleteNotebook(notebook.id)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 size-3.5" />
              删除
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {isExpanded && (
        <div>
          {hasNotes &&
            notebook.notes.map((note) => (
              <div key={note.id} className="pl-4">
                <NoteItem
                  note={note}
                  selected={selectedNoteId === note.id}
                  onSelect={onSelectNote}
                />
              </div>
            ))}
          {notebook.children.map((child) => (
            <NotebookTreeItem
              key={child.id}
              notebook={child}
              depth={depth + 1}
              expandedKeys={expandedKeys}
              selectedNotebookId={selectedNotebookId}
              selectedNoteId={selectedNoteId}
              onToggle={onToggle}
              onExpand={onExpand}
              onSelectNotebook={onSelectNotebook}
              onSelectNote={onSelectNote}
              onAddNotebook={onAddNotebook}
              onEditNotebook={onEditNotebook}
              onDeleteNotebook={onDeleteNotebook}
              onAddNote={onAddNote}
            />
          ))}
          {!hasNotes && !hasChildren && (
            <div className="pl-6 py-1 text-[11px] text-outline">空</div>
          )}
        </div>
      )}
    </div>
  );
}

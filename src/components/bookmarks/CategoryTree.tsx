"use client";

import { useState } from "react";
import { FolderIcon, FolderOpenIcon, ChevronRight, ChevronDown, MoreHorizontal, Plus, Pencil, Trash2, FileText, Bookmark } from "lucide-react";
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
import { CategoryTreeNode } from "@/types";

interface CategoryTreeProps {
  categories: CategoryTreeNode[];
  selectedId: string | null | undefined;
  onSelect: (id: string | null | undefined) => void;
  onEdit: (category: CategoryTreeNode) => void;
  onDelete: (id: string) => void;
  onAddChild: (parentId: string) => void;
  type?: "note" | "bookmark";
  showUncategorized?: boolean;
  onSelectUncategorized?: () => void;
}

export function CategoryTree({
  categories,
  selectedId,
  onSelect,
  onEdit,
  onDelete,
  onAddChild,
  type = "bookmark",
  showUncategorized = false,
  onSelectUncategorized,
}: CategoryTreeProps) {
  const label = type === "note" ? "笔记分类" : "分类";
  const allLabel = type === "note" ? "全部笔记" : "全部书签";

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <span className="text-[10px] font-medium uppercase tracking-widest text-outline">
          {label}
        </span>
        <IconAction
          label="添加分类"
          variant="ghost"
          size="icon-xs"
          onClick={() => onSelect(null)}
        >
          <Plus className="size-3.5" />
        </IconAction>
      </div>
      <ScrollArea className="flex-1">
        <div className="space-y-0.5 px-2 pb-4">
          {/* All items option */}
          <button
            onClick={() => onSelect(null)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors",
              selectedId === null || selectedId === undefined
                ? "bg-secondary-fixed font-medium text-on-secondary-fixed"
                : "text-on-surface-variant hover:bg-surface-container-high",
            )}
          >
            {type === "note" ? (
              <FileText className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
            <span className="flex-1 text-left">{allLabel}</span>
          </button>

          {/* Uncategorized option */}
          {showUncategorized && (
            <button
              onClick={() => onSelectUncategorized?.()}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors",
                selectedId === "uncategorized"
                  ? "bg-secondary-fixed font-medium text-on-secondary-fixed"
                  : "text-on-surface-variant hover:bg-surface-container-high",
              )}
            >
              <FolderIcon className="h-4 w-4" />
              <span className="flex-1 text-left">未分类</span>
            </button>
          )}

        {/* Category tree */}
        {categories.map((category) => (
          <CategoryTreeItem
            key={category.id}
            category={category}
            selectedId={selectedId}
            onSelect={onSelect}
            onEdit={onEdit}
            onDelete={onDelete}
            onAddChild={onAddChild}
          />
        ))}
        </div>
      </ScrollArea>
    </div>
  );
}

interface CategoryTreeItemProps {
  category: CategoryTreeNode;
  selectedId: string | null | undefined;
  onSelect: (id: string | null | undefined) => void;
  onEdit: (category: CategoryTreeNode) => void;
  onDelete: (id: string) => void;
  onAddChild: (parentId: string) => void;
}

function CategoryTreeItem({
  category,
  selectedId,
  onSelect,
  onEdit,
  onDelete,
  onAddChild,
}: CategoryTreeItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = category.children && category.children.length > 0;
  const isSelected = selectedId === category.id;

  return (
    <div>
      <div
        className={cn(
          "group flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-sm transition-colors",
          isSelected
            ? "bg-secondary-fixed font-medium text-on-secondary-fixed"
            : "text-on-surface-variant hover:bg-surface-container-high",
        )}
      >
        {/* Expand/Collapse button */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="rounded p-0.5 hover:bg-accent"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
        ) : (
          <span className="w-[18px]" />
        )}

        {/* Folder icon */}
        <button
          onClick={() => onSelect(category.id)}
          className="flex flex-1 min-w-0 items-center gap-2"
        >
          {isExpanded ? (
            <FolderOpenIcon className="h-4 w-4 shrink-0 text-brand" />
          ) : (
            <FolderIcon className="h-4 w-4 shrink-0 text-brand" />
          )}
          <span className="truncate">{category.name}</span>
        </button>

        {/* More actions menu */}
        <DropdownMenu>
          <DropdownMenuTrigger>
            <div
              onClick={(e) => e.stopPropagation()}
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-accent rounded transition-opacity cursor-pointer"
            >
              <MoreHorizontal className="h-3 w-3" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAddChild(category.id)}>
              <Plus className="h-3 w-3 mr-2" />
              添加子分类
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(category)}>
              <Pencil className="h-3 w-3 mr-2" />
              重命名
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(category.id)}
              className="text-destructive"
            >
              <Trash2 className="h-3 w-3 mr-2" />
              删除
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="pl-4">
          {category.children.map((child) => (
            <CategoryTreeItem
              key={child.id}
              category={child}
              selectedId={selectedId}
              onSelect={onSelect}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddChild={onAddChild}
            />
          ))}
        </div>
      )}
    </div>
  );
}
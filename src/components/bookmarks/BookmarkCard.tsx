"use client";

import { useMemo, useCallback } from "react";
import { ExternalLink, Archive, Trash2, Edit, Link } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IconAction } from "@/components/ui/icon-action";
import { Bookmark } from "@/types";
import { parseJsonTags, cn } from "@/lib/utils";

interface BookmarkCardProps {
  bookmark: Bookmark;
  onEdit: (bookmark: Bookmark) => void;
  onDelete: (id: string) => void;
  onToggleArchive: (bookmark: Bookmark) => void;
}

export function BookmarkCard({
  bookmark,
  onEdit,
  onDelete,
  onToggleArchive,
}: BookmarkCardProps) {
  const tags = useMemo(() => parseJsonTags(bookmark?.tags), [bookmark?.tags]);

  const handleOpenUrl = useCallback(() => {
    window.open(bookmark.url, "_blank");
  }, [bookmark.url]);

  const handleEdit = useCallback(() => onEdit(bookmark), [onEdit, bookmark]);
  const handleDelete = useCallback(() => onDelete(bookmark.id), [onDelete, bookmark.id]);
  const handleToggleArchive = useCallback(() => onToggleArchive(bookmark), [onToggleArchive, bookmark]);

  const formattedDate = useMemo(() => {
    if (!bookmark.createdAt) return "";
    const date = new Date(bookmark.createdAt);
    return isNaN(date.getTime()) ? "" : date.toLocaleDateString("zh-CN");
  }, [bookmark.createdAt]);

  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {bookmark.favicon ? (
              <img
                src={bookmark.favicon}
                alt=""
                className="size-5 shrink-0 rounded-sm"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-surface-container-high text-outline">
                <Link className="size-3" />
              </div>
            )}
            <CardTitle
              className="line-clamp-1 cursor-pointer text-base font-medium hover:text-brand"
              onClick={handleOpenUrl}
            >
              {bookmark.title || bookmark.url}
            </CardTitle>
          </div>
          <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <IconAction
              label="打开链接"
              variant="ghost"
              size="icon-sm"
              onClick={handleOpenUrl}
            >
              <ExternalLink className="size-3.5" />
            </IconAction>
            <IconAction
              label={bookmark.isArchived ? "取消归档" : "归档"}
              variant="ghost"
              size="icon-sm"
              onClick={handleToggleArchive}
            >
              <Archive className={cn("size-3.5", bookmark.isArchived && "fill-current")} />
            </IconAction>
            <IconAction
              label="编辑"
              variant="ghost"
              size="icon-sm"
              onClick={handleEdit}
            >
              <Edit className="size-3.5" />
            </IconAction>
            <IconAction
              label="删除"
              variant="ghost"
              size="icon-sm"
              onClick={handleDelete}
              className="text-destructive"
            >
              <Trash2 className="size-3.5" />
            </IconAction>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {bookmark.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
            {bookmark.description}
          </p>
        )}
        <p className="text-xs text-muted-foreground line-clamp-1 mb-2">
          {bookmark.url}
        </p>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
        {formattedDate && (
          <p className="text-xs text-muted-foreground mt-2">
            {formattedDate}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
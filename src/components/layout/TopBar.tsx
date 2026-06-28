"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Search, Bell, MoreVertical, Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { IconAction } from "@/components/ui/icon-action";
import { ThemeToggle } from "@/components/providers/ThemeToggle";
import { SearchDialog } from "@/components/layout/SearchDialog";

const ROUTE_META: Record<string, { title: string; breadcrumb: string }> = {
  "/notes": { title: "Notes", breadcrumb: "Markdown Notes" },
  "/bookmarks": { title: "Bookmarks", breadcrumb: "Bookmarks" },
  "/tasks": { title: "Tasks", breadcrumb: "DAG Tasks" },
};

export function TopBar() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  const meta = ROUTE_META[pathname] ?? { title: "Assistant", breadcrumb: "Workspace" };

  return (
    <>
      <header className="z-40 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-outline-variant bg-surface-container-lowest px-4">
        {/* 标题 + 面包屑 */}
        <div className="flex min-w-0 items-center gap-4">
          <span className="truncate text-lg font-semibold text-primary">
            {meta.title}
          </span>
          <nav className="hidden items-center gap-2 text-sm md:flex">
            <span className="cursor-pointer text-on-surface-variant transition-colors hover:text-primary">
              Dashboard
            </span>
            <span className="text-outline">/</span>
            <span className="font-medium text-primary">{meta.breadcrumb}</span>
          </nav>
        </div>

        {/* 右侧操作 */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* 搜索触发器 */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-sm text-on-surface-variant transition-all hover:border-brand hover:bg-surface-container"
          >
            <Search className="size-4" />
            <span className="hidden lg:inline">Search...</span>
            <kbd className="hidden h-5 items-center gap-0.5 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium sm:inline-flex">
              ⌘K
            </kbd>
          </button>

          <Separator orientation="vertical" className="mx-1 h-6" />

          {/* 操作按钮组 */}
          <div className="hidden items-center gap-1 md:flex">
            <Button variant="outline" size="sm" title="Export">
              <Download className="size-4" />
              <span className="hidden lg:inline">Export</span>
            </Button>
            <Button size="sm" title="Share">
              <Share2 className="size-4" />
              <span className="hidden lg:inline">Share</span>
            </Button>
          </div>

          <IconAction label="通知" variant="ghost" size="icon-sm">
            <Bell className="size-4" />
          </IconAction>
          <IconAction label="更多" variant="ghost" size="icon-sm">
            <MoreVertical className="size-4" />
          </IconAction>
          <ThemeToggle />
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  FileText,
  Network,
  Plus,
  Settings,
  LifeBuoy,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { IconAction } from "@/components/ui/icon-action";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useNewEntry } from "@/components/layout/new-entry-context";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/notes", label: "Markdown Notes", icon: FileText },
  { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/tasks", label: "DAG Tasks", icon: Network },
];

export function SideNav() {
  const pathname = usePathname();
  const { triggerNewEntry } = useNewEntry();
  const [collapsed, setCollapsed] = useState(false);

  const currentLabel =
    NAV_ITEMS.find((n) => pathname.startsWith(n.href))?.label ?? "New Entry";

  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        "flex h-screen shrink-0 flex-col border-r border-outline-variant bg-surface-container-lowest py-4 transition-[width] duration-200",
        collapsed ? "w-16" : "w-[260px]",
      )}
    >
      {/* 品牌区 */}
      <div className="mb-6 flex items-center gap-3 px-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground shadow-sm">
          <Network className="size-5" />
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-bold text-primary">
              Work Assistant
            </h1>
            <p className="text-[10px] uppercase tracking-wider text-outline">
              Personal Workspace
            </p>
          </div>
        )}
        <IconAction
          label={collapsed ? "展开侧边栏" : "收起侧边栏"}
          variant="ghost"
          size="icon-xs"
          onClick={() => setCollapsed((c) => !c)}
          side="right"
          className="shrink-0 text-on-surface-variant"
        >
          <Menu className={cn("size-4", collapsed && "rotate-180")} />
        </IconAction>
      </div>

      {/* New Entry CTA */}
      <div className="mb-4 px-3">
        {collapsed ? (
          <IconAction
            label={`New Entry · ${currentLabel}`}
            variant="default"
            size="icon"
            onClick={triggerNewEntry}
            side="right"
          >
            <Plus className="size-4" />
          </IconAction>
        ) : (
          <Button onClick={triggerNewEntry} className="w-full" size="lg">
            <Plus className="size-4" />
            <span>New Entry</span>
          </Button>
        )}
      </div>

      <Separator className="mx-3 mb-2" />

      {/* 主导航 */}
      <ScrollArea className="flex-1">
        <nav className="space-y-1 px-2 pb-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-secondary-fixed font-semibold text-on-secondary-fixed"
                    : "text-on-surface-variant hover:bg-surface-container-high",
                )}
                title={collapsed ? label : undefined}
              >
                <Icon className={cn("size-5 shrink-0", active && "text-brand")} />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <Separator className="mx-3 mb-2" />
      <div className="space-y-1 px-2">
        {collapsed ? (
          <div className="flex flex-col items-center gap-1">
            <IconAction label="Settings" variant="ghost" size="icon" side="right">
              <Settings className="size-5" />
            </IconAction>
            <IconAction label="Support" variant="ghost" size="icon" side="right">
              <LifeBuoy className="size-5" />
            </IconAction>
          </div>
        ) : (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-3 px-3 text-on-surface-variant"
            >
              <Settings className="size-5 shrink-0" />
              <span>Settings</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-3 px-3 text-on-surface-variant"
            >
              <LifeBuoy className="size-5 shrink-0" />
              <span>Support</span>
            </Button>
          </>
        )}

        {!collapsed && (
          <div className="mt-3 flex items-center gap-3 rounded-lg px-3 py-2">
            <Avatar size="sm">
              <AvatarFallback className="bg-brand text-brand-foreground">
                A
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-primary">Alex Chen</p>
              <p className="truncate text-[10px] text-on-surface-variant">
                Local User
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

"use client";

import { useEffect } from "react";
import { SideNav } from "@/components/layout/SideNav";
import { TopBar } from "@/components/layout/TopBar";
import { NewEntryProvider, useNewEntry } from "@/components/layout/new-entry-context";

interface AppShellProps {
  children: React.ReactNode;
  /** 右侧/左侧附加面板(如笔记三栏、书签分类树),置于 TopBar 下方、children 之前 */
  leadingPanel?: React.ReactNode;
  /** New Entry 触发时的回调,由当前页面提供(打开对应新建弹窗) */
  onNewEntry?: () => void;
}

/**
 * NewEntryBridge:在 Provider 内部消费 entrySignal,
 * 把 New Entry 信号转为对页面 onNewEntry 回调的调用。
 */
function NewEntryBridge({ onNewEntry }: { onNewEntry?: () => void }) {
  const { entrySignal } = useNewEntry();

  useEffect(() => {
    if (entrySignal > 0) {
      onNewEntry?.();
    }
  }, [entrySignal, onNewEntry]);

  return null;
}

/**
 * 三模块共享的应用骨架:固定 SideNav + TopBar + 主内容区。
 * NewEntryProvider 让 SideNav 的 New Entry 广播到 NewEntryBridge,
 * 再由页面提供的 onNewEntry 回调打开对应新建弹窗。
 */
export function AppShell({ children, leadingPanel, onNewEntry }: AppShellProps) {
  return (
    <NewEntryProvider>
      <NewEntryBridge onNewEntry={onNewEntry} />
      <div className="flex h-screen overflow-hidden bg-background">
        <SideNav />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="flex min-h-0 flex-1 overflow-hidden">
            {leadingPanel}
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              {children}
            </div>
          </main>
        </div>
      </div>
    </NewEntryProvider>
  );
}

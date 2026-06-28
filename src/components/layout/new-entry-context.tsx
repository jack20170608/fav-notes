"use client";

import { createContext, useContext, useMemo, useState, useCallback } from "react";

/**
 * New Entry 跨模块广播。
 * SideNav 的 New Entry 按钮触发当前模块对应的新建动作,
 * 各页面监听 entrySignal 自行打开创建弹窗。
 */

type NewEntryContextValue = {
  /** 每次触发递增的信号量,页面 useEffect 监听它 */
  entrySignal: number;
  triggerNewEntry: () => void;
};

const NewEntryContext = createContext<NewEntryContextValue | null>(null);

export function NewEntryProvider({ children }: { children: React.ReactNode }) {
  const [entrySignal, setEntrySignal] = useState(0);

  const triggerNewEntry = useCallback(() => {
    setEntrySignal((n) => n + 1);
  }, []);

  const value = useMemo(
    () => ({ entrySignal, triggerNewEntry }),
    [entrySignal, triggerNewEntry],
  );

  return (
    <NewEntryContext.Provider value={value}>
      {children}
    </NewEntryContext.Provider>
  );
}

export function useNewEntry(): NewEntryContextValue {
  const ctx = useContext(NewEntryContext);
  if (!ctx) {
    throw new Error("useNewEntry 必须在 NewEntryProvider 内使用");
  }
  return ctx;
}

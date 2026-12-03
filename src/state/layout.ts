// Layout preferences for this browser. Whether the paths sidebar beside a
// lesson is collapsed is remembered so it stays the way it was left. The
// server renders it open, and the client switches after hydration.

import { useSyncExternalStore } from "react";
import { readItem, writeItem } from "./storage.ts";

export const SIDEBAR_KEY = "ecma-sidebar";

const listeners = new Set<() => void>();

function getSnapshot(): boolean {
  return readItem(SIDEBAR_KEY) === "collapsed";
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setSidebarCollapsed(collapsed: boolean): void {
  writeItem(SIDEBAR_KEY, collapsed ? "collapsed" : null);
  for (const listener of listeners) listener();
}

export function useSidebarCollapsed(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

import { getItem, setItem } from "@/utils/localStorage";
import type { ListViewKey, ListViewMode } from "@/types/list-view-mode";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "list-view-modes";

type ListViewModes = Partial<Record<ListViewKey, ListViewMode>>;

const listeners = new Set<() => void>();

let snapshot: ListViewModes = readStoredModes();

function readStoredModes(): ListViewModes {
  const stored = getItem(STORAGE_KEY);
  if (!stored || typeof stored !== "object") {
    return {};
  }
  return stored;
}

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): ListViewModes {
  return snapshot;
}

function getServerSnapshot(): ListViewModes {
  return {};
}

function writeMode(listKey: ListViewKey, mode: ListViewMode) {
  snapshot = { ...snapshot, [listKey]: mode };
  setItem(STORAGE_KEY, snapshot);
  emit();
}

export function useListViewMode(listKey: ListViewKey) {
  const modes = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const viewMode = modes[listKey] ?? "grid";

  const setViewMode = (mode: ListViewMode) => {
    writeMode(listKey, mode);
  };

  return { viewMode, setViewMode };
}

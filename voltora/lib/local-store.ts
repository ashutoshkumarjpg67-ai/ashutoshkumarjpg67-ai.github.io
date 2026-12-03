"use client";

import { useCallback, useSyncExternalStore } from "react";

type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();
const cache = new Map<string, unknown>();

function emit(key: string) {
  const set = listeners.get(key);
  if (!set) return;
  for (const listener of set) listener();
}

export function readLocal<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const value = raw ? (JSON.parse(raw) as T) : fallback;
    cache.set(key, value);
    return value;
  } catch {
    cache.set(key, fallback);
    return fallback;
  }
}

export function writeLocal<T>(key: string, next: T | ((current: T) => T)): T {
  const current = cache.has(key) ? (cache.get(key) as T) : readLocal<T>(key, undefined as T);
  const value = typeof next === "function" ? (next as (current: T) => T)(current) : next;
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or quota exceeded — keep the in-memory value for this session.
  }
  emit(key);
  return value;
}

export function subscribeLocal(key: string, listener: Listener) {
  const set = listeners.get(key) ?? new Set<Listener>();
  set.add(listener);
  listeners.set(key, set);
  return () => {
    set.delete(listener);
    if (set.size === 0) listeners.delete(key);
  };
}

export function useLocalJson<T>(key: string, fallback: T): T {
  const subscribe = useCallback((listener: Listener) => subscribeLocal(key, listener), [key]);
  const snapshot = useCallback(() => readLocal(key, fallback), [key, fallback]);
  const serverSnapshot = useCallback(() => fallback, [fallback]);
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

const noopSubscribe = () => () => {};

/** True after hydration; false during SSR so local-only state renders safely. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

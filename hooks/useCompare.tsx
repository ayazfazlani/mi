'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import toast from 'react-hot-toast';

export type CompareItem = {
  id: string;
  name: string;
  slug: string;
  price: number;
  brand: string;
  image?: string | null;
};

const STORAGE_KEY = 'zmobile_compare';
const MAX_COMPARE = 3;

type CompareContextValue = {
  items: CompareItem[];
  count: number;
  hydrated: boolean;
  isInCompare: (id: string) => boolean;
  add: (item: CompareItem) => boolean;
  /** Merge phones into tray without toasts (e.g. compare page hydrate) */
  syncMany: (next: CompareItem[]) => void;
  remove: (id: string) => void;
  toggle: (item: CompareItem) => void;
  clear: () => void;
  idsQuery: string;
};

const CompareContext = createContext<CompareContextValue | null>(null);

function readStorage(): CompareItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(readStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const isInCompare = useCallback(
    (id: string) => items.some((i) => i.id === id),
    [items]
  );

  const add = useCallback((item: CompareItem) => {
    let added = false;
    setItems((prev) => {
      if (prev.some((i) => i.id === item.id)) {
        toast('Already in compare');
        return prev;
      }
      if (prev.length >= MAX_COMPARE) {
        toast.error(`You can compare up to ${MAX_COMPARE} phones`);
        return prev;
      }
      added = true;
      toast.success(`Added ${item.name} to compare`);
      return [...prev, item];
    });
    return added;
  }, []);

  const syncMany = useCallback((next: CompareItem[]) => {
    setItems((prev) => {
      const map = new Map(prev.map((i) => [i.id, i]));
      next.forEach((item) => {
        map.set(item.id, { ...(map.get(item.id) || item), ...item });
      });
      return Array.from(map.values()).slice(0, MAX_COMPARE);
    });
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const toggle = useCallback(
    (item: CompareItem) => {
      setItems((prev) => {
        if (prev.some((i) => i.id === item.id)) {
          toast.success('Removed from compare');
          return prev.filter((i) => i.id !== item.id);
        }
        if (prev.length >= MAX_COMPARE) {
          toast.error(`You can compare up to ${MAX_COMPARE} phones`);
          return prev;
        }
        toast.success(`Added ${item.name} to compare`);
        return [...prev, item];
      });
    },
    []
  );

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CompareContextValue>(
    () => ({
      items,
      count: items.length,
      hydrated,
      isInCompare,
      add,
      syncMany,
      remove,
      toggle,
      clear,
      idsQuery: items.map((i) => i.id).join(','),
    }),
    [items, hydrated, isInCompare, add, syncMany, remove, toggle, clear]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
}

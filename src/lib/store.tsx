// App-wide state. Everything lives in React state and is saved to localStorage.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createSeed } from "./mock-data";
import type { MessState } from "./types";
import { translate, type TKey } from "./i18n";
import { formatMoney } from "./format";

const KEY = "messmate-demo-v1";
type Collection = Exclude<keyof MessState, "settings">;
type Item<K extends Collection> = MessState[K][number];

interface Store {
  state: MessState;
  hydrated: boolean;
  me: MessState["members"][number] | undefined;
  isManager: boolean;
  add: <K extends Collection>(key: K, item: Item<K>) => void;
  update: <K extends Collection>(key: K, id: string, patch: Partial<Item<K>>) => void;
  remove: <K extends Collection>(key: K, id: string) => void;
  setState: (fn: (s: MessState) => MessState) => void;
  setSettings: (patch: Partial<MessState["settings"]>) => void;
  reset: () => void;
  t: (k: TKey) => string;
  money: (n: number) => string;
  memberName: (id: string) => string;
}

const Ctx = createContext<Store | null>(null);

export function MessProvider({ children }: { children: ReactNode }) {
  const [state, setRaw] = useState<MessState>(() => createSeed());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setRaw({ ...createSeed(), ...(JSON.parse(saved) as MessState) });
    } catch {
      /* ignore broken storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full (large images) */
    }
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.settings.theme === "dark");
  }, [state.settings.theme]);

  const setState = useCallback((fn: (s: MessState) => MessState) => setRaw(fn), []);

  const store = useMemo<Store>(() => {
    const me = state.members.find((m) => m.id === state.settings.currentUserId);
    return {
      state,
      hydrated,
      me,
      isManager: me?.role === "admin" || me?.role === "manager",
      add: (key, item) => setRaw((s) => ({ ...s, [key]: [item, ...s[key]] })),
      update: (key, id, patch) =>
        setRaw((s) => ({ ...s, [key]: (s[key] as { id: string }[]).map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      remove: (key, id) => setRaw((s) => ({ ...s, [key]: (s[key] as { id: string }[]).filter((x) => x.id !== id) })),
      setState,
      setSettings: (patch) => setRaw((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
      reset: () => setRaw(createSeed()),
      t: (k) => translate(k, state.settings.language),
      money: (n) => formatMoney(n, state.settings.currency),
      memberName: (id) => state.members.find((m) => m.id === id)?.name ?? "Former member",
    };
  }, [state, hydrated, setState]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useMess() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useMess must be used inside MessProvider");
  return s;
}

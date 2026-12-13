import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Product, Profile } from "./kb";

// The user's own stack. Saved only on this device (D-009, D-033): nothing is sent anywhere.
export interface StackState {
  products: (Product & { key: string })[];
  drugs: string[];
  otherMed: boolean;
  noMeds: boolean;
  profile: Profile;
}
const EMPTY: StackState = { products: [], drugs: [], otherMed: false, noMeds: false, profile: {} };
const STORE_KEY = "stack-v1";
let seq = 0;
export const newKey = () => `p${Date.now().toString(36)}${++seq}`;

const Ctx = createContext<{ state: StackState; setState: (s: StackState) => void; reset: () => void; loaded: boolean } | null>(null);

export function StackProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StackState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const skipFirstSave = useRef(true);
  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then((s) => { if (s) setState({ ...EMPTY, ...JSON.parse(s) }); })
      .catch(() => { /* unreadable storage: start empty */ })
      .finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded) return;
    if (skipFirstSave.current) { skipFirstSave.current = false; return; }
    AsyncStorage.setItem(STORE_KEY, JSON.stringify(state)).catch(() => { /* storage full or unavailable: keep working in memory */ });
  }, [state, loaded]);
  return <Ctx.Provider value={{ state, setState, reset: () => setState(EMPTY), loaded }}>{children}</Ctx.Provider>;
}

export function useStack() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStack must be used inside StackProvider");
  return v;
}

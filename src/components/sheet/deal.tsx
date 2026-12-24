"use client";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { example, tasks, workdayBefore } from "@/content/sheet";

type Deal = { address: string; /* empty until the page runs in the browser, so the dates are the visitor's own */ opened: Date | null; run: number; own: boolean };
type Ctx = {
  deal: Deal; done: boolean[]; now: number; stage: number; closed: boolean;
  open: (address: string) => void; reset: () => void; tick: (i: number, on: boolean) => void;
};

const DealCtx = createContext<Ctx | null>(null);
export const useDeal = () => useContext(DealCtx)!;

export const show = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

/* The sample deal is part way through when the page opens. */
const started = tasks.map((_, i) => i < 2);
const none = tasks.map(() => false);

/* One deal, shared by the opening sheet and the list of all deals further down. */
export function DealProvider({ children }: { children: ReactNode }) {
  const [deal, setDeal] = useState<Deal>({ address: example, opened: null, run: 0, own: false });
  const [done, setDone] = useState(started);
  useEffect(() => { setDeal((d) => (d.opened ? d : { ...d, opened: workdayBefore(new Date(), tasks[2].in) })); }, []);

  const now = done.findIndex((d) => !d);
  const reached = now === -1 ? tasks.length : now;
  const value: Ctx = {
    deal, done, now, closed: now === -1,
    stage: reached === 0 ? 0 : tasks[reached - 1].to,
    open: (address) => { setDone(none); setDeal((d) => ({ address, opened: new Date(), run: d.run + 1, own: true })); },
    reset: () => { setDone(started); setDeal((d) => ({ address: example, opened: workdayBefore(new Date(), tasks[2].in), run: d.run + 1, own: false })); },
    tick: (i, on) => setDone((o) => o.map((v, k) => (k === i ? on : v))),
  };
  return <DealCtx.Provider value={value}>{children}</DealCtx.Provider>;
}

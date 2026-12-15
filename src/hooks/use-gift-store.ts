import { useEffect, useState } from "react";
import { EMPTY_BUDGETS, SAMPLE_GIFTS, migrateBudgets, migrateGift, type Budgets, type Gift, type Partner, type SentLists } from "@/lib/gifts";

const KEY = "keepsake-gifts-v1";
const VIEWER_KEY = "keepsake-viewer-v1";
const SENT_KEY = "keepsake-sent-lists-v1";
const BUDGETS_KEY = "keepsake-budgets-v1";
const SUGGEST_ADDED_KEY = "keepsake-suggest-to-sample-v1";

/** Gifts saved in this browser only. Sample data on first visit. */
export function useGiftStore() {
  const [gifts, setGifts] = useState<Gift[]>(SAMPLE_GIFTS);
  const [viewer, setViewer] = useState<Partner>("Alex");
  const [ready, setReady] = useState(false);
  const [sent, setSent] = useState<SentLists>({});
  const [budgets, setBudgets] = useState<Budgets>(EMPTY_BUDGETS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        let saved = (JSON.parse(raw) as Gift[]).map(migrateGift);
        // One time: give older saved data the sample "suggest to" names added later.
        if (!localStorage.getItem(SUGGEST_ADDED_KEY)) {
          saved = saved.map((g) => {
            const sample = SAMPLE_GIFTS.find((x) => x.id === g.id);
            return sample?.suggestTo && !g.suggestTo ? { ...g, suggestTo: sample.suggestTo } : g;
          });
        }
        setGifts(saved);
      }
      localStorage.setItem(SUGGEST_ADDED_KEY, "1");
      const rawSent = localStorage.getItem(SENT_KEY);
      if (rawSent) setSent(JSON.parse(rawSent) as SentLists);
      const rawBudgets = localStorage.getItem(BUDGETS_KEY);
      if (rawBudgets) setBudgets(migrateBudgets(JSON.parse(rawBudgets)));
      const v = localStorage.getItem(VIEWER_KEY);
      if (v === "Alex" || v === "Riley") setViewer(v);
    } catch {
      // ignore broken saved data; sample data stays
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(gifts));
  }, [gifts, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(VIEWER_KEY, viewer);
  }, [viewer, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem(SENT_KEY, JSON.stringify(sent));
  }, [sent, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  }, [budgets, ready]);

  return { gifts, setGifts, viewer, setViewer, ready, sent, setSent, budgets, setBudgets };
}

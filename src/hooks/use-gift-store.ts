import { useEffect, useState } from "react";
import { SAMPLE_GIFTS, SAMPLE_TARGETS, migrateGift, type Gift, type Partner } from "@/lib/gifts";

const KEY = "keepsake-gifts-v1";
const VIEWER_KEY = "keepsake-viewer-v1";
const SUGGEST_ADDED_KEY = "keepsake-suggest-to-sample-v1";
const TARGETS_KEY = "keepsake-targets-v1";

/** Gifts saved in this browser only. Sample data on first visit. */
export function useGiftStore() {
  const [gifts, setGifts] = useState<Gift[]>(SAMPLE_GIFTS);
  const [viewer, setViewer] = useState<Partner>("Alex");
  const [targets, setTargets] = useState<Record<string, number>>(SAMPLE_TARGETS);
  const [ready, setReady] = useState(false);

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
      const t = localStorage.getItem(TARGETS_KEY);
      if (t) setTargets(JSON.parse(t) as Record<string, number>);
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
    if (ready) localStorage.setItem(TARGETS_KEY, JSON.stringify(targets));
  }, [targets, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(VIEWER_KEY, viewer);
  }, [viewer, ready]);

  /** Shared by both partners. A target of 0 or less clears it. */
  function setTarget(name: string, n: number) {
    setTargets((all) => {
      const { [name]: _old, ...rest } = all;
      return n > 0 ? { ...rest, [name]: n } : rest;
    });
  }

  return { gifts, setGifts, viewer, setViewer, ready, targets, setTarget };
}

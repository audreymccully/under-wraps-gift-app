import { useEffect, useState } from "react";
import { SAMPLE_GIFTS, migrateGift, type Gift, type Partner } from "@/lib/gifts";

const KEY = "keepsake-gifts-v1";
const VIEWER_KEY = "keepsake-viewer-v1";
const SENT_TO_ADDED_KEY = "keepsake-sent-to-sample-v1";

/** Gifts saved in this browser only. Sample data on first visit. */
export function useGiftStore() {
  const [gifts, setGifts] = useState<Gift[]>(SAMPLE_GIFTS);
  const [viewer, setViewer] = useState<Partner>("Alex");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        let saved = (JSON.parse(raw) as Gift[]).map(migrateGift);
        // One time: give older saved data the sample "sent to" names added later.
        if (!localStorage.getItem(SENT_TO_ADDED_KEY)) {
          saved = saved.map((g) => {
            const sample = SAMPLE_GIFTS.find((x) => x.id === g.id);
            return sample?.sentTo && !g.sentTo ? { ...g, sentTo: sample.sentTo } : g;
          });
        }
        setGifts(saved);
      }
      localStorage.setItem(SENT_TO_ADDED_KEY, "1");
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

  return { gifts, setGifts, viewer, setViewer, ready };
}

import { useEffect, useState } from "react";
import { SAMPLE_GIFTS, type Gift, type Partner } from "@/lib/gifts";

const KEY = "keepsake-gifts-v1";
const VIEWER_KEY = "keepsake-viewer-v1";

/** Gifts saved in this browser only. Sample data on first visit. */
export function useGiftStore() {
  const [gifts, setGifts] = useState<Gift[]>(SAMPLE_GIFTS);
  const [viewer, setViewer] = useState<Partner>("Alex");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setGifts(JSON.parse(raw) as Gift[]);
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

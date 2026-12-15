import { useEffect, useState } from "react";

const KEY = "topconcierge_saved_listings";

export function useSaved() {
  const [slugs, setSlugs] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSlugs(JSON.parse(raw));
    } catch {
      /* ignore unreadable storage */
    }
  }, []);

  const toggle = (slug) => {
    setSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore unwritable storage */
      }
      return next;
    });
  };

  return { slugs, toggle, isSaved: (slug) => slugs.includes(slug) };
}
import { useEffect, useState } from "react";
import { X, Star } from "lucide-react";
import { isNativeApp } from "@/lib/nativeApp";
import { currentPlatform, storeName, storeReviewUrl } from "@/lib/storeLinks";

const KEY = "topconcierge_rate_prompt";
const VISITS_BEFORE_ASKING = 3;
const SNOOZE_DAYS = 14;

function readState() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

function saveState(patch) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readState(), ...patch }));
  } catch {
    /* ignore unwritable storage */
  }
}

export default function RateAppPrompt() {
  const [visible, setVisible] = useState(false);
  const [targets, setTargets] = useState([]);

  useEffect(() => {
    const state = readState();
    const visits = (state.visits || 0) + 1;
    saveState({ visits });

    const snoozed = state.snoozedUntil && Date.now() < state.snoozedUntil;
    const native = isNativeApp();
    const platform = currentPlatform();
    setTargets(native ? [platform] : ["ios", "android"]);
    if (!state.rated && !snoozed && visits >= VISITS_BEFORE_ASKING) setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div className="mt-6 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[14px] font-medium text-foreground">Enjoying Top Concierge?</p>
          <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
            A quick rating helps other locals find businesses they can trust.
          </p>
        </div>
        <button
          onClick={() => {
            saveState({ dismissed: true });
            setVisible(false);
          }}
          aria-label="Dismiss"
          className="no-select -mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {targets.map((platform) => (
          <a
            key={platform}
            href={storeReviewUrl(platform)}
            target="_blank"
            rel="noreferrer"
            onClick={() => saveState({ rated: true })}
            className="no-select flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-primary px-3 py-3 text-[14px] font-medium text-primary-foreground transition active:scale-[0.98]"
          >
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> Rate on {storeName(platform)}
          </a>
        ))}
      </div>

      <button
        onClick={() => {
          saveState({ snoozedUntil: Date.now() + SNOOZE_DAYS * 86400000 });
          setVisible(false);
        }}
        className="no-select mt-1 w-full py-2 text-[13px] text-muted-foreground"
      >
        Maybe later
      </button>
    </div>
  );
}
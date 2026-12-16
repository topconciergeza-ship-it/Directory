import { useSyncExternalStore } from "react";

// Store app only: one navigation stack per bottom tab. Each tab remembers the
// last screen it was left on, so switching tabs restores it instead of resetting.
export const TAB_ROOTS = ["/", "/categories", "/saved", "/account"];

let state = {
  active: "/",
  stacks: { "/": "/", "/categories": "/categories", "/saved": "/saved", "/account": "/account" },
};

const listeners = new Set();

function setState(next) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return state;
}

export function useTabs() {
  // The same snapshot on the server keeps the first render identical.
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

// Records the screen a tab was left on. A tab root always takes ownership of the
// location; anything else (a listing or category detail) stays with the tab it
// was opened from.
export function trackLocation(pathname) {
  const root = TAB_ROOTS.find((tab) => tab === pathname);
  const active = root || state.active;
  if (active === state.active && state.stacks[active] === pathname) return;
  setState({ active, stacks: { ...state.stacks, [active]: pathname } });
}

// Tapping the tab you are on resets it to its root; any other tab returns to
// where it was last left.
export function tabTarget(tab) {
  if (tab === state.active) return tab;
  return state.stacks[tab] || tab;
}

export function selectTab(tab) {
  if (state.active === tab) return;
  setState({ active: tab, stacks: state.stacks });
}
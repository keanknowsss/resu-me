import { useSyncExternalStore } from "react";

export type Layout = "phone" | "tablet" | "wide";

// The same widths as in App.css.
const PHONE = "(width < 640px)";
const NARROW = "(width < 1024px)";

const matches = (query: string) => window.matchMedia?.(query).matches ?? false;

function subscribe(onChange: () => void) {
  const queries = [PHONE, NARROW].map(query => window.matchMedia?.(query));

  queries.forEach(query => query?.addEventListener("change", onChange));
  return () => queries.forEach(query => query?.removeEventListener("change", onChange));
}

const layout = (): Layout => (matches(PHONE) ? "phone" : matches(NARROW) ? "tablet" : "wide");

/** How much of the app fits side by side. Wide where there is no window to ask. */
export const useLayout = () => useSyncExternalStore(subscribe, layout);

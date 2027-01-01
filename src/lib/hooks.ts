import { useSyncExternalStore } from "react";

const noop = () => () => {};
/** False in the prerendered HTML and on first paint, then true. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

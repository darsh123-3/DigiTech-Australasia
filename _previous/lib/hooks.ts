import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const noop = () => () => {};
/** False in the prerendered HTML and on first paint, then true. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function useInView<T extends Element>(options: IntersectionObserverInit & { once?: boolean } = {}): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  const { once, rootMargin, threshold } = options;
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setSeen(e!.isIntersecting);
        if (e!.isIntersecting && once) io.disconnect();
      },
      { rootMargin, threshold },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [once, rootMargin, threshold]);
  return [ref, seen];
}

let gl: boolean | undefined;
/** Can this device run the 3D scenes comfortably? Otherwise the still picture stays. */
export function canRun3D(): boolean {
  if (gl !== undefined) return gl;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 3 || (nav.hardwareConcurrency ?? 8) < 4) return (gl = false);
  try {
    const c = document.createElement("canvas");
    const ctx = c.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    ctx?.getExtension("WEBGL_lose_context")?.loseContext();
    return (gl = !!ctx);
  } catch {
    return (gl = false);
  }
}

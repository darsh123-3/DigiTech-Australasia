import { useEffect, type CSSProperties, type RefObject } from "react";

/** A sentence that arrives a word, or a few words (by), at a time. It is ordinary text: without animation, or for a screen reader, it simply reads. */
export const pieces = (text: string, by: number) => text.match(new RegExp(`\\S+(?: \\S+){0,${by - 1}}`, "g")) ?? [];
export function Words({ text, from = 0, step = 30, by = 1, rise = false }: { text: string; from?: number; step?: number; by?: number; rise?: boolean }) {
  return pieces(text, by).map((w, i) => (
    <span key={i}>{i > 0 && " "}<span className={rise ? "word-mask" : "word"} style={{ "--w": `${from + i * step}ms` } as CSSProperties}><span>{w}</span></span></span>
  ));
}

/**
 * Parts marked data-in come in once, as they are reached. Only parts still below the screen are
 * held back, so nothing on show ever blinks, and without scripts everything is simply there.
 */
export function useArrivals(root: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    if (!root.current || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const below = [...root.current.querySelectorAll<HTMLElement>("[data-in]")].filter((el) => !el.classList.contains("came") && (el.closest("li") ?? el).getBoundingClientRect().top > innerHeight * 0.94);
    const seen = new IntersectionObserver((list) => {
      list.filter((e) => e.isIntersecting || e.boundingClientRect.top < 0).sort((a, b) => +b.isIntersecting - +a.isIntersecting).forEach((e, i) => {
        const el = e.target as HTMLElement;
        el.style.setProperty("--d", `${Math.min(i, 5) * 60}ms`);
        el.classList.remove("wait");
        el.classList.add("came"); // once is enough
        seen.unobserve(el);
      });
    }, { rootMargin: "0px 0px -7% 0px" });
    for (const el of below) { el.classList.remove("card-in"); el.classList.add("wait"); seen.observe(el); }
    return () => { seen.disconnect(); for (const el of below) el.classList.remove("wait"); };
  }, [root, key]);
}

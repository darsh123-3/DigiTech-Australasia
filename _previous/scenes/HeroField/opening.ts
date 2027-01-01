import gsap from "gsap";
import { field } from "./field-bus";

export type Opening = { revert: () => void };

/**
 * The name takes the weight. Eight unloaded slots stand tall, thin and light.
 * A grain lands on the second: that slot is squashed first, and the squash
 * spreads outwards. Digits roll, then settle into letters. 2.6 seconds.
 */
export function playOpening(root: HTMLElement, level: HTMLElement): Opening {
  const html = document.documentElement;
  const cells = [...root.querySelectorAll<HTMLElement>("[data-cell]")];
  const row = root.querySelector<HTMLElement>("[data-row]")!;
  const grain = root.querySelector<SVGElement>('[data-dot="grain"]')!;
  const weight = root.querySelector<SVGElement>('[data-dot="weight"]')!;

  // Measure the settled name, then work backwards to eight equal slots.
  delete html.dataset.opening;
  const box = row.getBoundingClientRect();
  const em = parseFloat(getComputedStyle(row).fontSize);
  const style = getComputedStyle(row);
  const restWidth = parseFloat(style.getPropertyValue("--rest-wdth"));
  const slots = cells.map((el, i) => {
    const r = el.getBoundingClientRect();
    return { el, width: r.width, x: box.left + (box.width * (i + 0.5)) / 8 - (r.left + r.width / 2), wd: 75, wg: 240, sy: 1.3, roll: 0 };
  });
  html.dataset.opening = "play";

  const letters = "DıgıTech";
  const TALL = 1.3;
  const steps = slots.map((_, i) => 5 + ((i * 3) % 4));
  const strips = slots.map((_, i) => ["0", ...Array.from({ length: steps[i]! - 1 }, (_, k) => String((i * 7 + k * 3 + 4) % 10)), letters[i]!]);
  const a = cells.map((c) => c.querySelector<HTMLElement>("[data-a]")!);
  const b = cells.map((c) => c.querySelector<HTMLElement>("[data-b]")!);

  const draw = () => {
    slots.forEach((s, i) => {
      s.el.style.width = `${s.width}px`;
      s.el.style.transform = `translate3d(${s.x}px,0,0)`;
      const reel = a[i]!.parentElement!;
      reel.style.transform = `scaleY(${s.sy})`;
      reel.style.fontStretch = `${s.wd}%`;
      reel.style.fontWeight = String(Math.round(s.wg));
      const n = Math.min(Math.floor(s.roll + 1e-4), steps[i]!);
      const t = Math.min(1, s.roll - n);
      a[i]!.textContent = strips[i]![n]!;
      b[i]!.textContent = strips[i]![n + 1] ?? "";
      a[i]!.style.transform = `translate(-50%, ${t * 90}%)`;
      b[i]!.style.transform = `translate(-50%, ${(t - 1) * 90}%)`;
      a[i]!.style.opacity = String(1 - t * t);
      b[i]!.style.opacity = String(t < 0.02 ? 0 : t);
    });
  };

  const LAND = 0.6;
  const SECOND = 1.62;
  // A dot rests on top of its slot, so it rides down as the slot is squashed.
  const perch = (sy: number) => -(sy - 1) * 0.66 * em - 0.1 * em * Math.max(0, (sy - 0.9) * 2);
  const at = (i: number) => (cells[i]!.getBoundingClientRect().left + slots[i]!.width / 2) / window.innerWidth;

  const tl = gsap.timeline({ onUpdate: draw, onComplete: () => finish() });
  slots.forEach((s, i) => {
    const t0 = LAND + Math.abs(i - 1) * 0.042;
    const give = 0.7 + Math.min(0.2, Math.abs(i - 1) * 0.03);
    tl.to(s, { sy: give, duration: 0.12, ease: "power2.out" }, t0)
      .to(s, { sy: 1, duration: 0.95, ease: "elastic.out(1, 0.5)" }, t0 + 0.12)
      .to(s, { wd: restWidth, wg: 800, duration: 0.5, ease: "power3.out" }, t0)
      .to(s, { roll: steps[i]!, duration: 0.95 + i * 0.025, ease: "power3.out" }, t0)
      .to(s, { x: 0, duration: 0.6, ease: "power2.inOut" }, t0 + 0.3);
  });

  gsap.set([grain, weight], { opacity: 1 });
  gsap.set(level, { opacity: 0 });
  const drop = window.innerHeight * 0.8;
  const rest = { fall: 1, spin: 210 };
  tl.to(rest, {
    fall: 0, spin: 0, duration: LAND, ease: "power2.in",
    onUpdate: () => { grain.style.transform = `translate(0, ${perch(TALL) - rest.fall * drop}px) rotate(${rest.spin}deg)`; },
  }, 0);
  tl.to({}, {
    duration: 1.3,
    onUpdate: () => { grain.style.transform = `translate(0, ${perch(slots[1]!.sy)}px)`; },
    onComplete: () => { grain.style.transform = ""; },
  }, LAND);
  tl.fromTo(weight, { y: -drop }, { y: 0, duration: SECOND - 1.24, ease: "power2.in" }, 1.24)
    .to(slots[3]!, { sy: 0.9, duration: 0.07 }, SECOND)
    .to(slots[3]!, { sy: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, SECOND + 0.07);
  tl.call(() => field.ripple(at(1), 1), undefined, LAND);
  tl.call(() => field.ripple(at(3), 0.7), undefined, SECOND);
  // The second line draws out level, from the middle to both edges.
  tl.set(level, { opacity: 1 }, 1.6)
    .fromTo(level, { clipPath: "inset(-20% 50% -20% 50%)", fontStretch: "75%" }, { clipPath: "inset(-20% 0% -20% 0%)", fontStretch: "125%", duration: 0.85, ease: "power3.out" }, 1.6);
  draw();

  function finish() {
    delete html.dataset.opening;
    slots.forEach((s, i) => {
      s.el.removeAttribute("style");
      a[i]!.parentElement!.removeAttribute("style");
      a[i]!.removeAttribute("style");
      b[i]!.removeAttribute("style");
      a[i]!.textContent = "0";
      b[i]!.textContent = "";
    });
    gsap.set([grain, weight, level], { clearProps: "all" });
  }
  return { revert: () => { tl.kill(); finish(); } };
}

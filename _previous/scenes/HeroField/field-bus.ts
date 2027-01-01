/** Lets the opening tell the field that something heavy has landed. */
type Ripple = { x: number; strength: number };
let listener: ((r: Ripple) => void) | null = null;
export const field = {
  /** x is 0 to 1 across the hero. Ignored if the field has not loaded. */
  ripple: (x: number, strength: number) => listener?.({ x, strength }),
  listen(fn: typeof listener) {
    listener = fn;
    return () => { if (listener === fn) listener = null; };
  },
};

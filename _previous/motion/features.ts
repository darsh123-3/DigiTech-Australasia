/** Small interface animations are fetched at the first tap, key or wheel turn: nothing uses them before that. */
export const motionFeatures = () =>
  new Promise<void>((go) => {
    const events = ["pointerdown", "keydown", "wheel", "touchstart"];
    const start = () => { events.forEach((e) => removeEventListener(e, start)); go(); };
    events.forEach((e) => addEventListener(e, start, { passive: true }));
  }).then(() => import("./dom-animation")).then((m) => m.default);

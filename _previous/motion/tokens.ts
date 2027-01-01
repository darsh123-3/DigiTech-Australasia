/**
 * One rule: everything has weight. Three feels, used everywhere.
 *  press   light things answering a touch at once
 *  settle  heavy things arriving: slow start, a small overshoot, then still
 *  drift   air and light: long, even, never urgent
 * CSS reads the same values from app.css (--ease-*, --time-*).
 */
export const press = { duration: 0.16, ease: "power2.out" } as const;
export const settle = { duration: 0.9, ease: "back.out(1.35)" } as const;
export const drift = { duration: 7, ease: "sine.inOut" } as const;

/** For Motion (interface states), same feel expressed as springs. */
export const pressSpring = { type: "spring", stiffness: 700, damping: 38, mass: 0.6 } as const;
export const settleSpring = { type: "spring", stiffness: 210, damping: 24, mass: 1.2 } as const;

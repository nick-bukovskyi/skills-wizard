import type { Transition } from "motion/react";

type Bezier = [number, number, number, number];

const EASE_OUT: Bezier = [0.22, 1, 0.36, 1];
const EASE_IN_OUT: Bezier = [0.4, 0, 0.2, 1];

export const quick = { duration: 0.14, ease: EASE_OUT } satisfies Transition;

export const calm = { duration: 0.22, ease: EASE_OUT } satisfies Transition;

export const reveal = { duration: 0.2, ease: EASE_OUT } satisfies Transition;

export const settle = {
  type: "spring",
  stiffness: 520,
  damping: 42,
} satisfies Transition;

export const draw = { duration: 0.45, ease: EASE_IN_OUT } satisfies Transition;

export const heroDelay = 0.3;

export const countUp = { duration: 0.6, ease: "easeOut" } satisfies Transition;

export const shake = { duration: 0.4, ease: "easeInOut" } satisfies Transition;

export const shakeOffsets = [0, -4, 4, -2, 2, 0];

export const stepOffset = 16;

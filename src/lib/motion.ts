import type { Transition, Variants } from "framer-motion";

/** Soft, playful defaults matching existing MarketMind motion. */
export const pageTransition: Transition = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1],
};

export const fadeUpTransition: Transition = {
  duration: 0.32,
  ease: [0.22, 1, 0.36, 1],
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
};

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

/** Instant variants when prefers-reduced-motion is on. */
export function motionSafeVariants(
  reduced: boolean | null,
  variants: Variants,
): Variants {
  if (!reduced) return variants;
  return {
    hidden: { opacity: 1, y: 0, x: 0, scale: 1 },
    show: { opacity: 1, y: 0, x: 0, scale: 1 },
    initial: { opacity: 1, y: 0, x: 0, scale: 1 },
    animate: { opacity: 1, y: 0, x: 0, scale: 1 },
    exit: { opacity: 1, y: 0, x: 0, scale: 1 },
  };
}

export function motionSafeTransition(
  reduced: boolean | null,
  transition: Transition = fadeUpTransition,
): Transition {
  if (reduced) return { duration: 0 };
  return transition;
}

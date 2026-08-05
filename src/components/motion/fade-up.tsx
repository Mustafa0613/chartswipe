"use client";

import { motion, useReducedMotion, type HTMLMotionProps, type Variants } from "framer-motion";
import {
  fadeUpTransition,
  fadeUpVariants,
  motionSafeTransition,
  motionSafeVariants,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

type FadeUpProps = HTMLMotionProps<"div"> & {
  delay?: number;
};

/** Simple fade-up mount for a section or card. */
export function FadeUp({
  children,
  className,
  delay = 0,
  ...rest
}: FadeUpProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={motionSafeVariants(reduced, fadeUpVariants)}
      transition={motionSafeTransition(reduced, {
        ...fadeUpTransition,
        delay: reduced ? 0 : delay,
      })}
      className={cn(className)}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

type StaggerProps = HTMLMotionProps<"div"> & {
  stagger?: number;
  delayChildren?: number;
};

/** Parent that staggers FadeUpItem children on mount. */
export function Stagger({
  children,
  className,
  stagger = 0.06,
  delayChildren = 0.04,
  ...rest
}: StaggerProps) {
  const reduced = useReducedMotion();
  const variants: Variants = reduced
    ? { hidden: {}, show: {} }
    : {
        hidden: {},
        show: {
          transition: { staggerChildren: stagger, delayChildren },
        },
      };

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={variants}
      className={cn(className)}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Child of Stagger — fade-up item. */
export function FadeUpItem({
  children,
  className,
  ...rest
}: HTMLMotionProps<"div">) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      variants={motionSafeVariants(reduced, fadeUpVariants)}
      transition={motionSafeTransition(reduced, fadeUpTransition)}
      className={cn(className)}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

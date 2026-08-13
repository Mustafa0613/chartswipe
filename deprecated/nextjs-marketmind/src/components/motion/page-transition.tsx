"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  motionSafeTransition,
  motionSafeVariants,
  pageTransition,
  pageVariants,
} from "@/lib/motion";

/**
 * Enter animation for App Router templates (remount on navigation).
 * Keep exit subtle — Next swaps children immediately on route change.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={motionSafeVariants(reduced, pageVariants)}
      transition={motionSafeTransition(reduced, pageTransition)}
      className="min-h-full"
      // The server can't know the reduced-motion preference, so the enter
      // styles legitimately differ on first paint. Motion owns them anyway.
      suppressHydrationWarning
    >
      {children}
    </motion.div>
  );
}

// ./src/lib/motion.ts
// Motion design tokens for Goltex.uy

import { cubicBezier } from 'motion';

export const MOTION_DURATION = {
  base: 0.4,
  fast: 0.25,
  slow: 0.6,
} as const;

export const MOTION_EASE = cubicBezier(0.22, 1, 0.36, 1);

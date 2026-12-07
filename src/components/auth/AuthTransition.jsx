import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const EASE_ENTER = [0.22, 1, 0.36, 1];
const EASE_EXIT = [0.4, 0, 1, 1];

const slideVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 16 : -16,
    y: 8,
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 0.36,
      ease: EASE_ENTER,
    },
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -16 : 16,
    y: -6,
    transition: {
      duration: 0.2,
      ease: EASE_EXIT,
    },
  }),
};

const reducedMotionVariants = {
  enter: {
    opacity: 0,
  },
  center: {
    opacity: 1,
    transition: { duration: 0.16 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.12 },
  },
};

/**
 * Transitions the inner authentication card views in place without remounting
 * the outer card shell or interrupting the adjacent architectural background.
 */
export function AuthTransition({ viewKey, direction = 1, children }) {
  const shouldReduceMotion = useReducedMotion();
  const variants = shouldReduceMotion ? reducedMotionVariants : slideVariants;

  return (
    <div className="overflow-x-hidden -mx-1 px-1 py-0.5">
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={viewKey}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="will-change-[transform,opacity]"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default AuthTransition;

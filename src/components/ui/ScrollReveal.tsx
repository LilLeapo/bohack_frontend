import { type ReactNode, useEffect, useRef } from "react";
import {
  motion,
  useAnimation,
  useInView,
  useReducedMotion
} from "framer-motion";
import cn from "../../utils/cn";

type ScrollDirection = "up" | "down" | "left" | "right" | "none";

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: ScrollDirection;
  distance?: number;
  amount?: number;
  once?: boolean;
};

const ScrollReveal = ({
  children,
  className,
  delay = 0,
  duration = 0.6,
  direction = "up",
  distance = 32,
  amount = 0.2,
  once = true
}: ScrollRevealProps) => {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = !prefersReducedMotion;
  const controls = useAnimation();
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { amount, once });

  const initialOffset = (() => {
    switch (direction) {
      case "up":
        return { y: distance };
      case "down":
        return { y: -distance };
      case "left":
        return { x: distance };
      case "right":
        return { x: -distance };
      default:
        return {};
    }
  })();

  useEffect(() => {
    if (!shouldAnimate) return;

    if (isInView) {
      controls.start("visible");
    } else if (!once) {
      controls.start("hidden");
    }
  }, [controls, isInView, once, shouldAnimate]);

  if (!shouldAnimate) {
    return <div className={cn(className)}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={cn("will-change-transform will-change-opacity", className)}
      variants={{
        hidden: { opacity: 0, ...initialOffset },
        visible: { opacity: 1, x: 0, y: 0 }
      }}
      initial="hidden"
      animate={controls}
      transition={{ duration, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;


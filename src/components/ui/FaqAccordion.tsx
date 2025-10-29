import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import cn from "../../utils/cn";

type FaqItem = {
  question: string;
  answer: string;
};

type FaqAccordionProps = {
  items: FaqItem[];
  className?: string;
};

const FaqAccordion = ({ items, className }: FaqAccordionProps) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className={cn("space-y-4", className)}>
      {items.map((item, index) => {
        const isOpen = activeIndex === index;

        return (
          <div
            key={item.question}
            className="overflow-hidden rounded-lg border border-border-main bg-bg-surface"
          >
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
              onClick={() => setActiveIndex(isOpen ? -1 : index)}
              aria-expanded={isOpen}
            >
              <span className="text-base font-semibold text-text-head">
                {item.question}
              </span>
              <ChevronDown
                className={cn(
                  "h-5 w-5 text-text-muted transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
                aria-hidden
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                  animate={
                    prefersReducedMotion ? undefined : { height: "auto", opacity: 1 }
                  }
                  exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="px-6 pb-5"
                >
                  <p className="text-sm text-text-body leading-relaxed">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

export default FaqAccordion;


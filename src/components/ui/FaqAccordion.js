import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import cn from "../../utils/cn";
const FaqAccordion = ({ items, className }) => {
    const prefersReducedMotion = useReducedMotion();
    const [activeIndex, setActiveIndex] = useState(0);
    return (_jsx("div", { className: cn("space-y-4", className), children: items.map((item, index) => {
            const isOpen = activeIndex === index;
            return (_jsxs("div", { className: "overflow-hidden rounded-lg border border-border-main bg-bg-surface", children: [_jsxs("button", { type: "button", className: "flex w-full items-center justify-between gap-4 px-6 py-4 text-left", onClick: () => setActiveIndex(isOpen ? -1 : index), "aria-expanded": isOpen, children: [_jsx("span", { className: "text-base font-semibold text-text-head", children: item.question }), _jsx(ChevronDown, { className: cn("h-5 w-5 text-text-muted transition-transform duration-200", isOpen && "rotate-180"), "aria-hidden": true })] }), _jsx(AnimatePresence, { initial: false, children: isOpen && (_jsx(motion.div, { initial: prefersReducedMotion ? false : { height: 0, opacity: 0 }, animate: prefersReducedMotion ? undefined : { height: "auto", opacity: 1 }, exit: prefersReducedMotion ? undefined : { height: 0, opacity: 0 }, transition: { duration: 0.25, ease: "easeInOut" }, className: "px-6 pb-5", children: _jsx("p", { className: "text-sm text-text-body leading-relaxed", children: item.answer }) }, "content")) })] }, item.question));
        }) }));
};
export default FaqAccordion;

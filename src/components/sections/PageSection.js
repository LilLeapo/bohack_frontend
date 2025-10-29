import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion, useReducedMotion } from "framer-motion";
import Container from "../ui/Container";
import cn from "../../utils/cn";
const PageSection = ({ title, eyebrow, description, align = "left", children, className, contentClassName, animateOnScroll = false, revealDelay = 0 }) => {
    const prefersReducedMotion = useReducedMotion();
    const shouldAnimate = animateOnScroll && !prefersReducedMotion;
    return (_jsx(motion.section, { className: cn("py-16 sm:py-20 lg:py-24", align === "center" && "text-center", className), initial: shouldAnimate ? { opacity: 0, y: 32 } : false, whileInView: shouldAnimate ? { opacity: 1, y: 0 } : undefined, viewport: shouldAnimate ? { once: true, amount: 0.2 } : undefined, transition: shouldAnimate
            ? { duration: 0.6, ease: "easeOut", delay: revealDelay }
            : undefined, children: _jsxs(Container, { className: contentClassName, children: [(eyebrow || title || description) && (_jsxs("div", { className: cn("mb-10 space-y-3", align === "center" && "mx-auto max-w-2xl"), children: [eyebrow && (_jsx("p", { className: "text-sm uppercase tracking-[0.2em] text-accent-purple", children: eyebrow })), title && (_jsx("h2", { className: "text-3xl font-semibold tracking-tight text-text-head sm:text-4xl", children: title })), description && (_jsx("p", { className: "text-base text-text-body sm:text-lg", children: description }))] })), children] }) }));
};
export default PageSection;

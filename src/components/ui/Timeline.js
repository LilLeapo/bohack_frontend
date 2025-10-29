import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import cn from "../../utils/cn";
const Timeline = ({ steps, className }) => {
    return (_jsx("ol", { className: cn("relative flex flex-col gap-8 border-l border-border-main pl-8", className), children: steps.map((step, index) => (_jsxs("li", { className: "relative", children: [_jsx("span", { className: "absolute -left-[41px] top-1 flex h-4 w-4 items-center justify-center", children: _jsx("span", { className: "h-4 w-4 rounded-full border-2 border-accent-purple bg-accent-purple/20" }) }), _jsx("p", { className: "text-xs font-medium uppercase tracking-[0.15em] text-text-muted", children: step.date }), _jsx("h3", { className: "mt-2 text-lg font-semibold text-text-head", children: step.title }), step.description && (_jsx("p", { className: "mt-2 text-sm text-text-body leading-relaxed", children: step.description })), index !== steps.length - 1 && (_jsx("span", { className: "absolute -left-[34px] top-6 h-[calc(100%+1rem)] w-px bg-border-main" }))] }, step.title))) }));
};
export default Timeline;

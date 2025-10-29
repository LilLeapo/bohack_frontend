import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import cn from "../../utils/cn";
const FeatureCard = ({ icon: Icon, title, description, className }) => {
    return (_jsxs("article", { className: cn("flex h-full flex-col gap-4 rounded-lg border border-border-main bg-bg-surface p-6 shadow-sm", className), children: [_jsx("span", { className: "flex h-12 w-12 items-center justify-center rounded-full bg-bg-secondary text-accent-purple", children: _jsx(Icon, { className: "h-6 w-6", "aria-hidden": true }) }), _jsx("h3", { className: "text-lg font-semibold text-text-head", children: title }), _jsx("p", { className: "text-sm text-text-body leading-relaxed", children: description })] }));
};
export default FeatureCard;

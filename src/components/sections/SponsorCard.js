import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const SponsorCard = ({ name, tier }) => {
    return (_jsxs("div", { className: "flex h-28 flex-col items-center justify-center gap-2 rounded-md border border-border-main bg-bg-surface p-4 text-center", children: [_jsx("p", { className: "text-sm uppercase tracking-[0.2em] text-text-muted", children: tier }), _jsx("p", { className: "text-lg font-semibold text-text-head", children: name })] }));
};
export default SponsorCard;

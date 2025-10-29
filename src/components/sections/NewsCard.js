import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const NewsCard = ({ title, summary, publishDate }) => {
    return (_jsxs("article", { className: "flex h-full flex-col gap-3 rounded-md border border-border-main bg-bg-surface p-6 transition-transform duration-150 hover:-translate-y-1", children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-[0.2em] text-text-muted", children: publishDate }), _jsx("h3", { className: "text-lg font-semibold text-text-head", children: title }), _jsx("p", { className: "text-sm text-text-body line-clamp-3", children: summary })] }));
};
export default NewsCard;

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const JudgeCard = ({ name, title, bio }) => {
    return (_jsxs("article", { className: "flex flex-col gap-3 rounded-md border border-border-main bg-bg-surface p-6 text-left", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "flex h-12 w-12 items-center justify-center rounded-full bg-bg-secondary text-base font-semibold text-accent-purple", children: name.slice(0, 1) }), _jsxs("div", { children: [_jsx("p", { className: "text-lg font-semibold text-text-head", children: name }), _jsx("p", { className: "text-sm text-text-muted", children: title })] })] }), _jsx("p", { className: "text-sm text-text-body line-clamp-4", children: bio })] }));
};
export default JudgeCard;

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import Container from "../components/ui/Container";
import Button from "../components/ui/Button";
const NotFoundPage = () => {
    return (_jsx("div", { "data-scroll-section": true, className: "flex min-h-[60vh] items-center bg-bg-secondary py-24", children: _jsxs(Container, { className: "flex flex-col items-center gap-6 text-center", children: [_jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-text-muted", children: "404 Not Found" }), _jsx("h1", { className: "text-4xl font-semibold text-text-head sm:text-5xl", children: "\u4F60\u6765\u5230\u4E86\u672A\u5B9A\u4E49\u7684\u7A7A\u95F4" }), _jsx("p", { className: "max-w-2xl text-base text-text-body", children: "\u770B\u8D77\u6765\u8FD9\u4E2A\u9875\u9762\u8FD8\u5728\u6784\u5EFA\u4E2D\uFF0C\u6216\u8005\u88AB\u6211\u4EEC\u85CF\u8FDB\u4E86\u672A\u6765\u7684\u8DEF\u7EBF\u56FE\u3002\u8FD4\u56DE\u9996\u9875\u63A2\u7D22\u66F4\u591A\u5185\u5BB9\u5427\u3002" }), _jsx(Button, { asChild: true, size: "lg", children: _jsx(Link, { to: "/", children: "\u8FD4\u56DE\u9996\u9875" }) })] }) }));
};
export default NotFoundPage;

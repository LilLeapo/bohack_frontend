import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router-dom";
import Container from "../components/ui/Container";
import Button from "../components/ui/Button";
import Footer from "../components/navigation/Footer";
import cn from "../utils/cn";
const dashboardNav = [
    { label: "概览", path: "/dashboard" },
    { label: "我的报名", path: "/dashboard/registration" },
    { label: "项目提交", path: "/dashboard/project" },
    { label: "通知中心", path: "/dashboard/notifications" },
    { label: "个人资料", path: "/dashboard/profile" }
];
const DashboardLayout = () => {
    return (_jsxs("div", { className: "flex min-h-screen bg-bg-secondary text-text-body", children: [_jsxs("aside", { className: "hidden w-64 border-r border-border-main bg-bg-primary lg:flex lg:flex-col", children: [_jsxs("div", { className: "border-b border-border-main px-6 py-5", children: [_jsx("p", { className: "text-lg font-semibold text-text-head", children: "BoHack \u63A7\u5236\u53F0" }), _jsx("p", { className: "text-xs text-text-muted", children: "\u7BA1\u7406\u62A5\u540D\u8FDB\u5EA6\u4E0E\u9879\u76EE\u63D0\u4EA4\uFF0C\u638C\u63E1\u6D3B\u52A8\u8282\u594F\u3002" })] }), _jsx("nav", { className: "flex-1 space-y-1 px-2 py-4", children: dashboardNav.map((item) => (_jsx(NavLink, { to: item.path, end: item.path === "/dashboard", className: ({ isActive }) => cn("block rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-bg-secondary", isActive
                                ? "bg-bg-secondary text-accent-purple"
                                : "text-text-body"), children: item.label }, item.path))) }), _jsx("div", { className: "px-6 py-4", children: _jsx(Button, { variant: "secondary", className: "w-full text-sm", asChild: true, children: _jsx(Link, { to: "/", children: "\u8FD4\u56DE\u9996\u9875" }) }) })] }), _jsxs("div", { className: "flex flex-1 flex-col", children: [_jsx("header", { className: "flex h-16 items-center border-b border-border-main bg-bg-primary px-4 lg:hidden", children: _jsx("p", { className: "text-sm font-medium text-text-head", children: "\u63A7\u5236\u53F0" }) }), _jsx("main", { className: "flex-1 py-10", children: _jsx(Container, { size: "wide", children: _jsx(Outlet, {}) }) }), _jsx(Footer, {})] }), _jsx(ScrollRestoration, {})] }));
};
export default DashboardLayout;

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Button from "../ui/Button";
import Container from "../ui/Container";
import cn from "../../utils/cn";
const navItems = [
    { label: "首页", path: "/" },
    { label: "活动日程", path: "/schedule" },
    { label: "新闻公告", path: "/news" },
    { label: "评委团队", path: "/judges" },
    { label: "赞助伙伴", path: "/sponsors" },
    { label: "FAQ", path: "/faq" },
    { label: "联系我们", path: "/contact" }
];
const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const toggleMenu = () => setIsOpen((prev) => !prev);
    return (_jsxs("header", { className: "sticky top-0 z-40 border-b border-border-main bg-bg-primary/90 backdrop-blur", children: [_jsxs(Container, { className: "flex h-16 items-center justify-between gap-6", children: [_jsxs(Link, { to: "/", className: "flex items-center gap-2 text-lg font-semibold", children: [_jsx("span", { className: "flex h-9 w-9 items-center justify-center rounded-lg bg-accent-purple text-base font-bold text-white", children: "BH" }), _jsx("span", { className: "text-text-head", children: "BoHack" })] }), _jsx("nav", { className: "hidden items-center gap-2 text-sm font-medium text-text-body lg:flex", children: navItems.map((item) => (_jsx(NavLink, { to: item.path, className: ({ isActive }) => cn("rounded-md px-3 py-2 transition-colors hover:text-text-head", isActive && "text-accent-purple"), children: item.label }, item.path))) }), _jsxs("div", { className: "hidden items-center gap-3 lg:flex", children: [_jsx(Button, { variant: "ghost", asChild: true, children: _jsx(Link, { to: "/login", children: "\u767B\u5F55" }) }), _jsx(Button, { size: "sm", asChild: true, children: _jsx(Link, { to: "/register", children: "\u7ACB\u5373\u62A5\u540D" }) })] }), _jsx("button", { type: "button", onClick: toggleMenu, className: "inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-main text-text-head lg:hidden", "aria-label": "Toggle navigation", children: isOpen ? _jsx(X, { className: "h-5 w-5" }) : _jsx(Menu, { className: "h-5 w-5" }) })] }), isOpen && (_jsx("div", { className: "border-t border-border-main bg-bg-primary pb-6 pt-3 lg:hidden", children: _jsxs(Container, { className: "flex flex-col gap-3", children: [navItems.map((item) => (_jsx(NavLink, { to: item.path, onClick: () => setIsOpen(false), className: ({ isActive }) => cn("rounded-md px-3 py-2 text-sm font-medium text-text-body transition-colors hover:bg-bg-secondary hover:text-text-head", isActive && "text-accent-purple"), children: item.label }, item.path))), _jsxs("div", { className: "mt-2 flex flex-col gap-2", children: [_jsx(Button, { variant: "ghost", className: "justify-center", asChild: true, children: _jsx(Link, { to: "/login", onClick: () => setIsOpen(false), children: "\u767B\u5F55" }) }), _jsx(Button, { className: "justify-center", asChild: true, children: _jsx(Link, { to: "/register", onClick: () => setIsOpen(false), children: "\u7ACB\u5373\u62A5\u540D" }) })] })] }) }))] }));
};
export default Navbar;

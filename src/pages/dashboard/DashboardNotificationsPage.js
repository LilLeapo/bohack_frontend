import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const notifications = [
    {
        id: 1,
        title: "预约导师成功",
        content: "你已预约 10 月 12 日 15:00 的导师辅导，请提前准备 Demo。",
        date: "2025-10-05",
        read: false
    },
    {
        id: 2,
        title: "资料更新提醒",
        content: "请完善团队成员信息，确保队友均已绑定账户。",
        date: "2025-09-30",
        read: true
    },
    {
        id: 3,
        title: "报名审核资料提交成功",
        content: "你的报名信息已进入审核流程，我们将在 3 个工作日内回复。",
        date: "2025-09-26",
        read: true
    }
];
const DashboardNotificationsPage = () => {
    return (_jsxs("div", { className: "space-y-8", children: [_jsxs("header", { className: "space-y-2", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head", children: "\u901A\u77E5\u4E2D\u5FC3" }), _jsx("p", { className: "text-sm text-text-body", children: "\u67E5\u770B\u6765\u81EA\u7EC4\u59D4\u4F1A\u7684\u63D0\u9192\u4E0E\u516C\u544A\uFF0C\u91CD\u8981\u4FE1\u606F\u4E5F\u4F1A\u53D1\u9001\u81F3\u4F60\u7684\u90AE\u7BB1\u3002" })] }), _jsx("div", { className: "space-y-4", children: notifications.map((notification) => (_jsxs("div", { className: `rounded-md border border-border-main bg-bg-surface p-5 shadow-subtle ${notification.read ? "opacity-80" : ""}`, children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [_jsx("p", { className: "text-base font-semibold text-text-head", children: notification.title }), _jsx("span", { className: "text-xs uppercase tracking-[0.2em] text-text-muted", children: notification.date })] }), _jsx("p", { className: "mt-3 text-sm text-text-body", children: notification.content })] }, notification.id))) })] }));
};
export default DashboardNotificationsPage;

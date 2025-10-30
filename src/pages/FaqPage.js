import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Container from "../components/ui/Container";
const faqItems = [
    {
        question: "报名是否需要技术背景？",
        answer: "BoHack 欢迎开发者、设计师、产品经理及任何热爱创新的人参与。我们建议组建跨职能团队，但个人报名也可以在活动现场寻找队友。"
    },
    {
        question: "如何选择赛道？",
        answer: "今年设置 AI 驱动体验、未来城市、开放金融三大赛道。你可以在报名时选择意向赛道，也可以在开赛后与导师沟通后再确认。"
    },
    {
        question: "现场是否提供餐饮与休息区？",
        answer: "是的，组委会提供早餐、午餐、晚餐及夜宵，并设有 24 小时咖啡补给站。同时配置静音休息室，提供基础床垫与毛毯。"
    },
    {
        question: "可以提前准备代码或设计吗？",
        answer: "为了确保公平，所有参赛工作应在现场开始后进行。你可以提前准备常用的组件库或工具，但核心项目代码需在比赛期间完成。"
    },
    {
        question: "是否需要自带设备？",
        answer: "请自带个人电脑及必要的外设。活动现场提供显示器、充电设施、网络与打印设备。若需要特殊硬件，请提前联系组委会。"
    }
];
const FaqPage = () => {
    return (_jsx("div", { "data-scroll-section": true, className: "min-h-screen bg-bg-secondary pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24", children: _jsxs(Container, { size: "narrow", className: "space-y-10", children: [_jsxs("header", { className: "space-y-4 text-center", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u5E38\u89C1\u95EE\u9898" }), _jsx("p", { className: "text-base text-text-body", children: "\u627E\u4E0D\u5230\u7B54\u6848\uFF1F\u53D1\u9001\u90AE\u4EF6\u81F3 hello@bohack.io\uFF0C\u6211\u4EEC\u4F1A\u53CA\u65F6\u7B54\u590D\u3002" })] }), _jsx("div", { className: "space-y-6 rounded-md border border-border-main bg-bg-surface p-8", children: faqItems.map((item) => (_jsxs("div", { className: "border-b border-border-main pb-6 last:border-b-0 last:pb-0", children: [_jsx("h2", { className: "text-lg font-semibold text-text-head", children: item.question }), _jsx("p", { className: "mt-3 text-sm text-text-body leading-relaxed", children: item.answer })] }, item.question))) })] }) }));
};
export default FaqPage;

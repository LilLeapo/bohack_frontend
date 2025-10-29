import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import PageSection from "../components/sections/PageSection";
import Container from "../components/ui/Container";
import JudgeCard from "../components/sections/JudgeCard";
const judges = [
    {
        name: "Luna Zhang",
        title: "Stripe 资深产品技术总监",
        bio: "负责全球支付体验与新产品探索，擅长构建以开发者为中心的生态系统。"
    },
    {
        name: "Leo Chen",
        title: "Linear 工程负责人",
        bio: "专注创造高效工作流工具，推崇简洁优雅的前端架构，帮助团队增强执行力。"
    },
    {
        name: "Mia Xu",
        title: "Rebase Capital 合伙人",
        bio: "关注早期科技创业，着重评估项目的商业路径与社会影响。"
    },
    {
        name: "Ethan Li",
        title: "Vercel 首席架构师",
        bio: "在高性能前端和边缘计算领域深耕多年，将关注项目的可扩展性与开发者体验。"
    },
    {
        name: "Ava Gu",
        title: "IDEO 亚太创意总监",
        bio: "擅长设计思维与用户体验研究，为项目提供设计策略与叙事辅导。"
    },
    {
        name: "Jason Wu",
        title: "AWS AI/ML 首席解决方案架构师",
        bio: "拥有丰富的云端 AI 项目实战经验，关注模型落地与数据合规。"
    }
];
const JudgesPage = () => {
    return (_jsxs("div", { "data-scroll-section": true, className: "bg-bg-primary py-16 sm:py-20 lg:py-24", children: [_jsxs(Container, { children: [_jsxs("header", { className: "mb-12 space-y-4", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u8BC4\u59D4\u4ECB\u7ECD" }), _jsx("p", { className: "max-w-3xl text-base text-text-body", children: "\u6211\u4EEC\u9080\u8BF7\u6765\u81EA\u4EA7\u54C1\u3001\u5DE5\u7A0B\u3001\u6295\u8D44\u4E0E\u8BBE\u8BA1\u7B49\u9886\u57DF\u7684\u4E13\u5BB6\u62C5\u4EFB\u8BC4\u59D4\uFF0C\u4E3A\u53C2\u8D5B\u56E2\u961F\u5E26\u6765\u591A\u5143\u89C6\u89D2\u3002\u8BC4\u5BA1\u5C06\u7ED3\u5408\u9879\u76EE\u521B\u65B0\u6027\u3001\u6280\u672F\u5B9E\u73B0\u3001\u7528\u6237\u4F53\u9A8C\u548C\u6F5C\u5728\u5F71\u54CD\u8FDB\u884C\u7EFC\u5408\u6253\u5206\u3002" })] }), _jsx("div", { className: "grid gap-6 md:grid-cols-2 lg:grid-cols-3", children: judges.map((judge) => (_jsx(JudgeCard, { ...judge }, judge.name))) })] }), _jsx(PageSection, { align: "center", className: "bg-bg-secondary", title: "\u6210\u4E3A\u5BFC\u5E08\u6216\u8BC4\u59D4", description: "\u5982\u679C\u4F60\u5E0C\u671B\u52A0\u5165\u8BC4\u5BA1\u56E2\u6216\u4EE5\u5BFC\u5E08\u8EAB\u4EFD\u53C2\u4E0E\u6D3B\u52A8\uFF0C\u8BF7\u8054\u7CFB\u6211\u4EEC\u7684\u5408\u4F5C\u56E2\u961F\u3002", children: _jsxs("div", { className: "mx-auto inline-flex items-center gap-3 rounded-md border border-border-main bg-bg-surface px-6 py-4 text-sm text-text-body", children: [_jsx("span", { children: "\u53D1\u9001\u90AE\u4EF6\u81F3\uFF1A" }), _jsx("a", { href: "mailto:partner@bohack.io", className: "font-medium text-accent-purple", children: "partner@bohack.io" })] }) })] }));
};
export default JudgesPage;

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import PageSection from "../components/sections/PageSection";
import Container from "../components/ui/Container";
const newsList = [
    {
        id: "kickoff",
        title: "黑客松 Kickoff 全面指南",
        summary: "了解开幕式流程、签到须知以及组委会为你准备的资源清单，帮助团队快速进入状态。",
        publishDate: "2025-09-25"
    },
    {
        id: "mentor-office-hours",
        title: "导师 Office Hour 预约通道开启",
        summary: "BoHack 与多位技术与产品导师合作，开放一对一指导时间，预约方式及规则详见本文。",
        publishDate: "2025-09-28"
    },
    {
        id: "demo-day",
        title: "决赛路演评分标准公布",
        summary: "包含创新性、可行性、体验设计、潜在影响力与陈述表现五项维度，详列评分说明与建议。",
        publishDate: "2025-10-02"
    }
];
const NewsPage = () => {
    return (_jsxs("div", { "data-scroll-section": true, className: "bg-bg-secondary py-16 sm:py-20 lg:py-24", children: [_jsxs(Container, { children: [_jsxs("header", { className: "mb-12 space-y-4", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u65B0\u95FB\u4E0E\u516C\u544A" }), _jsx("p", { className: "max-w-2xl text-base text-text-body", children: "\u83B7\u53D6 BoHack \u6700\u65B0\u52A8\u6001\u3001\u6D41\u7A0B\u66F4\u65B0\u4E0E\u91CD\u8981\u901A\u77E5\u3002\u6240\u6709\u6B63\u5F0F\u516C\u544A\u4E5F\u4F1A\u540C\u6B65\u53D1\u9001\u5230\u6CE8\u518C\u90AE\u7BB1\u3002" })] }), _jsx("div", { className: "grid gap-6 md:grid-cols-2", children: newsList.map((news) => (_jsxs(Link, { to: `/news/${news.id}`, className: "group rounded-md border border-border-main bg-bg-surface p-6 transition-transform duration-150 hover:-translate-y-1", children: [_jsx("p", { className: "text-xs font-medium uppercase tracking-[0.2em] text-text-muted", children: news.publishDate }), _jsx("h2", { className: "mt-3 text-xl font-semibold text-text-head group-hover:text-accent-purple", children: news.title }), _jsx("p", { className: "mt-3 text-sm text-text-body", children: news.summary }), _jsx("span", { className: "mt-4 inline-block text-sm font-medium text-accent-purple", children: "\u9605\u8BFB\u8BE6\u60C5 \u2192" })] }, news.id))) })] }), _jsx(PageSection, { title: "\u8BA2\u9605\u65B0\u95FB\u901A\u8BAF", description: "\u586B\u5199\u90AE\u7BB1\u5373\u53EF\u7B2C\u4E00\u65F6\u95F4\u83B7\u53D6\u6D3B\u52A8\u8FDB\u5C55\u3002\u6211\u4EEC\u53EA\u5728\u6709\u91CD\u8981\u66F4\u65B0\u65F6\u53D1\u9001\uFF0C\u62D2\u7EDD\u9A9A\u6270\u3002", align: "center", className: "bg-bg-primary", children: _jsxs("form", { className: "mx-auto flex max-w-md flex-col gap-3 sm:flex-row", children: [_jsx("input", { type: "email", placeholder: "your@email.com", className: "h-12 flex-1 rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body placeholder:text-text-muted focus:border-accent-purple focus:outline-none focus:ring-0" }), _jsx("button", { type: "submit", className: "h-12 rounded-md bg-accent-purple px-6 text-sm font-medium text-white hover:bg-purple-dark", children: "\u8BA2\u9605" })] }) })] }));
};
export default NewsPage;

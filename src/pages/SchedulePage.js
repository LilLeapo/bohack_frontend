import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import PageSection from "../components/sections/PageSection";
import Container from "../components/ui/Container";
const scheduleItems = [
    {
        time: "09:00",
        title: "签到 & 欢迎早餐",
        location: "主会场 A",
        description: "完成签到、领取参赛包，与组委会、赞助商代表交流，了解赛事规则。"
    },
    {
        time: "10:00",
        title: "开幕式 & 评委介绍",
        location: "主舞台",
        description: "组委会介绍活动安排，评委分享关注赛道及评审标准。"
    },
    {
        time: "11:00",
        title: "黑客松正式开始",
        location: "协作空间",
        description: "参赛队伍开始项目构建，可预约导师 Office Hour，申请云资源与 API Key。"
    },
    {
        time: "18:00",
        title: "中期同步 & 项目检查点",
        location: "评审室",
        description: "提交项目进展速报，评委与导师提供定向反馈，确保项目保持在正确轨道。"
    },
    {
        time: "次日 09:00",
        title: "提交截止 & 技术验收",
        location: "控制台",
        description: "完成 Demo、材料与代码提交，技术团队将统一进行部署与验收测试。"
    },
    {
        time: "次日 14:00",
        title: "决赛路演 & 颁奖",
        location: "主舞台",
        description: "入围队伍进行 6 分钟展示 + 4 分钟 Q&A，全场票选与评委评分综合决出获奖名单。"
    }
];
const SchedulePage = () => {
    return (_jsxs("div", { "data-scroll-section": true, className: "bg-bg-secondary pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24", children: [_jsxs(Container, { size: "narrow", className: "rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle", children: [_jsxs("header", { className: "mb-10 space-y-4 text-center", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u6D3B\u52A8\u65E5\u7A0B" }), _jsx("p", { className: "text-base text-text-body", children: "\u4E24\u5929\u4E00\u591C\u7684\u6C89\u6D78\u5F0F\u9ED1\u5BA2\u677E\u4F53\u9A8C\uFF0C\u7D27\u51D1\u800C\u5BCC\u6709\u6FC0\u52B1\u3002\u8BF7\u5173\u6CE8\u6BCF\u4E2A\u5173\u952E\u91CC\u7A0B\u7891\uFF0C\u5408\u7406\u89C4\u5212\u56E2\u961F\u8282\u594F\u3002" })] }), _jsx("div", { className: "relative border-l border-border-main", children: scheduleItems.map((item, index) => (_jsxs("div", { className: "relative pl-8 pb-10 last:pb-0", children: [_jsx("span", { className: "absolute -left-[9px] top-2 flex h-4 w-4 items-center justify-center rounded-full border border-accent-purple bg-accent-purple/20" }), _jsx("p", { className: "text-xs font-medium uppercase tracking-[0.2em] text-text-muted", children: item.time }), _jsx("h2", { className: "mt-2 text-xl font-semibold text-text-head", children: item.title }), _jsx("p", { className: "text-sm text-accent-purple", children: item.location }), _jsx("p", { className: "mt-3 text-sm leading-relaxed text-text-body", children: item.description }), index !== scheduleItems.length - 1 && (_jsx("div", { className: "absolute -left-0.5 top-8 h-full w-px bg-border-main" }))] }, item.time))) })] }), _jsx(PageSection, { title: "\u66F4\u591A\u6D3B\u52A8 Tips", description: "\u63D0\u524D\u719F\u6089\u73B0\u573A\u8D44\u6E90\u3001\u63D0\u4EA4\u89C4\u8303\u4E0E\u5BFC\u5E08\u9884\u7EA6\u65B9\u5F0F\uFF0C\u4F1A\u8BA9\u4F60\u5728\u9ED1\u5BA2\u677E\u671F\u95F4\u8F7B\u677E\u5F88\u591A\u3002", align: "center", children: _jsx("div", { className: "mx-auto max-w-3xl rounded-md border border-border-main bg-bg-surface p-8 text-left shadow-subtle", children: _jsxs("ul", { className: "list-disc space-y-3 pl-6 text-sm text-text-body", children: [_jsx("li", { children: "\u53C2\u8D5B\u8005\u9700\u643A\u5E26\u6709\u6548\u8BC1\u4EF6\u7B7E\u5230\uFF0C\u73B0\u573A\u63D0\u4F9B 24 \u5C0F\u65F6\u5496\u5561\u3001\u8336\u70B9\u4E0E\u4F11\u606F\u533A\u3002" }), _jsx("li", { children: "\u6280\u672F\u9A8C\u6536\u8981\u6C42\u63D0\u4EA4\uFF1ADemo \u5730\u5740\u3001\u4EE3\u7801\u4ED3\u5E93\u3001\u9879\u76EE\u4ECB\u7ECD\u6587\u6863\uFF08PDF\uFF09\uFF0C\u5EFA\u8BAE\u4F7F\u7528\u6A21\u677F\u3002" }), _jsx("li", { children: "\u5BFC\u5E08 Office Hour \u9700\u63D0\u524D\u5728\u63A7\u5236\u53F0\u9884\u7EA6\uFF0C\u6BCF\u4E2A\u56E2\u961F\u6700\u591A\u9884\u7EA6 3 \u6B21\uFF0C\u6BCF\u6B21 20 \u5206\u949F\u3002" }), _jsx("li", { children: "\u82E5\u9700\u79DF\u501F\u786C\u4EF6\u8BBE\u5907\u8BF7\u63D0\u524D\u8054\u7CFB\u5DE5\u4F5C\u4EBA\u5458\uFF0C\u73B0\u573A\u63D0\u4F9B\u5E38\u7528\u5F00\u53D1\u677F\u3002" })] }) }) })] }));
};
export default SchedulePage;

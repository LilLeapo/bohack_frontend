import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import PageSection from "../components/sections/PageSection";
import Container from "../components/ui/Container";
import SponsorCard from "../components/sections/SponsorCard";
const sponsorTiers = [
    {
        tier: "战略合作伙伴",
        sponsors: ["Vercel", "AWS", "Stripe"]
    },
    {
        tier: "铂金赞助",
        sponsors: ["OpenAI", "Notion", "Segment"]
    },
    {
        tier: "黄金赞助",
        sponsors: ["Linear", "Figma", "Sentry", "Supabase"]
    },
    {
        tier: "社区支持",
        sponsors: ["掘金社区", "开源社", "上海联合创新空间"]
    }
];
const SponsorsPage = () => {
    return (_jsxs("div", { "data-scroll-section": true, className: "bg-bg-secondary pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24", children: [_jsxs(Container, { children: [_jsxs("header", { className: "mb-12 space-y-4", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u8D5E\u52A9\u4F19\u4F34" }), _jsx("p", { className: "max-w-3xl text-base text-text-body", children: "\u611F\u8C22\u6BCF\u4E00\u4F4D\u5408\u4F5C\u4F19\u4F34\u7684\u652F\u6301\u3002\u4ECE\u4E91\u8D44\u6E90\u3001\u652F\u4ED8\u5E73\u53F0\u3001\u534F\u4F5C\u5DE5\u5177\u5230\u4E13\u4E1A\u8F85\u5BFC\uFF0C\u4ED6\u4EEC\u4E3A\u53C2\u8D5B\u8005\u63D0\u4F9B\u5706\u68A6\u821E\u53F0\u3002" })] }), _jsx("div", { className: "space-y-10", children: sponsorTiers.map((tier) => (_jsxs("section", { className: "space-y-4", children: [_jsx("h2", { className: "text-lg font-semibold text-text-head", children: tier.tier }), _jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: tier.sponsors.map((name) => (_jsx(SponsorCard, { name: name, tier: tier.tier }, name))) })] }, tier.tier))) })] }), _jsx("div", { className: "mt-16", children: _jsx(PageSection, { className: "bg-bg-secondary", align: "center", title: "\u6210\u4E3A\u8D5E\u52A9\u5546", description: "\u6211\u4EEC\u63D0\u4F9B\u54C1\u724C\u66DD\u5149\u3001\u4EBA\u624D\u62DB\u52DF\u3001\u6280\u672F\u4E13\u573A\u7B49\u591A\u79CD\u5408\u4F5C\u6743\u76CA\u3002\u6B22\u8FCE\u4E0E\u6211\u4EEC\u8BA8\u8BBA\u5B9A\u5236\u65B9\u6848\u3002", children: _jsxs("div", { className: "mx-auto max-w-xl rounded-md border border-border-main bg-bg-surface p-6 text-left text-sm text-text-body shadow-subtle", children: [_jsx("p", { children: "\u8D5E\u52A9\u6743\u76CA\u5305\u542B\uFF1A" }), _jsxs("ul", { className: "mt-3 list-disc space-y-2 pl-5", children: [_jsx("li", { children: "\u54C1\u724C\u66DD\u5149\uFF1A\u5B98\u7F51\u3001\u4F1A\u573A\u7269\u6599\u3001\u5A92\u4F53\u7A3F\u4EF6\u591A\u89E6\u70B9\u9732\u51FA\u3002" }), _jsx("li", { children: "\u4EBA\u624D\u8FDE\u63A5\uFF1A\u4F18\u5148\u83B7\u53D6\u4F18\u79C0\u56E2\u961F\u4E0E\u4E2A\u4EBA\u7684\u7B80\u5386\u5339\u914D\u3002" }), _jsx("li", { children: "\u4E3B\u9898\u5171\u521B\uFF1A\u4EE5\u4F01\u4E1A\u547D\u9898\u6216\u6280\u672F\u6808\u4E3A\u6838\u5FC3\u7684\u4E13\u5C5E\u6311\u6218\u3002" }), _jsx("li", { children: "\u6280\u672F\u652F\u6301\uFF1A\u73B0\u573A\u5C55\u53F0\u3001Workshop\u3001\u6280\u672F\u987E\u95EE\u5E2D\u4F4D\u7B49\u3002" })] }), _jsxs("p", { className: "mt-4", children: ["\u8054\u7CFB\u90AE\u7BB1\uFF1A", " ", _jsx("a", { href: "mailto:sponsor@bohack.io", className: "text-accent-purple", children: "sponsor@bohack.io" })] })] }) }) })] }));
};
export default SponsorsPage;

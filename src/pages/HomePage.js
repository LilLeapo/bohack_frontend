import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import CountdownTimer from "../components/ui/CountdownTimer";
import PageSection from "../components/sections/PageSection";
import NewsCard from "../components/sections/NewsCard";
import JudgeCard from "../components/sections/JudgeCard";
import SponsorCard from "../components/sections/SponsorCard";
const mockNews = [
    {
        title: "BoHack 2025 报名开启，一起打造下一代解决方案",
        summary: "今年我们聚焦 AI、可持续发展与社会创新三个赛道，邀请优秀团队在 48 小时内完成原型设计和路演展示。",
        publishDate: "2025-09-12"
    },
    {
        title: "评委阵容公布：来自 Stripe、Vercel、OpenAI 的技术领袖",
        summary: "评委团队涵盖架构师、投资人和设计专家，将从创新性、可行性与影响力三个维度进行评审。",
        publishDate: "2025-09-18"
    },
    {
        title: "首次开放创意导师席位，助力参赛者完善项目",
        summary: "活动期间将安排导师 Office Hour，提供产品策略、商业模型、技术实现等多维度指导。",
        publishDate: "2025-09-21"
    }
];
const mockJudges = [
    {
        name: "Luna Zhang",
        title: "Stripe 资深产品技术总监",
        bio: "负责全球支付体验与新产品探索，专注打造以开发者为中心的产品生态。"
    },
    {
        name: "Leo Chen",
        title: "Linear 创始成员 / 工程负责人",
        bio: "擅长快速构建高性能前端应用，并倡导以设计驱动的团队协作模式。"
    },
    {
        name: "Mia Xu",
        title: "Rebase Capital 合伙人",
        bio: "长期关注早期创新项目投资，重点布局 AI for Good 与未来出行领域。"
    }
];
const mockSponsors = [
    { name: "Vercel", tier: "战略合作" },
    { name: "Stripe", tier: "铂金赞助" },
    { name: "Notion", tier: "铂金赞助" },
    { name: "OpenAI", tier: "黄金赞助" },
    { name: "Segment", tier: "黄金赞助" },
    { name: "Linear", tier: "白银赞助" }
];
const HomePage = () => {
    const prefersReducedMotion = useReducedMotion();
    const heroShouldAnimate = !prefersReducedMotion;
    return (_jsxs("div", { className: "space-y-20", children: [_jsx(motion.section, { className: "bg-bg-primary py-20 sm:py-28", initial: heroShouldAnimate ? { opacity: 0, y: 40 } : false, animate: heroShouldAnimate ? { opacity: 1, y: 0 } : undefined, transition: heroShouldAnimate
                    ? { duration: 0.75, ease: "easeOut", delay: 0.1 }
                    : undefined, children: _jsxs(Container, { className: "flex flex-col items-center gap-10 text-center", children: [_jsxs("div", { className: "space-y-6", children: [_jsx("p", { className: "text-sm uppercase tracking-[0.2em] text-accent-purple", children: "BoHack 2025" }), _jsx("h1", { className: "text-4xl font-semibold text-text-head sm:text-6xl", children: "48 \u5C0F\u65F6\uFF0C\u6784\u5EFA\u672A\u6765\u7684\u5F00\u53D1\u8005\u4F53\u9A8C" }), _jsx("p", { className: "mx-auto max-w-2xl text-base text-text-body sm:text-lg", children: "\u8FDE\u63A5\u6700\u5177\u521B\u9020\u529B\u7684\u5DE5\u7A0B\u5E08\u3001\u8BBE\u8BA1\u5E08\u4E0E\u4EA7\u54C1\u4EBA\u3002\u6211\u4EEC\u63D0\u4F9B\u573A\u5730\u3001\u8D44\u6E90\u4E0E\u5BFC\u5E08\uFF0C \u671F\u5F85\u4F60\u5728\u8FD9\u91CC\u63A2\u7D22 AI\u3001Web3\u3001\u53EF\u6301\u7EED\u79D1\u6280\u7684\u65E0\u9650\u53EF\u80FD\u3002" })] }), _jsx(CountdownTimer, { targetDate: "2025-11-08T09:00:00+08:00" }), _jsxs("div", { className: "flex flex-col items-center gap-3 sm:flex-row", children: [_jsx(Button, { size: "lg", asChild: true, children: _jsx(Link, { to: "/register", children: "\u7ACB\u5373\u62A5\u540D" }) }), _jsx(Button, { variant: "ghost", size: "lg", asChild: true, children: _jsx(Link, { to: "/schedule", children: "\u67E5\u770B\u65E5\u7A0B" }) })] })] }) }), _jsx(PageSection, { eyebrow: "\u6700\u65B0\u52A8\u6001", title: "\u91CD\u8981\u901A\u77E5 & \u65B0\u95FB", description: "\u5B9E\u65F6\u638C\u63E1\u62A5\u540D\u52A8\u6001\u3001\u6D3B\u52A8\u6307\u5357\u4E0E\u5B98\u65B9\u516C\u544A\u3002", className: "bg-bg-secondary", animateOnScroll: true, revealDelay: 0.05, children: _jsx("div", { className: "grid gap-6 md:grid-cols-3", children: mockNews.map((news) => (_jsx(NewsCard, { ...news }, news.title))) }) }), _jsx(PageSection, { eyebrow: "\u8BC4\u59D4\u56E2\u961F", title: "\u6765\u81EA\u5168\u7403\u9876\u5C16\u516C\u53F8\u7684\u8BC4\u59D4\u9635\u5BB9", description: "\u6211\u4EEC\u9080\u8BF7\u6280\u672F\u3001\u4EA7\u54C1\u4E0E\u6295\u8D44\u9886\u57DF\u7684\u91CD\u91CF\u7EA7\u5609\u5BBE\uFF0C\u4E3A\u4F60\u7684\u9879\u76EE\u63D0\u4F9B\u4E13\u4E1A\u6307\u5BFC\u4E0E\u8BC4\u4EF7\u3002", animateOnScroll: true, revealDelay: 0.1, children: _jsx("div", { className: "grid gap-6 md:grid-cols-3", children: mockJudges.map((judge) => (_jsx(JudgeCard, { ...judge }, judge.name))) }) }), _jsx(PageSection, { eyebrow: "\u8D5E\u52A9\u4F19\u4F34", title: "\u4E0E\u524D\u6CBF\u79D1\u6280\u54C1\u724C\u5171\u521B", description: "\u611F\u8C22\u6BCF\u4E00\u4F4D\u5408\u4F5C\u4F19\u4F34\u63D0\u4F9B\u7684\u8D44\u6E90\u652F\u6301\uFF0C\u52A9\u529B\u9ED1\u5BA2\u677E\u4F53\u9A8C\u5168\u9762\u5347\u7EA7\u3002", className: "bg-bg-secondary", animateOnScroll: true, revealDelay: 0.15, children: _jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: mockSponsors.map((sponsor) => (_jsx(SponsorCard, { ...sponsor }, sponsor.name))) }) })] }));
};
export default HomePage;

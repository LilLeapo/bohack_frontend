import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Handshake, Laptop2, UsersRound } from "lucide-react";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import CountdownTimer from "../components/ui/CountdownTimer";
import PageSection from "../components/sections/PageSection";
import JudgeCard from "../components/sections/JudgeCard";
import SponsorCard from "../components/sections/SponsorCard";
import FeatureCard from "../components/ui/FeatureCard";
import Timeline from "../components/ui/Timeline";
import FaqAccordion from "../components/ui/FaqAccordion";
const featureItems = [
    {
        title: "丰厚奖金与荣誉",
        description: "总奖金池 50 万元人民币，覆盖最佳技术实现、最佳社会影响等多个奖项，团队与个人都能获得舞台与曝光。",
        icon: Award
    },
    {
        title: "行业大咖与导师",
        description: "来自 Stripe、Vercel、OpenAI 等公司的评委与导师全程陪伴，针对产品策略、架构设计和融资路径提供即时建议。",
        icon: UsersRound
    },
    {
        title: "技术工作坊",
        description: "赛前一周推出密集型 Workshop，包含 AI 应用快速落地、前端性能优化与产品叙事训练，帮助团队快速对齐方向。",
        icon: Laptop2
    },
    {
        title: "结识优秀伙伴",
        description: "200+ 参赛者覆盖前端、后端、设计、商业等背景，Hack 期间的社交与配对环节将促成更多长期合作。",
        icon: Handshake
    }
];
const judges = [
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
    },
    {
        name: "Aaron Wu",
        title: "Vercel 亚太区解决方案架构负责人",
        bio: "致力于帮助团队打造快如即时的前端体验，并推动 Edge 架构在企业场景落地。"
    }
];
const sponsors = [
    { name: "Vercel", tier: "战略合作" },
    { name: "Stripe", tier: "铂金赞助" },
    { name: "Notion", tier: "铂金赞助" },
    { name: "OpenAI", tier: "黄金赞助" },
    { name: "Segment", tier: "黄金赞助" },
    { name: "Linear", tier: "白银赞助" }
];
const timelineSteps = [
    {
        title: "Step 1 · 立即报名",
        date: "即日起 - 2025 年 10 月 25 日",
        description: "提交个人或团队信息，选择意向赛道，我们将在 48 小时内确认参赛资格。"
    },
    {
        title: "Step 2 · 组队与创意",
        date: "2025 年 10 月 26 日 - 11 月 1 日",
        description: "参加线上配对活动，与潜在队友打磨创意，并提前预约导师方向。"
    },
    {
        title: "Step 3 · 48 小时开发",
        date: "2025 年 11 月 8 - 10 日",
        description: "在上海浦东联合办公空间集中开发，我们提供现场设备、餐饮与技术支持。"
    },
    {
        title: "Step 4 · 项目提交",
        date: "2025 年 11 月 10 日 18:00",
        description: "提交最终 Demo、文档与演示材料，评审组将进行初筛与评分。"
    },
    {
        title: "Step 5 · 路演与评审",
        date: "2025 年 11 月 10 日 19:00",
        description: "入围团队现场路演，评委提问点评，最终公布获奖名单与颁奖。"
    }
];
const faqItems = [
    {
        question: "谁可以参加 BoHack？",
        answer: "BoHack 欢迎开发者、设计师、产品经理及任何热爱创新的人参与。我们建议组建跨职能团队，但个人报名也可以在活动现场寻找队友。"
    },
    {
        question: "活动是线上还是线下？",
        answer: "本届 BoHack 全程线下举行，地点位于上海浦东创新中心。我们提供 24 小时开放的黑客空间与完善的后勤保障。"
    },
    {
        question: "需要提前准备代码或方案吗？",
        answer: "为了公平起见，核心代码与设计需在活动期间完成。你可以提前准备常用组件库或调研资料，现场导师会帮助你快速起步。"
    },
    {
        question: "我没有队友怎么办？",
        answer: "报名后可参与官方配对活动。我们还在开幕前安排破冰与创意墙，帮助你在现场快速找到志同道合的伙伴。"
    }
];
const HomePage = () => {
    const prefersReducedMotion = useReducedMotion();
    const pageRef = useRef(null);
    const heroSectionRef = useRef(null);
    const heroTitleRef = useRef(null);
    const parallaxImageRef = useRef(null);
    useEffect(() => {
        if (prefersReducedMotion)
            return;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
            if (heroTitleRef.current) {
                gsap.fromTo(heroTitleRef.current, { opacity: 0, y: 40 }, {
                    opacity: 1,
                    y: 0,
                    duration: 1.1,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: heroTitleRef.current,
                        scroller: "[data-scroll-container]",
                        start: "top 80%",
                        toggleActions: "play none none none"
                    }
                });
            }
            if (parallaxImageRef.current) {
                gsap.to(parallaxImageRef.current, {
                    y: -80,
                    ease: "none",
                    scrollTrigger: {
                        trigger: parallaxImageRef.current,
                        scroller: "[data-scroll-container]",
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true
                    }
                });
            }
            const sections = gsap.utils.toArray("[data-scroll-section].js-fade-section");
            sections.forEach((section) => {
                if (section === heroSectionRef.current)
                    return;
                gsap.fromTo(section, { autoAlpha: 0, y: 80 }, {
                    autoAlpha: 1,
                    y: 0,
                    duration: 1,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: section,
                        scroller: "[data-scroll-container]",
                        start: "top 85%",
                        toggleActions: "play none none reverse"
                    }
                });
            });
        }, pageRef);
        return () => {
            ctx.revert();
        };
    }, [prefersReducedMotion]);
    return (_jsxs("div", { ref: pageRef, className: "bg-bg-primary text-text-body", children: [_jsx("section", { ref: heroSectionRef, "data-scroll-section": true, className: "relative min-h-screen overflow-hidden bg-bg-surface py-20 sm:py-28", children: _jsxs(Container, { className: "flex flex-col items-center gap-12 text-center", children: [_jsx("span", { "data-scroll": true, "data-scroll-speed": "-2", className: "inline-flex rounded-full border border-border-main bg-bg-surface px-5 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-accent-purple shadow-sm", children: "BoHack 2025" }), _jsxs("div", { className: "space-y-6", children: [_jsx("h1", { ref: heroTitleRef, className: "text-4xl font-semibold text-text-head sm:text-6xl", children: "48 \u5C0F\u65F6\uFF0C\u6784\u5EFA\u672A\u6765\u7684\u5F00\u53D1\u8005\u4F53\u9A8C" }), _jsx("p", { className: "mx-auto max-w-2xl text-base text-text-body sm:text-lg", children: "BoHack 2025 \u5168\u7403\u521B\u610F\u9ED1\u5BA2\u677E \u00B7 2025 \u5E74 11 \u6708 8-10 \u65E5 \u00B7 \u4E0A\u6D77\u6D66\u4E1C" })] }), _jsx(CountdownTimer, { targetDate: "2025-11-08T09:00:00+08:00" }), _jsx("div", { className: "flex flex-col items-center gap-3 sm:flex-row", children: _jsx(Button, { size: "lg", asChild: true, children: _jsx(Link, { to: "/register", children: "\u7ACB\u5373\u62A5\u540D" }) }) })] }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u5173\u4E8E BoHack 2025", description: "BoHack \u65E8\u5728\u805A\u96C6\u4E2D\u56FD\u4E43\u81F3\u4E9A\u6D32\u6700\u5177\u521B\u9020\u529B\u7684\u5F00\u53D1\u8005\u3002\u6211\u4EEC\u5173\u6CE8 AI \u9A71\u52A8\u4F53\u9A8C\u4E0E\u53EF\u6301\u7EED\u521B\u65B0\uFF0C\u9F13\u52B1\u56E2\u961F\u7528 48 \u5C0F\u65F6\u4EA4\u4ED8\u5177\u6709\u793E\u4F1A\u5F71\u54CD\u529B\u7684\u65B9\u6848\u3002\u8FD9\u91CC\u4E0D\u4EC5\u662F\u6BD4\u8D5B\uFF0C\u66F4\u662F\u63A8\u52A8\u60F3\u6CD5\u843D\u5730\u7684\u52A0\u901F\u5668\u3002", align: "center" }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u4F60\u5C06\u83B7\u5F97\u4EC0\u4E48\uFF1F", description: "BoHack \u7684\u821E\u53F0\u4E3A\u6BCF\u652F\u961F\u4F0D\u63D0\u4F9B\u8D44\u6E90\u3001\u5BFC\u5E08\u4E0E\u66DD\u5149\uFF0C\u8BA9\u4F60\u7684\u60F3\u6CD5\u771F\u6B63\u89E6\u8FBE\u4E16\u754C\u3002", children: _jsx("div", { className: "grid gap-6 md:grid-cols-2", children: featureItems.map((feature) => (_jsx(FeatureCard, { ...feature }, feature.title))) }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section bg-bg-secondary", children: _jsxs(Container, { className: "flex flex-col gap-12 py-16 sm:py-20 lg:flex-row lg:items-center", children: [_jsxs("div", { className: "flex-1 space-y-6", children: [_jsx("h2", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u5B9E\u5730\u4F53\u9A8C \u00B7 \u6C1B\u56F4\u5148\u7779\u4E3A\u5FEB" }), _jsx("p", { className: "text-base text-text-body sm:text-lg", children: "\u9ED1\u5BA2\u677E\u6838\u5FC3\u8D5B\u533A\u5F00\u653E 24 \u5C0F\u65F6\uFF0C\u73B0\u573A\u914D\u5907\u5145\u8DB3\u7535\u6E90\u3001\u5C55\u793A\u533A\u4E0E\u5BFC\u5E08\u4F11\u606F\u5BA4\u3002ScrollTrigger \u4E0E Locomotive Scroll \u7684\u7EC4\u5408\uFF0C\u8BA9\u6211\u4EEC\u53EF\u4EE5\u5728\u7F51\u9875\u4E0A\u6A21\u62DF\u8FD9\u79CD\u5BCC\u6709\u8282\u594F\u611F\u7684\u6B65\u8C03\u4E0E\u6C89\u6D78\u5F0F\u4F53\u9A8C\u3002" })] }), _jsx("div", { className: "flex-1", children: _jsx("img", { ref: parallaxImageRef, src: "https://images.unsplash.com/photo-1523475472560-d2df97ec485c?auto=format&fit=crop&w=1400&q=80", alt: "BoHack \u9ED1\u5BA2\u677E\u73B0\u573A", className: "w-full max-w-3xl rounded-3xl shadow-2xl will-change-transform" }) })] }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u91CD\u91CF\u7EA7\u8BC4\u59D4", description: "\u8BC4\u59D4\u56E2\u6765\u81EA\u5168\u7403\u5934\u90E8\u79D1\u6280\u516C\u53F8\u4E0E\u6295\u8D44\u673A\u6784\uFF0C\u4ED6\u4EEC\u5C06\u4EE5\u4EA7\u54C1\u4F53\u9A8C\u3001\u6280\u672F\u6DF1\u5EA6\u548C\u5546\u4E1A\u6F5C\u529B\u7B49\u7EF4\u5EA6\u4E3A\u4F60\u7684\u9879\u76EE\u8BC4\u5206\u3002", children: _jsx("div", { className: "grid gap-6 md:grid-cols-2 lg:grid-cols-4", children: judges.map((judge) => (_jsx(JudgeCard, { ...judge }, judge.name))) }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section bg-bg-secondary", children: _jsx(PageSection, { title: "\u5408\u4F5C\u4F19\u4F34", description: "\u611F\u8C22\u5404\u4F4D\u8D5E\u52A9\u4F19\u4F34\u5BF9 BoHack \u7684\u6301\u7EED\u652F\u6301\uFF0C\u4ED6\u4EEC\u5C06\u4E3A\u53C2\u8D5B\u56E2\u961F\u63D0\u4F9B\u4E91\u8D44\u6E90\u3001\u652F\u4ED8\u670D\u52A1\u3001\u5F00\u53D1\u8005\u5DE5\u5177\u4E0E\u66F4\u591A\u751F\u6001\u8D44\u6E90\u3002", className: "bg-transparent", children: _jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: sponsors.map((sponsor) => (_jsx(SponsorCard, { ...sponsor }, sponsor.name))) }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u6D3B\u52A8\u6D41\u7A0B", description: "\u7B80\u6D01\u53EF\u4F9D\u8D56\u7684\u4E94\u6B65\u6D41\u7A0B\uFF0C\u8BA9\u4F60\u4ECE\u62A5\u540D\u5230\u8DEF\u6F14\u90FD\u6E05\u695A\u638C\u63E1\u5173\u952E\u8282\u70B9\u3002", children: _jsx(Timeline, { steps: timelineSteps }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section bg-bg-secondary", children: _jsx(PageSection, { title: "\u5E38\u89C1\u95EE\u9898", description: "\u63D0\u524D\u4E86\u89E3\u53C2\u8D5B\u89C4\u5219\u4E0E\u53C2\u8D5B\u4F53\u9A8C\uFF0C\u786E\u4FDD\u4F60\u4E0E\u961F\u53CB\u80FD\u591F\u4E13\u6CE8\u6253\u9020\u6700\u4F73\u4F5C\u54C1\u3002", className: "bg-transparent", contentClassName: "max-w-4xl", align: "center", children: _jsx(FaqAccordion, { items: faqItems }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u51C6\u5907\u597D\u63A5\u53D7\u6311\u6218\u4E86\u5417\uFF1F", description: "\u6293\u4F4F\u8FD9\u6B21\u4E0E\u5168\u7403\u4F18\u79C0\u5F00\u53D1\u8005\u540C\u53F0\u7ADE\u6280\u7684\u673A\u4F1A\uFF0C\u8BA9\u4F60\u7684\u521B\u610F\u5728 48 \u5C0F\u65F6\u5185\u8DC3\u8FC1\u4E3A\u73B0\u5B9E\u3002", align: "center", children: _jsxs("div", { className: "flex flex-col items-center gap-4", children: [_jsx(Button, { size: "lg", asChild: true, children: _jsx(Link, { to: "/register", children: "\u7ACB\u5373\u62A5\u540D" }) }), _jsx("p", { className: "text-sm text-text-muted", children: "\u540D\u989D\u6709\u9650\uFF0C\u62A5\u540D\u786E\u8BA4\u91C7\u7528\u6EDA\u52A8\u5BA1\u6838\u673A\u5236\u3002" })] }) }) })] }));
};
export default HomePage;

import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Handshake, Laptop2, UsersRound, MapPin, Users, Heart } from "lucide-react";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import CountdownTimer from "../components/ui/CountdownTimer";
import PageSection from "../components/sections/PageSection";
import JudgeCard from "../components/sections/JudgeCard";
import SponsorCard from "../components/sections/SponsorCard";
import FeatureCard from "../components/ui/FeatureCard";
import Timeline from "../components/ui/Timeline";
import FaqAccordion from "../components/ui/FaqAccordion";
const aboutHighlights = [
    {
        title: "天津首个本地化黑客松",
        description: "具备强烈的城市符号和媒体关注度，立足天津，渤海起航，欢迎每一个身处天津或愿意为天津而来的创造者。",
        icon: MapPin
    },
    {
        title: "覆盖高质量参与者",
        description: "覆盖天津及周边城市高校学生、年轻开发者、AI初创企业等高质量参与者，汇聚创新力量。",
        icon: Users
    },
    {
        title: "纯粹平等，公益透明",
        description: "公益性质，财务透明，采取 Build in public 的形式，将赞助费 100% 用于参赛者和体验者，让技术和创造本身成为主角。",
        icon: Heart
    }
];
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
    return (_jsxs("div", { ref: pageRef, className: "bg-bg-primary text-text-body", children: [_jsxs("section", { ref: heroSectionRef, "data-scroll-section": true, className: "relative min-h-screen overflow-hidden bg-neutral-950 py-20 sm:py-28", children: [_jsxs("div", { className: "pointer-events-none absolute inset-0", children: [_jsx("div", { className: "absolute left-[84px] top-[-2px] h-[1762px] w-[1560px] opacity-10", children: _jsx("div", { className: "absolute bottom-0 left-[-0.13%] right-[-0.13%] top-0", children: _jsx("img", { src: "/bg-effect.svg", alt: "", className: "block h-full w-full max-w-none object-cover" }) }) }), _jsx("div", { className: "absolute left-[-115px] top-[400px] h-[2219px] w-[1958px]", children: _jsx("div", { className: "absolute inset-[-14.42%_-16.34%_-2.66%_-16.34%]", children: _jsx("img", { src: "/gradient-grid.svg", alt: "", className: "block h-full w-full max-w-none object-cover" }) }) })] }), _jsxs(Container, { className: "relative z-10 flex h-full min-h-[80vh] flex-col", children: [_jsxs("div", { className: "grid flex-grow grid-cols-1 gap-8 lg:grid-cols-[1.3fr_0.9fr] lg:gap-20", children: [_jsx("div", { className: "flex flex-col justify-start pt-16 -ml-8 lg:-ml-16", children: _jsx("div", { ref: heroTitleRef, className: "space-y-4", children: _jsxs("h1", { className: "font-semibold leading-[0.92] tracking-[-0.05em] text-[rgba(250,250,250,0.9)]", children: [_jsx("span", { className: "block text-[clamp(75px,12vw,130px)]", children: "BoHack" }), _jsx("span", { className: "block text-[clamp(40px,5.5vw,58px)] whitespace-nowrap", children: "\u8BA9\u521B\u9020\u9A71\u6563\u521D\u51AC\u7684\u5BD2\u610F" })] }) }) }), _jsxs("div", { className: "flex flex-col justify-start gap-8 pt-20 pl-4 lg:pl-8", children: [_jsxs("div", { className: "space-y-3 text-base leading-relaxed text-neutral-50 lg:text-lg", children: [_jsx("p", { className: "whitespace-nowrap", children: "\u521D\u51AC\uFF0C\u5728\u5929\u6D25\uFF0C\u4E00\u7FA4\u6709\u8DA3\u7684\u4EBA\u5728\u7B49\u4F60\u4E00\u8D77\u521B\u9020\u3002" }), _jsx("p", { className: "whitespace-nowrap", children: "\u8FD9\u91CC\u4E0D\u8BBA\u51FA\u8EAB\u3001\u4E0D\u8BBE\u95E8\u69DB\u3001\u4E0D\u8C08\u76C8\u5229\uFF0C\u53EA\u6709\u5E73\u7B49\u7684\u7EAF\u7CB9\u7684\u521B\u9020\u3002" }), _jsx("p", { className: "whitespace-nowrap", children: "\u73B0\u5728\uFF0C\u6211\u4EEC\u8BDA\u631A\u5730\u9080\u8BF7\u4F60\uFF0C" }), _jsx("p", { className: "whitespace-nowrap", children: "\u52A0\u5165\u8FD9\u573A\u4EE5\u5929\u6D25\u4E3A\u8D77\u70B9\u7684\u521B\u65B0\u5B9E\u8DF5\uFF0C\u5171\u521B\u5929\u6D25\u9996\u573A\u9ED1\u5BA2\u677E\u3002" })] }), _jsx(CountdownTimer, { targetDate: "2025-11-08T09:00:00+08:00" })] })] }), _jsx("div", { className: "py-8 text-center", children: _jsx("p", { className: "text-[21px] uppercase tracking-[0.9em] text-[rgba(250,250,250,0.9)]", children: "\u7ACB\u8DB3\u5929\u6D25\uFF0C\u6E24\u6D77\u8D77\u822A" }) })] })] }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsxs(Container, { className: "py-16 sm:py-20", children: [_jsx("h2", { className: "mb-12 text-center text-3xl font-semibold text-text-head sm:text-4xl", children: "\u5173\u4E8E BoHack 2025" }), _jsxs("div", { className: "grid gap-12 lg:grid-cols-2 lg:gap-16", children: [_jsxs("div", { className: "space-y-6", children: [_jsx("p", { className: "text-base leading-relaxed text-text-body sm:text-lg", children: "BoHack\uFF0C\u53D6\u81EA\u6E24\u6D77\u4E4B\u610F\uFF0C\u662F\u5929\u6D25\u9996\u4E2A\u9762\u5411\u672C\u5730\u5B66\u751F\u4E0E\u5E02\u6C11\u7684\u516C\u76CA\u9ED1\u5BA2\u677E(Hackathon)\uFF0C\u7ACB\u8DB3\u5929\u6D25\uFF0C\u6E24\u6D77\u8D77\u822A\uFF0C\u6B22\u8FCE\u6BCF\u4E00\u4E2A\u8EAB\u5904\u5929\u6D25\u6216\u613F\u610F\u4E3A\u5929\u6D25\u800C\u6765\u7684\u521B\u9020\u8005\u3002" }), _jsx("p", { className: "text-base leading-relaxed text-text-body sm:text-lg", children: "\u6211\u4EEC\u5C06\u91C7\u53D6 Build in public \u7684\u5F62\u5F0F\uFF0C\u900F\u660E\u516C\u5F00\u5316\u6D3B\u52A8\u63A8\u8FDB\u548C\u8D22\u52A1\u6D41\u7A0B\uFF0C\u5C06\u8D5E\u52A9\u8D39 100% \u7528\u4E8E\u53C2\u8D5B\u8005\u548C\u4F53\u9A8C\u8005\uFF0C\u8BA9\u6280\u672F\u548C\u521B\u9020\u672C\u8EAB\u6210\u4E3A\u4E3B\u89D2\u3002" })] }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex gap-4", children: [_jsx("div", { className: "flex-shrink-0", children: _jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10", children: _jsx(MapPin, { className: "h-5 w-5 text-accent-blue" }) }) }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 font-semibold text-text-head", children: "\u5929\u6D25\u9996\u4E2A\u672C\u5730\u5316\u9ED1\u5BA2\u677E" }), _jsx("p", { className: "text-sm text-text-body", children: "\u5177\u5907\u5F3A\u70C8\u7684\u57CE\u5E02\u7B26\u53F7\u548C\u5A92\u4F53\u5173\u6CE8\u5EA6" })] })] }), _jsxs("div", { className: "flex gap-4", children: [_jsx("div", { className: "flex-shrink-0", children: _jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10", children: _jsx(Users, { className: "h-5 w-5 text-accent-blue" }) }) }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 font-semibold text-text-head", children: "\u8986\u76D6\u9AD8\u8D28\u91CF\u53C2\u4E0E\u8005" }), _jsx("p", { className: "text-sm text-text-body", children: "\u8986\u76D6\u5929\u6D25\u53CA\u5468\u8FB9\u57CE\u5E02\u9AD8\u6821\u5B66\u751F\u3001\u5E74\u8F7B\u5F00\u53D1\u8005\u3001AI\u521D\u521B\u4F01\u4E1A\u7B49\u9AD8\u8D28\u91CF\u53C2\u4E0E\u8005" })] })] }), _jsxs("div", { className: "flex gap-4", children: [_jsx("div", { className: "flex-shrink-0", children: _jsx("div", { className: "flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10", children: _jsx(Heart, { className: "h-5 w-5 text-accent-blue" }) }) }), _jsxs("div", { children: [_jsx("h3", { className: "mb-2 font-semibold text-text-head", children: "\u7EAF\u7CB9\u5E73\u7B49\uFF0C\u516C\u76CA\u900F\u660E" }), _jsx("p", { className: "text-sm text-text-body", children: "\u516C\u76CA\u6027\u8D28\uFF0C\u8D22\u52A1\u900F\u660E\uFF0C\u786E\u4FDD\u6D3B\u52A8\u4F53\u9A8C\u54C1\u8D28" })] })] })] })] })] }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u4F60\u5C06\u83B7\u5F97\u4EC0\u4E48\uFF1F", description: "BoHack \u7684\u821E\u53F0\u4E3A\u6BCF\u652F\u961F\u4F0D\u63D0\u4F9B\u8D44\u6E90\u3001\u5BFC\u5E08\u4E0E\u66DD\u5149\uFF0C\u8BA9\u4F60\u7684\u60F3\u6CD5\u771F\u6B63\u89E6\u8FBE\u4E16\u754C\u3002", children: _jsx("div", { className: "grid gap-6 md:grid-cols-2", children: featureItems.map((feature) => (_jsx(FeatureCard, { ...feature }, feature.title))) }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section bg-bg-secondary", children: _jsxs(Container, { className: "flex flex-col gap-12 py-16 sm:py-20 lg:flex-row lg:items-center", children: [_jsxs("div", { className: "flex-1 space-y-6", children: [_jsx("h2", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u5B9E\u5730\u4F53\u9A8C \u00B7 \u6C1B\u56F4\u5148\u7779\u4E3A\u5FEB" }), _jsx("p", { className: "text-base text-text-body sm:text-lg", children: "\u9ED1\u5BA2\u677E\u6838\u5FC3\u8D5B\u533A\u5F00\u653E 24 \u5C0F\u65F6\uFF0C\u73B0\u573A\u914D\u5907\u5145\u8DB3\u7535\u6E90\u3001\u5C55\u793A\u533A\u4E0E\u5BFC\u5E08\u4F11\u606F\u5BA4\u3002ScrollTrigger \u4E0E Locomotive Scroll \u7684\u7EC4\u5408\uFF0C\u8BA9\u6211\u4EEC\u53EF\u4EE5\u5728\u7F51\u9875\u4E0A\u6A21\u62DF\u8FD9\u79CD\u5BCC\u6709\u8282\u594F\u611F\u7684\u6B65\u8C03\u4E0E\u6C89\u6D78\u5F0F\u4F53\u9A8C\u3002" })] }), _jsx("div", { className: "flex-1", children: _jsx("img", { ref: parallaxImageRef, src: "https://images.unsplash.com/photo-1523475472560-d2df97ec485c?auto=format&fit=crop&w=1400&q=80", alt: "BoHack \u9ED1\u5BA2\u677E\u73B0\u573A", className: "w-full max-w-3xl rounded-3xl shadow-2xl will-change-transform" }) })] }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u91CD\u91CF\u7EA7\u8BC4\u59D4", description: "\u8BC4\u59D4\u56E2\u6765\u81EA\u5168\u7403\u5934\u90E8\u79D1\u6280\u516C\u53F8\u4E0E\u6295\u8D44\u673A\u6784\uFF0C\u4ED6\u4EEC\u5C06\u4EE5\u4EA7\u54C1\u4F53\u9A8C\u3001\u6280\u672F\u6DF1\u5EA6\u548C\u5546\u4E1A\u6F5C\u529B\u7B49\u7EF4\u5EA6\u4E3A\u4F60\u7684\u9879\u76EE\u8BC4\u5206\u3002", children: _jsx("div", { className: "grid gap-6 md:grid-cols-2 lg:grid-cols-4", children: judges.map((judge) => (_jsx(JudgeCard, { ...judge }, judge.name))) }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section bg-bg-secondary", children: _jsx(PageSection, { title: "\u5408\u4F5C\u4F19\u4F34", description: "\u611F\u8C22\u5404\u4F4D\u8D5E\u52A9\u4F19\u4F34\u5BF9 BoHack \u7684\u6301\u7EED\u652F\u6301\uFF0C\u4ED6\u4EEC\u5C06\u4E3A\u53C2\u8D5B\u56E2\u961F\u63D0\u4F9B\u4E91\u8D44\u6E90\u3001\u652F\u4ED8\u670D\u52A1\u3001\u5F00\u53D1\u8005\u5DE5\u5177\u4E0E\u66F4\u591A\u751F\u6001\u8D44\u6E90\u3002", className: "bg-transparent", children: _jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: sponsors.map((sponsor) => (_jsx(SponsorCard, { ...sponsor }, sponsor.name))) }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u6D3B\u52A8\u6D41\u7A0B", description: "\u7B80\u6D01\u53EF\u4F9D\u8D56\u7684\u4E94\u6B65\u6D41\u7A0B\uFF0C\u8BA9\u4F60\u4ECE\u62A5\u540D\u5230\u8DEF\u6F14\u90FD\u6E05\u695A\u638C\u63E1\u5173\u952E\u8282\u70B9\u3002", children: _jsx(Timeline, { steps: timelineSteps }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section bg-bg-secondary", children: _jsx(PageSection, { title: "\u5E38\u89C1\u95EE\u9898", description: "\u63D0\u524D\u4E86\u89E3\u53C2\u8D5B\u89C4\u5219\u4E0E\u53C2\u8D5B\u4F53\u9A8C\uFF0C\u786E\u4FDD\u4F60\u4E0E\u961F\u53CB\u80FD\u591F\u4E13\u6CE8\u6253\u9020\u6700\u4F73\u4F5C\u54C1\u3002", className: "bg-transparent", contentClassName: "max-w-4xl", align: "center", children: _jsx(FaqAccordion, { items: faqItems }) }) }), _jsx("section", { "data-scroll-section": true, className: "js-fade-section", children: _jsx(PageSection, { title: "\u51C6\u5907\u597D\u63A5\u53D7\u6311\u6218\u4E86\u5417\uFF1F", description: "\u6293\u4F4F\u8FD9\u6B21\u4E0E\u5168\u7403\u4F18\u79C0\u5F00\u53D1\u8005\u540C\u53F0\u7ADE\u6280\u7684\u673A\u4F1A\uFF0C\u8BA9\u4F60\u7684\u521B\u610F\u5728 48 \u5C0F\u65F6\u5185\u8DC3\u8FC1\u4E3A\u73B0\u5B9E\u3002", align: "center", children: _jsxs("div", { className: "flex flex-col items-center gap-4", children: [_jsx(Button, { size: "lg", asChild: true, children: _jsx(Link, { to: "/register", children: "\u7ACB\u5373\u62A5\u540D" }) }), _jsx("p", { className: "text-sm text-text-muted", children: "\u540D\u989D\u6709\u9650\uFF0C\u62A5\u540D\u786E\u8BA4\u91C7\u7528\u6EDA\u52A8\u5BA1\u6838\u673A\u5236\u3002" })] }) }) })] }));
};
export default HomePage;

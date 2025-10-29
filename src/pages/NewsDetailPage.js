import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams, Navigate } from "react-router-dom";
import Container from "../components/ui/Container";
const detailContent = {
    kickoff: {
        title: "黑客松 Kickoff 全面指南",
        publishDate: "2025-09-25",
        content: [
            "活动当天请提前 30 分钟抵达现场完成签到，签到需要出示报名确认邮件及身份证件。签到处将发放参赛手环、餐饮券以及导师预约指引。",
            "开幕式将介绍活动规则、评分标准与安全事项，建议所有参赛者务必参加。我们还安排了往届冠军团队分享项目经验，帮助你快速找到攻坚方向。",
            "主会场配备高速网络、电源插座、白板、打印设备以及休息区。夜间我们开放静音休息空间，也欢迎自备舒适的披肩或耳机。"
        ]
    },
    "mentor-office-hours": {
        title: "导师 Office Hour 预约通道开启",
        publishDate: "2025-09-28",
        content: [
            "导师预约将通过 Dashboard 中的 “导师预约” 模块完成，每个团队可提交 3 次预约申请。建议准备好问题清单与项目当前进展，以便导师快速进入状态。",
            "我们邀请的导师来自产品策略、AI 工程、商业模型、技术架构等多个领域，可根据项目需求选择合适的导师类型。",
            "如需取消预约，请在开始前至少 2 小时在系统中处理，释放名额给其他参赛者。"
        ]
    },
    "demo-day": {
        title: "决赛路演评分标准公布",
        publishDate: "2025-10-02",
        content: [
            "创新性（30%）：评估项目在技术、产品形态或商业模式上的独特洞见与突破性。",
            "可行性（25%）：关注实施路径、技术方案完备度以及资源可达成性。",
            "体验设计（15%）：界面与交互品质、可用性、整体体验是否流畅。",
            "潜在影响力（15%）：对目标用户、行业或社会带来的正向价值。",
            "陈述表现（15%）：Demo 表现、团队协作与 Q&A 回答质量。"
        ]
    }
};
const NewsDetailPage = () => {
    const { newsId } = useParams();
    if (!newsId || !detailContent[newsId]) {
        return _jsx(Navigate, { to: "/news", replace: true });
    }
    const article = detailContent[newsId];
    return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-secondary py-16 sm:py-20 lg:py-24", children: _jsxs(Container, { size: "narrow", children: [_jsx(Link, { to: "/news", className: "text-sm font-medium text-accent-purple hover:text-purple-dark", children: "\u2190 \u8FD4\u56DE\u65B0\u95FB\u5217\u8868" }), _jsxs("article", { className: "mt-6 space-y-6 rounded-md border border-border-main bg-bg-surface p-10 leading-relaxed shadow-subtle", children: [_jsxs("header", { className: "space-y-2", children: [_jsx("p", { className: "text-xs uppercase tracking-[0.2em] text-text-muted", children: article.publishDate }), _jsx("h1", { className: "text-3xl font-semibold text-text-head", children: article.title })] }), _jsx("div", { className: "space-y-4 text-base text-text-body", children: article.content.map((paragraph, index) => (_jsx("p", { children: paragraph }, index))) })] })] }) }));
};
export default NewsDetailPage;

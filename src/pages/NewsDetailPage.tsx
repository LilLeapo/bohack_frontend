import { Link, useParams, Navigate } from "react-router-dom";
import Container from "../components/ui/Container";

const detailContent: Record<
  string,
  { title: string; publishDate: string; content: string[] }
> = {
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
      "导师预约将通过 Dashboard 中的「导师预约」模块完成，每个团队可提交 3 次预约申请。建议准备好问题清单与项目当前进展，以便导师快速进入状态。",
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
  const { newsId } = useParams<{ newsId: string }>();
  if (!newsId || !detailContent[newsId]) {
    return <Navigate to="/news" replace />;
  }

  const article = detailContent[newsId];

  return (
    <section data-scroll-section className="noise-texture min-h-screen pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
      <Container size="narrow">
        {/* Back Link */}
        <Link
          to="/news"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors mb-6"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
          </svg>
          返回新闻列表
        </Link>

        {/* Article */}
        <article className="glass-premium rounded-2xl p-8 border border-white/10">
          <header className="space-y-3 mb-8 pb-8 border-b border-white/10">
            <p className="text-xs font-mono uppercase tracking-widest text-neutral-500">
              {article.publishDate}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {article.title}
            </h1>
          </header>
          <div className="space-y-4 text-base text-neutral-300 leading-relaxed">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </article>
      </Container>
    </section>
  );
};

export default NewsDetailPage;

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
    summary:
      "今年我们聚焦 AI、可持续发展与社会创新三个赛道，邀请优秀团队在 48 小时内完成原型设计和路演展示。",
    publishDate: "2025-09-12"
  },
  {
    title: "评委阵容公布：来自 Stripe、Vercel、OpenAI 的技术领袖",
    summary:
      "评委团队涵盖架构师、投资人和设计专家，将从创新性、可行性与影响力三个维度进行评审。",
    publishDate: "2025-09-18"
  },
  {
    title: "首次开放创意导师席位，助力参赛者完善项目",
    summary:
      "活动期间将安排导师 Office Hour，提供产品策略、商业模型、技术实现等多维度指导。",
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

  return (
    <div className="space-y-20">
      <motion.section
        className="bg-bg-primary py-20 sm:py-28"
        initial={heroShouldAnimate ? { opacity: 0, y: 40 } : false}
        animate={heroShouldAnimate ? { opacity: 1, y: 0 } : undefined}
        transition={
          heroShouldAnimate
            ? { duration: 0.75, ease: "easeOut", delay: 0.1 }
            : undefined
        }
      >
        <Container className="flex flex-col items-center gap-10 text-center">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.2em] text-accent-purple">
              BoHack 2025
            </p>
            <h1 className="text-4xl font-semibold text-text-head sm:text-6xl">
              48 小时，构建未来的开发者体验
            </h1>
            <p className="mx-auto max-w-2xl text-base text-text-body sm:text-lg">
              连接最具创造力的工程师、设计师与产品人。我们提供场地、资源与导师，
              期待你在这里探索 AI、Web3、可持续科技的无限可能。
            </p>
          </div>
          <CountdownTimer targetDate="2025-11-08T09:00:00+08:00" />
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link to="/register">立即报名</Link>
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <Link to="/schedule">查看日程</Link>
            </Button>
          </div>
        </Container>
      </motion.section>

      <PageSection
        eyebrow="最新动态"
        title="重要通知 & 新闻"
        description="实时掌握报名动态、活动指南与官方公告。"
        className="bg-bg-secondary"
        animateOnScroll
        revealDelay={0.05}
      >
        <div className="grid gap-6 md:grid-cols-3">
          {mockNews.map((news) => (
            <NewsCard key={news.title} {...news} />
          ))}
        </div>
      </PageSection>

      <PageSection
        eyebrow="评委团队"
        title="来自全球顶尖公司的评委阵容"
        description="我们邀请技术、产品与投资领域的重量级嘉宾，为你的项目提供专业指导与评价。"
        animateOnScroll
        revealDelay={0.1}
      >
        <div className="grid gap-6 md:grid-cols-3">
          {mockJudges.map((judge) => (
            <JudgeCard key={judge.name} {...judge} />
          ))}
        </div>
      </PageSection>

      <PageSection
        eyebrow="赞助伙伴"
        title="与前沿科技品牌共创"
        description="感谢每一位合作伙伴提供的资源支持，助力黑客松体验全面升级。"
        className="bg-bg-secondary"
        animateOnScroll
        revealDelay={0.15}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mockSponsors.map((sponsor) => (
            <SponsorCard key={sponsor.name} {...sponsor} />
          ))}
        </div>
      </PageSection>
    </div>
  );
};

export default HomePage;

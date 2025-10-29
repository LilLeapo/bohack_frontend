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
  return (
    <div data-scroll-section className="bg-bg-primary py-16 sm:py-20 lg:py-24">
      <Container>
        <header className="mb-12 space-y-4">
          <h1 className="text-3xl font-semibold text-text-head sm:text-4xl">
            评委介绍
          </h1>
          <p className="max-w-3xl text-base text-text-body">
            我们邀请来自产品、工程、投资与设计等领域的专家担任评委，为参赛团队带来多元视角。评审将结合项目创新性、技术实现、用户体验和潜在影响进行综合打分。
          </p>
        </header>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {judges.map((judge) => (
            <JudgeCard key={judge.name} {...judge} />
          ))}
        </div>
      </Container>
      <PageSection
        align="center"
        className="bg-bg-secondary"
        title="成为导师或评委"
        description="如果你希望加入评审团或以导师身份参与活动，请联系我们的合作团队。"
      >
        <div className="mx-auto inline-flex items-center gap-3 rounded-md border border-border-main bg-bg-surface px-6 py-4 text-sm text-text-body">
          <span>发送邮件至：</span>
          <a
            href="mailto:partner@bohack.io"
            className="font-medium text-accent-purple"
          >
            partner@bohack.io
          </a>
        </div>
      </PageSection>
    </div>
  );
};

export default JudgesPage;

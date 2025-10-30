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
  return (
    <div data-scroll-section className="bg-bg-secondary pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
      <Container>
        <header className="mb-12 space-y-4">
          <h1 className="text-3xl font-semibold text-text-head sm:text-4xl">
            赞助伙伴
          </h1>
          <p className="max-w-3xl text-base text-text-body">
            感谢每一位合作伙伴的支持。从云资源、支付平台、协作工具到专业辅导，他们为参赛者提供圆梦舞台。
          </p>
        </header>
        <div className="space-y-10">
          {sponsorTiers.map((tier) => (
            <section key={tier.tier} className="space-y-4">
              <h2 className="text-lg font-semibold text-text-head">
                {tier.tier}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tier.sponsors.map((name) => (
                  <SponsorCard key={name} name={name} tier={tier.tier} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
      <div className="mt-16">
        <PageSection
          className="bg-bg-secondary"
          align="center"
          title="成为赞助商"
          description="我们提供品牌曝光、人才招募、技术专场等多种合作权益。欢迎与我们讨论定制方案。"
        >
        <div className="mx-auto max-w-xl rounded-md border border-border-main bg-bg-surface p-6 text-left text-sm text-text-body shadow-subtle">
          <p>赞助权益包含：</p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>品牌曝光：官网、会场物料、媒体稿件多触点露出。</li>
            <li>人才连接：优先获取优秀团队与个人的简历匹配。</li>
            <li>主题共创：以企业命题或技术栈为核心的专属挑战。</li>
            <li>技术支持：现场展台、Workshop、技术顾问席位等。</li>
          </ul>
          <p className="mt-4">
            联系邮箱：{" "}
            <a href="mailto:sponsor@bohack.io" className="text-accent-purple">
              sponsor@bohack.io
            </a>
          </p>
        </div>
        </PageSection>
      </div>
    </div>
  );
};

export default SponsorsPage;

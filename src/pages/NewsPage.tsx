import { Link } from "react-router-dom";
import PageSection from "../components/sections/PageSection";
import Container from "../components/ui/Container";

const newsList = [
  {
    id: "kickoff",
    title: "黑客松 Kickoff 全面指南",
    summary:
      "了解开幕式流程、签到须知以及组委会为你准备的资源清单，帮助团队快速进入状态。",
    publishDate: "2025-09-25"
  },
  {
    id: "mentor-office-hours",
    title: "导师 Office Hour 预约通道开启",
    summary:
      "BoHack 与多位技术与产品导师合作，开放一对一指导时间，预约方式及规则详见本文。",
    publishDate: "2025-09-28"
  },
  {
    id: "demo-day",
    title: "决赛路演评分标准公布",
    summary:
      "包含创新性、可行性、体验设计、潜在影响力与陈述表现五项维度，详列评分说明与建议。",
    publishDate: "2025-10-02"
  }
];

const NewsPage = () => {
  return (
    <div data-scroll-section className="bg-bg-secondary py-16 sm:py-20 lg:py-24">
      <Container>
        <header className="mb-12 space-y-4">
          <h1 className="text-3xl font-semibold text-text-head sm:text-4xl">
            新闻与公告
          </h1>
          <p className="max-w-2xl text-base text-text-body">
            获取 BoHack 最新动态、流程更新与重要通知。所有正式公告也会同步发送到注册邮箱。
          </p>
        </header>
        <div className="grid gap-6 md:grid-cols-2">
          {newsList.map((news) => (
            <Link
              key={news.id}
              to={`/news/${news.id}`}
              className="group rounded-md border border-border-main bg-bg-surface p-6 transition-transform duration-150 hover:-translate-y-1"
            >
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-text-muted">
                {news.publishDate}
              </p>
              <h2 className="mt-3 text-xl font-semibold text-text-head group-hover:text-accent-purple">
                {news.title}
              </h2>
              <p className="mt-3 text-sm text-text-body">{news.summary}</p>
              <span className="mt-4 inline-block text-sm font-medium text-accent-purple">
                阅读详情 →
              </span>
            </Link>
          ))}
        </div>
      </Container>
      <PageSection
        title="订阅新闻通讯"
        description="填写邮箱即可第一时间获取活动进展。我们只在有重要更新时发送，拒绝骚扰。"
        align="center"
        className="bg-bg-primary"
      >
        <form className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
          <input
            type="email"
            placeholder="your@email.com"
            className="h-12 flex-1 rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body placeholder:text-text-muted focus:border-accent-purple focus:outline-none focus:ring-0"
          />
          <button
            type="submit"
            className="h-12 rounded-md bg-accent-purple px-6 text-sm font-medium text-white hover:bg-purple-dark"
          >
            订阅
          </button>
        </form>
      </PageSection>
    </div>
  );
};

export default NewsPage;

import { Link } from "react-router-dom";
import Container from "../components/ui/Container";

const newsList = [
  {
    id: "kickoff",
    title: "BoHack报名开启",
    summary:
      "天津首场黑客松, 让创造驱散初冬的寒意。",
    publishDate: "2025-10-14",
    externalUrl: "https://mp.weixin.qq.com/s/kA51VeMkMDGeaOn3_E868w"  
  },
  /*{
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
  }*/
];

const NewsPage = () => {
  return (
    <div data-scroll-section className="min-h-screen bg-bg-secondary pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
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
            <a
              key={news.id}
              href={news.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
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
            </a>
          ))}
        </div>
      </Container>
    </div>
  );
};

export default NewsPage;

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
];

const NewsPage = () => {
  return (
    <section data-scroll-section className="noise-texture min-h-screen pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
      <Container>
        {/* Header */}
        <div className="intro-grid mb-16">
          <div className="space-y-4">
            <span className="section-label block">News</span>
            <h1 className="gradient-title text-3xl font-extrabold sm:text-4xl">
              新闻与公告
            </h1>
          </div>
          <div>
            <p className="text-lead">
              获取 BoHack 最新动态、流程更新与重要通知。所有正式公告也会同步发送到注册邮箱。
            </p>
          </div>
        </div>

        {/* News Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {newsList.map((news) => (
            <a
              key={news.id}
              href={news.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="vision-card group"
            >
              <p className="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-3">
                {news.publishDate}
              </p>
              <h2 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors mb-3">
                {news.title}
              </h2>
              <p className="text-sm text-neutral-400 leading-relaxed mb-4">{news.summary}</p>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 group-hover:gap-3 transition-all">
                阅读详情
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </a>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default NewsPage;

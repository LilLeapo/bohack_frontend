import PageSection from "../components/sections/PageSection";
import Container from "../components/ui/Container";

const scheduleItems = [
  {
    time: "09:00",
    title: "签到 & 欢迎早餐",
    location: "主会场 A",
    description:
      "完成签到、领取参赛包，与组委会、赞助商代表交流，了解赛事规则。"
  },
  {
    time: "10:00",
    title: "开幕式 & 评委介绍",
    location: "主舞台",
    description: "组委会介绍活动安排，评委分享关注赛道及评审标准。"
  },
  {
    time: "11:00",
    title: "黑客松正式开始",
    location: "协作空间",
    description:
      "参赛队伍开始项目构建，可预约导师 Office Hour，申请云资源与 API Key。"
  },
  {
    time: "18:00",
    title: "中期同步 & 项目检查点",
    location: "评审室",
    description:
      "提交项目进展速报，评委与导师提供定向反馈，确保项目保持在正确轨道。"
  },
  {
    time: "次日 09:00",
    title: "提交截止 & 技术验收",
    location: "控制台",
    description:
      "完成 Demo、材料与代码提交，技术团队将统一进行部署与验收测试。"
  },
  {
    time: "次日 14:00",
    title: "决赛路演 & 颁奖",
    location: "主舞台",
    description:
      "入围队伍进行 6 分钟展示 + 4 分钟 Q&A，全场票选与评委评分综合决出获奖名单。"
  }
];

const SchedulePage = () => {
  return (
    <div data-scroll-section className="bg-bg-secondary pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
      <Container
        size="narrow"
        className="rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle"
      >
        <header className="mb-10 space-y-4 text-center">
          <h1 className="text-3xl font-semibold text-text-head sm:text-4xl">
            活动日程
          </h1>
          <p className="text-base text-text-body">
            两天一夜的沉浸式黑客松体验，紧凑而富有激励。请关注每个关键里程碑，合理规划团队节奏。
          </p>
        </header>
        <div className="relative border-l border-border-main">
          {scheduleItems.map((item, index) => (
            <div key={item.time} className="relative pl-8 pb-10 last:pb-0">
              <span className="absolute -left-[9px] top-2 flex h-4 w-4 items-center justify-center rounded-full border border-accent-purple bg-accent-purple/20"></span>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-text-muted">
                {item.time}
              </p>
              <h2 className="mt-2 text-xl font-semibold text-text-head">
                {item.title}
              </h2>
              <p className="text-sm text-accent-purple">{item.location}</p>
              <p className="mt-3 text-sm leading-relaxed text-text-body">
                {item.description}
              </p>
              {index !== scheduleItems.length - 1 && (
                <div className="absolute -left-0.5 top-8 h-full w-px bg-border-main" />
              )}
            </div>
          ))}
        </div>
      </Container>
      <PageSection
        title="更多活动 Tips"
        description="提前熟悉现场资源、提交规范与导师预约方式，会让你在黑客松期间轻松很多。"
        align="center"
      >
        <div className="mx-auto max-w-3xl rounded-md border border-border-main bg-bg-surface p-8 text-left shadow-subtle">
          <ul className="list-disc space-y-3 pl-6 text-sm text-text-body">
            <li>参赛者需携带有效证件签到，现场提供 24 小时咖啡、茶点与休息区。</li>
            <li>
              技术验收要求提交：Demo
              地址、代码仓库、项目介绍文档（PDF），建议使用模板。
            </li>
            <li>
              导师 Office Hour 需提前在控制台预约，每个团队最多预约 3
              次，每次 20 分钟。
            </li>
            <li>若需租借硬件设备请提前联系工作人员，现场提供常用开发板。</li>
          </ul>
        </div>
      </PageSection>
    </div>
  );
};

export default SchedulePage;

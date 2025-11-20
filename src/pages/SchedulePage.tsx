import PageSection from "../components/sections/PageSection";
import Container from "../components/ui/Container";

const scheduleItems = [
  {
    time: "2025.12.26 10:00-13:00",
    title: "签到、自由组队",
    description: "选手签到组队，参观设备展厅"
  },
  {
    time: "2025.12.26 13:00-14:00",
    title: "开幕式及赛题发布",
    description: "Bohack2025主题赛道发布"
  },
  {
    time: "2025.12.26 14:00起",
    title: "42H黑客松正式启动",
    description: "选手移步Coding区域，开启专注创造"
  },
  {
    time: "2025.12.27 24H·全天",
    title: "持续编程",
    description: ""
  },
  {
    time: "2025.12.27 10:00-17:00",
    title: "企业Workshop分享",
    description: "嘉宾带来前沿技术及创新创业相关的Workshop"
  },
  {
    time: "2025.12.27 不定时",
    title: "彩蛋放送",
    description: ""
  },
  {
    time: "2025.12.28 7:00",
    title: "项目提交通道关闭",
    description: "42H创造时间结束，提交项目产品"
  },
  {
    time: "2025.12.28 10:00-12:00",
    title: "项目Demo展示",
    description: "与企业展厅同步，向游客、评审展现项目成果"
  },
  {
    time: "2025.12.28 13:00-15:00",
    title: "项目答辩展示",
    description: "全员到场，每个项目都可以获得评审嘉宾的直接建议"
  },
  {
    time: "2025.12.28 15:30-18:00",
    title: "闭幕式&After party",
    description: "赛程总结及颁奖，赛后放松交流"
  },
  {
    time: "2025.12.28 20:00",
    title: "闭馆",
    description: "场地正式关闭"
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
            三天两夜42H沉浸式黑客松，纯粹的技术与创造，等待你来体验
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
      {/* 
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
       */}
    </div>
  );
};

export default SchedulePage;

import PageSection from "../components/sections/PageSection";
import Container from "../components/ui/Container";

const scheduleItems = [
  {
    time: "2025.12.26 9:00~13:00",
    title: "签到&社交组队",
    location: "主会场 A",
    description: "完成签到, 自由社交组队&参观企业展会"
  },
  {
    time: "2025.12.26 13:00~14:00",
    title: "开幕式&主题发布",
    location: "主舞台",
    description: "在主舞台参加BoHack的开幕式, 公布我们的主题"
  },
  {
    time: "2025.12.26 ~ 2025.12.28",
    title: "黑客松Dev Days",
    location: "协作空间",
    description: "全身心投入到你的项目中, 利用BoHack提供的资源和导师支持, 将你的想法落地"
  },
  {
    time: "2025.12.26 ~ 2025.12.28",
    title: "技术WorkShops",
    location: "协作空间",
    description: "在正式的Dev Days期间, 我们会安排多场技术WorkShops, 帮助你提升技能, 你可以自由选择自己感兴趣的参与"
  },
  {
    time: "2025.12.28 07:00",
    title: "项目提交通道关闭",
    location: "评审室",
    description: "你需要在12.28日7:00前进行最后的检查并提交一个可以运行的Demo"
  },
  {
    time: "2025.12.28 08:00 前",
    title: "选手个人物品撤场",
    //location: "主会场",
    description: "参赛者在 8:00 前完成个人物品整理与撤离，为后续布场留出空间。"
  },
  {
    time: "2025.12.28 08:00~10:00",
    title: "志愿者布置 Demo 场",
    //location: "Demo 区",
    description: "志愿者团队布置展位与动线，选手可配合完成基础布场需求。"
  },
  {
    time: "2025.12.28 10:00",
    title: "游客进场",
    //location: "主会场",
    description: "对外开放，凭二维码入场，欢迎亲友及企业嘉宾参观。"
  },
  {
    time: "2025.12.28 10:00~12:00",
    title: "项目 Demo 展示",
    location: "主会场",
    description: "主展区 Demo 展示，12:30 前需完成 Pre 布展。"
  },
  {
    time: "2025.12.28 10:00~18:00",
    title: "企业展会",
    //location: "企业展区",
    description: "合作企业同步开展展会互动，持续开放至 18:00。"
  },
  {
    time: "2025.12.28 13:00~15:00",
    title: "全员到场 · 公开答辩（Pre）",
    location: "Workshop",
    description: "所有团队公开答辩，评委现场打分，请提前准备演示材料。"
  },
  {
    time: "2025.12.28 15:30~18:00",
    title: "结果公布 & 闭幕式 & 音乐会",
    //location: "主舞台",
    description: "公布最终结果、颁奖合影，并与大家一起享受 After-Party。"
  },
  {
    time: "2025.12.28 20:00",
    title: "全场馆关闭",
    location: "主会场 & 黑客大厅",
    description: "场地正式关闭，请大家确认随身物品后离场。"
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
            一天两夜的沉浸式黑客松体验，紧凑而富有激励。请关注每个关键里程碑，合理规划团队节奏。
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

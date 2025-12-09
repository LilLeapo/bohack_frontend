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
    title: "闭幕式 & After Party",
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
    <section data-scroll-section className="noise-texture min-h-screen pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
      <Container>
        {/* Header */}
        <div className="text-center mb-16">
          <span className="section-label inline-block mb-4">Schedule</span>
          <h1 className="gradient-title text-3xl font-extrabold sm:text-4xl mb-4">
            活动日程
          </h1>
          <p className="text-lead max-w-2xl mx-auto">
            三天两夜42H沉浸式黑客松，纯粹的技术与创造，等待你来体验
          </p>
        </div>

        {/* Centered Timeline */}
        <div className="max-w-2xl mx-auto">
          <div className="glass-premium rounded-2xl p-8 border border-white/10">
            <div className="relative">
              {/* Vertical Line - Centered */}
              <div className="absolute left-1/2 -translate-x-1/2 top-2 bottom-2 w-px bg-gradient-to-b from-blue-500/50 via-purple-500/30 to-transparent"></div>

              {scheduleItems.map((item, index) => (
                <div
                  key={item.time}
                  className={`relative flex items-start gap-6 pb-8 last:pb-0 ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                    }`}
                >
                  {/* Content - Left or Right */}
                  <div className={`flex-1 ${index % 2 === 0 ? 'text-right pr-8' : 'text-left pl-8'}`}>
                    <p className="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-1">
                      {item.time}
                    </p>
                    <h2 className="text-lg font-semibold text-white mb-1">
                      {item.title}
                    </h2>
                    {item.description && (
                      <p className="text-sm text-neutral-400 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Timeline Dot - Center */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-1 flex items-center justify-center z-10">
                    <span className="h-4 w-4 rounded-full bg-neutral-900 border-2 border-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></span>
                  </div>

                  {/* Empty space for the other side */}
                  <div className="flex-1"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default SchedulePage;

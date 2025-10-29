import Button from "../../components/ui/Button";

const DashboardOverviewPage = () => {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
          控制台
        </p>
        <h1 className="text-3xl font-semibold text-text-head">欢迎回来！</h1>
        <p className="max-w-2xl text-sm text-text-body">
          你可以在这里跟进报名状态、提交项目材料并查看组委会发布的通知。
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "报名状态", value: "待审核", accent: "text-accent-purple" },
          { label: "项目提交", value: "未开始", accent: "text-text-muted" },
          { label: "团队成员", value: "2 / 4", accent: "text-text-head" }
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-md border border-border-main bg-bg-surface p-6 shadow-subtle"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-text-muted">
              {item.label}
            </p>
            <p className={`mt-4 text-2xl font-semibold ${item.accent}`}>
              {item.value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-md border border-border-main bg-bg-surface p-6 shadow-subtle">
            <h2 className="text-lg font-semibold text-text-head">最新通知</h2>
            <ul className="mt-4 space-y-4 text-sm text-text-body">
              <li>
                <span className="text-xs uppercase tracking-[0.2em] text-text-muted">
                  2025-10-01
                </span>
                <p className="mt-1 font-medium text-text-head">
                  请于 10 月 15 日前完成团队信息确认
                </p>
              </li>
              <li>
                <span className="text-xs uppercase tracking-[0.2em] text-text-muted">
                  2025-09-28
                </span>
                <p className="mt-1 font-medium text-text-head">
                  导师预约系统上线，欢迎提前预约
                </p>
              </li>
            </ul>
            <Button variant="secondary" className="mt-4 text-sm">
              查看全部通知 →
            </Button>
          </div>
        </div>

        <div className="rounded-md border border-border-main bg-bg-surface p-6 shadow-subtle">
          <h2 className="text-lg font-semibold text-text-head">下一步行动</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-text-body">
            <li>完善个人资料，补充技能标签</li>
            <li>与队友确认赛道和项目方向</li>
            <li>预约导师 Office Hour 获取反馈</li>
          </ol>
          <Button className="mt-6 w-full text-sm">完善资料</Button>
        </div>
      </section>
    </div>
  );
};

export default DashboardOverviewPage;

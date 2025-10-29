const notifications = [
  {
    id: 1,
    title: "预约导师成功",
    content: "你已预约 10 月 12 日 15:00 的导师辅导，请提前准备 Demo。",
    date: "2025-10-05",
    read: false
  },
  {
    id: 2,
    title: "资料更新提醒",
    content: "请完善团队成员信息，确保队友均已绑定账户。",
    date: "2025-09-30",
    read: true
  },
  {
    id: 3,
    title: "报名审核资料提交成功",
    content: "你的报名信息已进入审核流程，我们将在 3 个工作日内回复。",
    date: "2025-09-26",
    read: true
  }
];

const DashboardNotificationsPage = () => {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold text-text-head">通知中心</h1>
        <p className="text-sm text-text-body">
          查看来自组委会的提醒与公告，重要信息也会发送至你的邮箱。
        </p>
      </header>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`rounded-md border border-border-main bg-bg-surface p-5 shadow-subtle ${
              notification.read ? "opacity-80" : ""
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-base font-semibold text-text-head">
                {notification.title}
              </p>
              <span className="text-xs uppercase tracking-[0.2em] text-text-muted">
                {notification.date}
              </span>
            </div>
            <p className="mt-3 text-sm text-text-body">
              {notification.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardNotificationsPage;

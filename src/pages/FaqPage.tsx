import Container from "../components/ui/Container";

const faqItems = [
  {
    question: "报名是否需要技术背景？",
    answer:
      "BoHack 欢迎开发者、设计师、产品经理及任何热爱创新的人参与。我们建议组建跨职能团队，但个人报名也可以在活动现场寻找队友。"
  },
  {
    question: "如何选择赛道？",
    answer:
      "今年设置 AI 驱动体验、未来城市、开放金融三大赛道。你可以在报名时选择意向赛道，也可以在开赛后与导师沟通后再确认。"
  },
  {
    question: "现场是否提供餐饮与休息区？",
    answer:
      "是的，组委会提供早餐、午餐、晚餐及夜宵，并设有 24 小时咖啡补给站。同时配置静音休息室，提供基础床垫与毛毯。"
  },
  {
    question: "可以提前准备代码或设计吗？",
    answer:
      "为了确保公平，所有参赛工作应在现场开始后进行。你可以提前准备常用的组件库或工具，但核心项目代码需在比赛期间完成。"
  },
  {
    question: "是否需要自带设备？",
    answer:
      "请自带个人电脑及必要的外设。活动现场提供显示器、充电设施、网络与打印设备。若需要特殊硬件，请提前联系组委会。"
  }
];

const FaqPage = () => {
  return (
    <div data-scroll-section className="min-h-screen bg-bg-secondary pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
      <Container size="narrow" className="space-y-10">
        <header className="space-y-4 text-center">
          <h1 className="text-3xl font-semibold text-text-head sm:text-4xl">
            常见问题
          </h1>
          <p className="text-base text-text-body">
            找不到答案？发送邮件至 hello@bohack.io，我们会及时答复。
          </p>
        </header>
        <div className="space-y-6 rounded-md border border-border-main bg-bg-surface p-8">
          {faqItems.map((item) => (
            <div key={item.question} className="border-b border-border-main pb-6 last:border-b-0 last:pb-0">
              <h2 className="text-lg font-semibold text-text-head">
                {item.question}
              </h2>
              <p className="mt-3 text-sm text-text-body leading-relaxed">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
};

export default FaqPage;

import Container from "../components/ui/Container";

const faqItems = [
  {
    question: "这个活动是面向哪些人群的？有什么年龄或资质要求吗？",
    answer:
      "在年龄和资质上，我们没有硬性的门槛规定。我们相信，热情和潜力比固有的资历更重要。我们既需要技术精湛的工程师，也同样需要洞察用户的产品经理、富有创造力的设计师……无论你背景如何，只要对这个领域充满兴趣，我们都期待你的加入！"
  },
  {
    question: "参加这个活动我需要有什么花费吗？",
    answer:
      "关于费用，请你放心，BoHack是一个由学生领导的非盈利黑客松。我们不收取任何的报名费用与活动参与费用。不仅如此，我们还致力于为所有参与者提供全面的后勤支持：我们为大家提供活动期间的全天候零食饮料、24小时咖啡补给、定时降落的早餐与夜宵，以及所需的计算资源和硬件设备支持。"
  },
  {
    question: "这几天我可以体验到什么？",
    answer:
      "你可以自由创造任何类型的项目，不受限制。你可以与新认识的或一起来的朋友们组队共同头脑风暴，从一个想法到软硬件产品的实现。我们将提供全方位的资源支持，包括合作企业技术支持、免费算力、云服务额度、硬件设备及3D打印等制作条件。最终，每个团队都将拥有独立展位，向公众及专业评审展示自己的创意成果。"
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
            找不到答案？发送邮件至 contact@bohack.top，我们会及时答复。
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
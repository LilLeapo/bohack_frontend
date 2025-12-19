import Container from "../components/ui/Container";

const faqItems = [
  {
    question: "什么是黑客松？",
    answer:
      "黑客松是一场以\"极限创造\"为核心的团队协作活动。参与者们在一个有限且紧张的时间窗口内（通常为几十个小时）组成小队，将天马行空的点子快速转化为触手可及的现实。从最初灵感的碰撞与争论，到明确方向后紧张的设计、编程与调试，整个过程如同一次创意与技术的冲刺。它并非一场单纯的编程比赛，而是一次完整的、从\"我有一个想法\"到\"我做出了一个可以演示的产品\"的沉浸式创造旅程，最终诞生的可能是一个应用原型、一个互动装置，或任何能将团队构想具象化的成果。"
  },
  {
    question: "本次活动有哪些参与身份？如何获得对应身份？",
    answer:
      "本次活动支持三类参与身份，分别是选手、体验者、游客：\n选手：在活动官网完成注册并提交报名申请，通过审核后即可获得选手席位。\n体验者：在活动官网完成注册并提交报名申请，未获得选手席位的报名者将自动成为体验者（小贴士：若您不想参与选手选拔、仅希望以体验者身份参与，可在报名信息中进行备注说明）。\n游客：在活动官网注册即可成为游客。"
  },
  {
    question: "活动的录取结果会如何通知？",
    answer:
      "无论您最终通过审核成为选手，还是未获得选手席位成为体验者，我们都会陆续通过邮件向您同步结果；后续您也可以登录活动官网的个人主页，查询自己的最终参与身份。"
  },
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
    <section data-scroll-section className="noise-texture min-h-screen pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24">
      <Container>
        {/* Header */}
        <div className="text-center mb-16">
          <span className="section-label inline-block mb-4">FAQ</span>
          <h1 className="gradient-title text-3xl font-extrabold sm:text-4xl mb-4">
            常见问题
          </h1>
          <p className="text-lead max-w-2xl mx-auto">
            找不到答案？发送邮件至 contact@bohack.top，我们会及时答复。
          </p>
        </div>

        {/* FAQ Cards */}
        <div className="max-w-3xl mx-auto space-y-4">
          {faqItems.map((item, index) => (
            <div
              key={item.question}
              className="glass-premium rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <span className="text-sm font-mono text-blue-400">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-white mb-3">
                    {item.question}
                  </h2>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default FaqPage;
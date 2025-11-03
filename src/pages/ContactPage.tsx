import Container from "../components/ui/Container";
import PageSection from "../components/sections/PageSection";

const ContactPage = () => {
  return (
    <div data-scroll-section className="bg-bg-primary pt-32 pb-24 sm:pt-36 sm:pb-32 lg:pt-40 lg:pb-40">
      <Container size="narrow" className="space-y-16">
        <header className="space-y-4 text-center">
          <h1 className="text-3xl font-semibold text-text-head sm:text-4xl">
            联系我们
          </h1>
          <p className="text-base text-text-body">
            如果你有合作、媒体采访、志愿者报名或其他问题，随时与 BoHack 团队联系。
          </p>
        </header>
        <div className="grid gap-6 rounded-md border border-border-main bg-bg-surface p-8 sm:grid-cols-2">
          <div className="space-y-2">
            <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-text-muted">
              通用咨询
            </h2>
            <p className="text-lg font-semibold text-text-head">contact@bohack.top</p>
            <p className="text-sm text-text-body">
              报名进度、活动安排、现场支持等问题，请发送邮件，我们会在 24 小时内回复。
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-text-muted">
              商务合作
            </h2>
            <p className="text-lg font-semibold text-text-head">
              contact@bohack.top
            </p>
            <p className="text-sm text-text-body">
              品牌合作、赞助方案、评委/导师邀请，请联系商务团队洽谈。
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-text-muted">
              媒体与公关
            </h2>
            <p className="text-lg font-semibold text-text-head">contact@bohack.top</p>
            <p className="text-sm text-text-body">
              获取新闻稿、现场拍摄授权和受访对象安排，请发送邮件预约。
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-text-muted">
              线下会场
            </h2>
            <p className="text-lg font-semibold text-text-head">
              天津市南开区天开高教科创园
            </p>
            <p className="text-sm text-text-body">
              市中心繁华地带、交通便利，活动当天会提供接驳指引
            </p>
          </div>
        </div>

        {/* <div className="space-y-6 text-center">
          <h2 className="text-2xl font-semibold text-text-head sm:text-3xl">
            加入志愿者团队
          </h2>
          <p className="text-base text-text-body">
            你可以协助会场运营、技术支持或媒体内容。如果感兴趣，填写表单，我们将在一周内联系你。
          </p>
          <a
            href="https://forms.bohack.io/volunteer"
            className="inline-flex items-center justify-center rounded-md bg-accent-purple px-6 py-3 text-sm font-medium text-white hover:bg-purple-dark"
          >
            志愿者报名表
          </a>
        </div> */}
      </Container>
    </div>
  );
};

export default ContactPage;

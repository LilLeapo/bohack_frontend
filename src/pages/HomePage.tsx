import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Handshake, Laptop2, UsersRound, MapPin, Users, Heart } from "lucide-react";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import CountdownTimer from "../components/ui/CountdownTimer";
import PageSection from "../components/sections/PageSection";
import JudgeCard from "../components/sections/JudgeCard";
import SponsorCard from "../components/sections/SponsorCard";
import FeatureCard from "../components/ui/FeatureCard";
import Timeline from "../components/ui/Timeline";
import FaqAccordion from "../components/ui/FaqAccordion";
import FloatingQuotes from "../components/ui/FloatingQuotes";
import ImageCarousel from "../components/ui/ImageCarousel";
import LiveAdSection from "../components/sections/LiveAdSection";
import { registrationService } from "../lib/api/registrationService";

const aboutHighlights = [
  {
    title: "天津首个本地化黑客松",
    description:
      "具备强烈的城市符号和媒体关注度，立足天津，渤海起航，欢迎每一个身处天津或愿意为天津而来的创造者。",
    icon: MapPin
  },
  {
    title: "覆盖高质量参与者",
    description:
      "覆盖天津及周边城市高校学生、年轻开发者、AI初创企业等高质量参与者，汇聚创新力量。",
    icon: Users
  },
  {
    title: "纯粹平等，公益透明",
    description:
      "公益性质，财务透明，采取 build in public 的形式，将赞助费 100% 用于参赛者和体验者，让技术和创造本身成为主角。",
    icon: Heart
  }
];

const valueItems = [
  {
    description:
      "我们认为，创新不独属于某个坐标，而发生在所有敢于打破常规的土壤。天津有着深厚的工业底蕴、活跃的高校资源和独特的港口视野，它正需要一场这样的创造力盛宴，来激发这座城市隐藏的创新基因。",
  },
  {
    description:
      '我们相信，真正的创造从来不是一次性的表演，而是一种持续的实践。如果现有的模式已经形成新的"墙"，那我们就要创造一种新的可能——更开放、更包容、更敢于让疯狂的想法落地。',
  },
  {
    description:
      '我们愿意，接受不完美然后继续。破壁的意义不在于一次完美的结果，而在于每一次向前撞击的勇气。哪怕墙只松动了一寸，也证明它并非不可撼动。我们试图一起用代码、逻辑与协作，在创造的洪流中亲历这一场“穿越”。',
  },
];

const featureItems = [
  {
    title: "结识优秀伙伴",
    description:
      "100+参赛者覆盖前端、后端、设计、商业等背景，Hack 期间的社交与配对环节将促成更多长期合作。",
    icon: Handshake
  },
  {
    title: "技术工作坊",
    description:
      "赛前、赛中推出线上与线下的Workshop,与知名公司的创始人面对面交流，感受最新最酷的创业思潮。",
    icon: Laptop2
  },
  {
    title: "行业大咖与导师",
    description:
      "来自知名企业的专业评委与导师在路演阶段全程陪伴，针对产品策略、架构设计和融资路径提供即时建议。",
    icon: UsersRound
  },
  {
    title: "丰富资源供给",
    description:
      "奖项丰富、覆盖面广，覆盖主题奖、赛道奖等多个奖项，团队与个人都能获得舞台与曝光。",
    icon: Award
  },
];

const judges = [
  {
    name: "Luna Zhang",
    title: "Stripe 资深产品技术总监",
    bio: "负责全国支付体验与新产品探索，专注打造以开发者为中心的产品生态。"
  },
  {
    name: "Leo Chen",
    title: "Linear 创始成员 / 工程负责人",
    bio: "擅长快速构建高性能前端应用，并倡导以设计驱动的团队协作模式。"
  },
  {
    name: "Mia Xu",
    title: "Rebase Capital 合伙人",
    bio: "长期关注早期创新项目投资，重点布局 AI for Good 与未来出行领域。"
  },
  {
    name: "Aaron Wu",
    title: "Vercel 亚太区解决方案架构负责人",
    bio: "致力于帮助团队打造快如即时的前端体验，并推动 Edge 架构在企业场景落地。"
  }
];

const sponsors = [
  { name: "Vercel", tier: "战略合作" },
  { name: "Stripe", tier: "铂金赞助" },
  { name: "Notion", tier: "铂金赞助" },
  { name: "OpenAI", tier: "黄金赞助" },
  { name: "Segment", tier: "黄金赞助" },
  { name: "Linear", tier: "白银赞助" }
];

const timelineSteps = [
  {
    title: "活动报名",
    date: "即日起",
    description: "官网注册账号，报名填写参赛信息，等待录取通知。席位有限，滚动录取。"
  },
  {
    title: "Day 1",
    date: "2025.12.26",
    description: "抵达主会场签到、自由组队，开幕式及赛题发布"
  },
  {
    title: "Day 2",
    date: "2025.12.27",
    description: "24H全天赛程继续，企业Workshop体验，不定时彩蛋放送"
  },
  {
    title: "Day 3",
    date: "2025.12.28",
    description: "项目提交、Demo展示及公开答辩，闭幕式&After party"
  }
];

const venueImages = [
  {
    src: "https://www.tjcac.gov.cn/ztgz/zdzt/tkgjy/202305/W020230516572406204526_ORIGIN.jpg",
    alt: "BoHack 黑客松现场",
    link: "https://surl.amap.com/4bz6AS7f1AeJW"
  },
  {
    src: "/black.jpg",
    alt: "黑客松开发区域"
  },
];

const faqItems = [
  {
    question: "谁可以参加 BoHack？",
    answer:
      "BoHack 欢迎开发者、设计师、产品经理及任何热爱创新的人参与。我们建议组建跨职能团队，但个人报名也可以在活动现场寻找队友。"
  },
  {
    question: "活动是线上还是线下？",
    answer:
      "本届 BoHack 全程线下举行，地点位于天开高教科创园。我们提供 42 小时开放的黑客空间与完善的后勤保障。"
  },
  {
    question: "需要提前准备代码或方案吗？",
    answer:
      "为了公平起见，核心代码与设计需在活动期间完成。你可以提前准备常用组件库或调研资料，现场导师会帮助你快速起步。"
  },
  {
    question: "我没有队友怎么办？",
    answer:
      "报名后可参与官方配对活动。我们还在开幕前安排破冰与创意墙，帮助你在现场快速找到志同道合的伙伴。"
  }
];

const HomePage = () => {
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const parallaxImageRef = useRef<HTMLImageElement | null>(null);
  const [isCheckingRegistration, setIsCheckingRegistration] = useState(false);

  // Check registration status and navigate accordingly
  const handleRegisterClick = async () => {
    setIsCheckingRegistration(true);
    try {
      const response = await registrationService.getRegistrationStatus();
      if (response.code === 0 || response.code === 200) {
        const status = response.data?.status;
        // If already registered (pending/approved/rejected), go to profile
        if (status === 'pending' || status === 'approved' || status === 'rejected') {
          navigate('/dashboard/profile');
        } else {
          // Not registered, go to registration form
          navigate('/register');
        }
      } else {
        // API error or not registered, go to registration form
        navigate('/register');
      }
    } catch (error) {
      // Error checking status (likely not logged in or no registration), go to registration form
      navigate('/register');
    } finally {
      setIsCheckingRegistration(false);
    }
  };

  useEffect(() => {
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    let ctx: gsap.Context | null = null;
    let isDestroyed = false;

    // Add a longer delay to ensure DOM and Locomotive Scroll are fully ready
    const timer = setTimeout(() => {
      if (isDestroyed) return;

      // Check if scroll container exists
      const scrollContainer = document.querySelector("[data-scroll-container]");
      if (!scrollContainer) {
        console.warn("ScrollTrigger: scroll container not found, skipping animations");
        return;
      }

      ctx = gsap.context(() => {
        // Only animate the hero title - other sections use CSS animations to avoid conflicts
        if (heroTitleRef.current) {
          gsap.fromTo(
            heroTitleRef.current,
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              duration: 1.1,
              ease: "power3.out"
            }
          );
        }

        if (parallaxImageRef.current) {
          gsap.to(parallaxImageRef.current, {
            y: -80,
            ease: "none",
            scrollTrigger: {
              trigger: parallaxImageRef.current,
              scroller: scrollContainer,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          });
        }
      }, pageRef);
    }, 200);

    return () => {
      isDestroyed = true;
      clearTimeout(timer);
      if (ctx) {
        ctx.revert();
      }
      ScrollTrigger.getAll().forEach(trigger => {
        try {
          trigger.kill();
        } catch (e) {
          // Ignore errors during cleanup
        }
      });
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={pageRef} className="bg-bg-primary text-text-body">
      <LiveAdSection />
      <section
        ref={heroSectionRef}
        data-scroll-section
        className="relative flex min-h-screen items-center overflow-hidden bg-neutral-950 py-20 sm:py-28"
      >
        {/* Background Effects */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* BG Effect */}
          <div className="absolute left-1/2 top-0 h-[80vh] w-[120vw] sm:h-[150vh] sm:min-w-[1400px] -translate-x-1/2 opacity-10">
            <img
              src="/bg-effect.svg"
              alt=""
              className="h-full w-full object-cover object-center"
            />
          </div>
          {/* Gradient & Grid */}
          <div className="absolute left-1/2 top-[55%] h-[100vh] w-[200vw] sm:top-[40%] sm:h-[200vh] sm:w-[140vw] sm:min-w-[1600px] -translate-x-1/2 opacity-90">
            <img
              src="/gradient-grid.svg"
              alt=""
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>

        <Container className="relative z-10 flex w-full flex-col items-center gap-12 text-center">
          <div className="space-y-6">
            <h1
              ref={heroTitleRef}
              className="space-y-4 text-5xl font-semibold text-text-head sm:text-7xl"
            >
              <div className="text-6xl sm:text-8xl">BoHack 2025</div>
              <div>Connect  to Create｜链动创新</div>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-text-body sm:text-xl">
              <span className="block sm:inline">BoHack 2025 天津黑客松</span>
              <span className="hidden sm:inline"> · </span>
              <span className="block sm:inline">2025 年 12 月 26-28 日 · 天津南开</span>
            </p>
            <button
              onClick={handleRegisterClick}
              className="mt-8 rounded-lg bg-white px-8 py-3 text-lg font-semibold text-black transition-all hover:bg-gray-100 sm:px-10 sm:py-4 sm:text-xl"
            >
              立即报名
            </button>
          </div>
        </Container>
      </section>

      {/* ==================== 01 / About BoHack ==================== */}
      <section data-scroll-section className="noise-texture">
        <Container className="py-24 sm:py-32">
          <div className="intro-grid">
            {/* 左侧标题区 */}
            <div className="space-y-4">
              <span className="section-label block">01 / About</span>
              <h2 className="text-2xl font-semibold text-white">BoHack</h2>
            </div>
            {/* 右侧内容区 */}
            <div className="space-y-6">
              <span className="premium-badge">Build in Public</span>
              <p className="text-lead">
                取自渤海之意，天津首个面向青年创造者的公益黑客松。立足天津，渤海起航，欢迎每一个身处天津或愿意为天津而来的创造者。
              </p>
              <p className="text-muted-premium">
                我们承诺绝对透明。所有的活动推进与财务流程将完全公开，赞助费 100% 用于参赛者和体验者。在这场盛宴中，技术和创造本身才是唯一的主角。
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ==================== 02 / Vision 2025 ==================== */}
      <section data-scroll-section className="noise-texture">
        <Container className="py-24 sm:py-32">
          <span className="section-label mb-6 block">02 / Vision 2025</span>
          <h1 className="hero-gradient-title mb-16 text-4xl font-extrabold sm:text-5xl lg:text-6xl">
            撕下标签，<br />界限被打破。
          </h1>

          <div className="vision-cards-container grid-cols-1 md:grid-cols-2">
            <article className="vision-card">
              <div className="icon-box">XY</div>
              <h3 className="mb-4 text-xl font-semibold">打破常规的土壤</h3>
              <p>
                创新不独属于某个坐标。天津深厚的工业底蕴、活跃的高校资源和独特的港口视野，正是这座城市隐藏的创新基因。我们只需要一场火花。
              </p>
            </article>
            <article className="vision-card">
              <div className="icon-box">∞</div>
              <h3 className="mb-4 text-xl font-semibold">持续的实践</h3>
              <p>
                真正的创造从来不是一次性的表演。如果现有的模式已经形成新的"墙"，那我们就创造一种新的可能——更开放、更包容、更敢于让疯狂的想法落地。
              </p>
            </article>
          </div>

          {/* 底部宣言 */}
          <div className="manifesto-bg mt-20 py-16 text-center">
            <p className="font-mono text-sm tracking-widest text-neutral-600">
              DESIGNED FOR BUILDERS IN TIANJIN
            </p>
          </div>
        </Container>
      </section>

      {/* ==================== 03 / What You Get ==================== */}
      <section data-scroll-section className="noise-texture">
        <Container className="py-24 sm:py-32">
          <div className="intro-grid mb-16">
            <div className="space-y-4">
              <span className="section-label block">03 / Benefits</span>
              <h2 className="gradient-title text-3xl font-extrabold sm:text-4xl">
                你将获得什么？
              </h2>
            </div>
            <div>
              <p className="text-lead">
                BoHack的舞台为每支队伍提供资源供给、技术支持与媒体曝光，让你的想法真正地触达世界。
              </p>
            </div>
          </div>

          <div className="vision-cards-container grid-cols-1 md:grid-cols-2">
            {featureItems.map((feature) => (
              <article key={feature.title} className="vision-card">
                <div className="icon-box">
                  <feature.icon className="h-4 w-4" />
                </div>
                <h3 className="mb-4 text-xl font-semibold">{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ==================== 04 / Venue Preview ==================== */}
      <section data-scroll-section className="noise-texture">
        <Container className="py-24 sm:py-32">
          <div className="intro-grid items-start">
            {/* 左侧标题区 */}
            <div className="space-y-4">
              <span className="section-label block">04 / Venue</span>
              <h2 className="gradient-title text-3xl font-extrabold sm:text-4xl">
                实地体验
              </h2>
              <p className="text-muted-premium">
                氛围先睹为快
              </p>
            </div>
            {/* 右侧内容区 */}
            <div className="space-y-6">
              <p className="text-lead">
                黑客松核心赛区42小时，现场配备充足电源、展示区、休息室与医务室。完善的配套设施与舒适的开发环境为你的创造保驾护航。
              </p>
              <div className="venue-card">
                <ImageCarousel images={venueImages} />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ==================== 05 / Timeline ==================== */}
      <section data-scroll-section className="noise-texture">
        <Container className="py-24 sm:py-32">
          <div className="intro-grid mb-16">
            <div className="space-y-4">
              <span className="section-label block">05 / Schedule</span>
              <h2 className="gradient-title text-3xl font-extrabold sm:text-4xl">
                活动流程
              </h2>
            </div>
            <div>
              <p className="text-lead">
                快速了解活动安排，详情见活动指引
              </p>
            </div>
          </div>

          {/* 新版时间线 - 全宽卡片布局 */}
          <div className="full-width-cards">
            {timelineSteps.map((step, index) => (
              <article key={step.title} className="full-width-card">
                <div className="stat-number mb-2">{String(index + 1).padStart(2, '0')}</div>
                <p className="text-xs uppercase tracking-widest text-neutral-500 mb-3">{step.date}</p>
                <h3 className="text-lg font-semibold text-white mb-3">{step.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{step.description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* <section
        data-scroll-section
        className="js-fade-section bg-bg-secondary"
      >
        <PageSection
          title="常见问题"
          description="提前了解参赛规则与参赛体验，确保你与队友能够专注打造最佳作品。"
          className="bg-transparent"
          contentClassName="max-w-4xl"
          align="center"
        >
          <FaqAccordion items={faqItems} />
        </PageSection>
      </section> */}

      <section data-scroll-section className="relative overflow-hidden">
        <FloatingQuotes />
        <PageSection
          title="准备好直面挑战了吗？"
          description="你的每一次连接，都在书写未来。"
          align="center"
          className="relative z-10"
        >
          <div className="flex flex-col items-center gap-4">
            <button
              onClick={handleRegisterClick}
              className="rounded-lg bg-white px-8 py-3 text-lg font-semibold text-black transition-all hover:bg-gray-100 sm:px-10 sm:py-4 sm:text-xl"
            >
              立即报名
            </button>
          </div>
        </PageSection>
      </section>
    </div>
  );
};

export default HomePage;

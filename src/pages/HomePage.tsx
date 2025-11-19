import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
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
      "公益性质，财务透明，采取 Build in public 的形式，将赞助费 100% 用于参赛者和体验者，让技术和创造本身成为主角。",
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
    date: "即日起 - 2025.12.25",
    description: "注册账号并提交个人信息。"
  },
  {
    title: "签到 & 社交组队",
    date: "2025.12.26 09:00 - 13:00",
    description: "抵达主会场完成签到，自由社交并参观企业展区。"
  },
  {
    title: "开幕式 & 主题发布",
    date: "2025.12.26 13:00 - 14:00",
    description: "在主舞台公布年度主题，团队正式启动。"
  },
  {
    title: "黑客松 Dev Days",
    date: "2025.12.26 - 12.28",
    description: "协作空间连续开发，导师与资源全程开放。"
  },
  {
    title: "技术 Workshops",
    date: "2025.12.26 - 12.28",
    description: "多场技术/产品工作坊自由参加，快速补给灵感。"
  },
  {
    title: "项目提交截止",
    date: "2025.12.28 07:00",
    description: "提交通道关闭，确认团队成员与材料。"
  },
  {
    title: "选手个人物品撤场",
    date: "2025.12.28 08:00 前",
    description: "参赛者整理并撤离个人物品，为后续布场腾出空间。"
  },
  {
    title: "志愿者布置 Demo 场",
    date: "2025.12.28 08:00 - 10:00",
    description: "志愿者团队完成展位与动线布置，协助选手调试设备。"
  },
  {
    title: "游客进场",
    date: "2025.12.28 10:00",
    description: "对外开放，凭二维码入场，迎接评委与公众。"
  },
  {
    title: "项目 Demo 展示",
    date: "2025.12.28 10:00 - 12:00",
    description: "主展区展示作品，12:30 前须完成预布展。"
  },
  {
    title: "企业展会",
    date: "2025.12.28 10:00 - 18:00",
    description: "合作企业整日互动展示，探索合作机会。"
  },
  {
    title: "公开答辩（Pre）",
    date: "2025.12.28 13:00 - 15:00",
    description: "全员到场公开答辩，评委现场评分。"
  },
  {
    title: "结果公布 & 闭幕式",
    date: "2025.12.28 15:30 - 18:00",
    description: "公布最终结果、颁奖合影，与乐队共庆。"
  },
  {
    title: "After-Party & 场馆关闭",
    date: "2025.12.28 18:00 - 20:00",
    description: "After-Party 后 20:00 全场封馆，确认随身物品。"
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
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const parallaxImageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    let ctx: gsap.Context | null = null;

    // Add a small delay to ensure DOM is fully ready
    const timer = setTimeout(() => {
      ctx = gsap.context(() => {
        // Check if elements exist before animating
        if (heroTitleRef.current) {
          gsap.fromTo(
            heroTitleRef.current,
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: heroTitleRef.current,
                scroller: "[data-scroll-container]",
                start: "top 80%",
                toggleActions: "play none none none"
              }
            }
          );
        }

        if (parallaxImageRef.current) {
          gsap.to(parallaxImageRef.current, {
            y: -80,
            ease: "none",
            scrollTrigger: {
              trigger: parallaxImageRef.current,
              scroller: "[data-scroll-container]",
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          });
        }

        const sections = gsap.utils.toArray<HTMLElement>(
          "[data-scroll-section].js-fade-section"
        );

        sections.forEach((section) => {
          if (!section || section === heroSectionRef.current) return;
          
          gsap.fromTo(
            section,
            { autoAlpha: 0, y: 80 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: section,
                scroller: "[data-scroll-container]",
                start: "top 85%",
                toggleActions: "play none none reverse"
              }
            }
          );
        });
      }, pageRef);
    }, 100);

    return () => {
      clearTimeout(timer);
      if (ctx) {
        ctx.revert();
      }
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={pageRef} className="bg-bg-primary text-text-body">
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
              <div>Break the Wall · 破壁之行</div>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-text-body sm:text-xl">
              <span className="block sm:inline">BoHack 2025 天津黑客松</span>
              <span className="hidden sm:inline"> · </span>
              <span className="block sm:inline">2025 年 12 月 26-28 日 · 天津南开</span>
            </p>
            <Link to="/register">
              <button className="mt-8 rounded-lg bg-white px-8 py-3 text-lg font-semibold text-black transition-all hover:bg-gray-100 sm:px-10 sm:py-4 sm:text-xl">
                立即报名
              </button>
            </Link>
          </div>
        </Container>
      </section>

      <section data-scroll-section className="js-fade-section">
        <Container className="py-16 sm:py-20">
          <h2 className="mb-12 text-center text-3xl font-semibold text-text-head sm:text-4xl">
            关于 BoHack
          </h2>
          <div className="grid gap-12 lg:grid-cols-1 lg:gap-16">
            <div className="space-y-6">
              <p className="text-lg leading-relaxed text-text-body sm:text-xl">
              BoHack，取自渤海之意，是天津首个面向青年创造者的公益黑客松(Hackathon)，立足天津，渤海起航，欢迎每一个身处天津或愿意为天津而来的创造者。
            </p>
            <p className="text-lg leading-relaxed text-text-body sm:text-xl">
              我们将采取 Build in public 的形式，透明公开化活动推进和财务流程，将赞助费 100% 用于参赛者和体验者，让技术和创造本身成为主角。
            </p>
            </div>
            {/*<div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10">
                    <MapPin className="h-5 w-5 text-accent-blue" />
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold text-text-head">
                    天津首个本地化黑客松
                  </h3>
                  <p className="text-sm text-text-body">
                    具备强烈的城市符号和媒体关注度
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10">
                    <Users className="h-5 w-5 text-accent-blue" />
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold text-text-head">
                    覆盖高质量参与者
                  </h3>
                  <p className="text-sm text-text-body">
                    覆盖天津及周边城市高校学生、年轻开发者、AI初创企业等高质量参与者
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10">
                    <Heart className="h-5 w-5 text-accent-blue" />
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold text-text-head">
                    纯粹平等，公益透明
                  </h3>
                  <p className="text-sm text-text-body">
                    公益性质，财务透明，确保活动体验品质
                  </p>
                </div>
              </div>
            </div>*/}
          </div>
        </Container>
      </section>

      <section data-scroll-section className="js-fade-section bg-bg-secondary">
        <PageSection
          title="Bohack 2025"
          description="我们旨在构建一个让不同背景的创造者自由碰撞的场域，在这里，标签被撕下，界限被打破，每个人都可以成为自己。"
        >
          <div className="grid gap-6 md:grid-rows-1">
            {valueItems.map((feature) => (
              <FeatureCard {...feature} />
            ))}
          </div>
        </PageSection>
      </section>

      <section data-scroll-section className="js-fade-section">
        <PageSection
          title="你将获得什么？"
          description="BoHack的舞台为每支队伍提供资源供给、技术支持与媒体曝光，让你的想法真正地触达世界。"
        >
          <div className="grid gap-6 md:grid-cols-2">
            {featureItems.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </PageSection>
      </section>

      <section
        data-scroll-section
        className="js-fade-section bg-bg-secondary"
      >
        <Container className="flex flex-col gap-12 py-16 sm:py-20 lg:flex-row lg:items-center">
          <div className="flex-1 space-y-6">
            <h2 className="text-4xl font-semibold text-text-head sm:text-5xl">
              实地体验 · 氛围先睹为快
            </h2>
            <p className="text-lg text-text-body sm:text-xl">
              黑客松核心赛区42小时，现场配备充足电源、展示区、休息室与医务室。
              完善的配套设施与舒适的开发环境为你的创造保驾护航。
            </p>
          </div>
          <div className="flex-1">
            <ImageCarousel images={venueImages} />
          </div>
        </Container>
      </section>

      {/* <section data-scroll-section className="js-fade-section">
        <PageSection
          title="重量级评委"
          description="评委团来自全国头部科技公司与投资机构，他们将以产品体验、技术深度和商业潜力等维度为你的项目评分。"
        >
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {judges.map((judge) => (
              <JudgeCard key={judge.name} {...judge} />
            ))}
          </div>
        </PageSection>
      </section> */}

      {/* <section
        data-scroll-section
        className="js-fade-section bg-bg-secondary"
      >
        <PageSection
          title="合作伙伴"
          description="感谢各位赞助伙伴对 BoHack 的持续支持，他们将为参赛团队提供云资源、支付服务、开发者工具与更多生态资源。"
          className="bg-transparent"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sponsors.map((sponsor) => (
              <SponsorCard key={sponsor.name} {...sponsor} />
            ))}
          </div>
        </PageSection>
      </section> */}

      <section data-scroll-section className="js-fade-section">
        <PageSection
          title="活动流程"
          description="简洁可依赖的五步流程，让你从报名到路演都清楚掌握关键节点。"
        >
          <Timeline steps={timelineSteps} />
        </PageSection>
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

      <section data-scroll-section className="js-fade-section relative overflow-hidden">
        <FloatingQuotes />
        <PageSection
          title="准备好直面穿透这面高墙了吗？"
          description="撞了再说  撞了再说  撞了再说"
          align="center"
          className="relative z-10"
        >
          <div className="flex flex-col items-center gap-4">
            <Button size="lg" asChild>
              <Link to="/register">立即报名</Link>
            </Button>
          </div>
        </PageSection>
      </section>
    </div>
  );
};

export default HomePage;

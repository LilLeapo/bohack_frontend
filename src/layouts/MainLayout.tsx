import { type PropsWithChildren, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LocomotiveScroll from "locomotive-scroll";
import Navbar from "../components/navigation/Navbar";
import Footer from "../components/navigation/Footer";

const MainLayout = ({ children }: PropsWithChildren) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const locomotiveInstanceRef = useRef<LocomotiveScroll | null>(null);
  const location = useLocation();

  const shouldHideNavFooter = false;

  useEffect(() => {
    const scrollEl = scrollContainerRef.current;
    if (!scrollEl) return;

    gsap.registerPlugin(ScrollTrigger);

    const locomotive = new LocomotiveScroll({
      el: scrollEl,
      smooth: true,
      lerp: 0.08,
      reloadOnContextChange: true
    });

    locomotiveInstanceRef.current = locomotive;

    // 每当 Locomotive 滚动时，通知 ScrollTrigger 同步帧
    const handleScroll = (args: any) => {
      ScrollTrigger.update();

      // 发送自定义事件供 Navbar 监听
      window.dispatchEvent(
        new CustomEvent("locomotiveScroll", {
          detail: {
            scroll: args.scroll,
            limit: args.limit,
            currentElements: args.currentElements
          }
        })
      );
    };
    const unsubscribeScroll = locomotive.on("scroll", handleScroll);

    // ★ 核心：告诉 ScrollTrigger 使用 Locomotive Scroll 的位移
    ScrollTrigger.scrollerProxy(scrollEl, {
      scrollTop(value?: number) {
        if (typeof value === "number") {
          locomotive.scrollTo(value, { duration: 0, disableLerp: true });
        }
        const currentScroll =
          (locomotive as unknown as {
            scroll: { instance: { scroll: { y: number } } };
          })?.scroll?.instance?.scroll?.y ?? 0;
        return currentScroll;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight
        };
      },
      // 当容器具备 transform 时使用 transform 固定，否则 fallback 到 fixed
      pinType: scrollEl.style.transform ? "transform" : "fixed"
    });

    const handleRefresh = () => {
      locomotive.update();
    };
    ScrollTrigger.addEventListener("refresh", handleRefresh);
    ScrollTrigger.refresh();

    setTimeout(() => {
      locomotive.update();
      ScrollTrigger.refresh();
    }, 100);

    let rafId: number | null = null;
    const resizeObserver = new ResizeObserver(() => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        try {
          locomotive.update();
          ScrollTrigger.refresh();
        } catch (e) {
          /* ignore */
        }
        rafId = null;
      });
    });
    resizeObserver.observe(scrollEl);

    // ★ 处理浏览器后退/前进时的 BFCache 恢复
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        // 页面从 BFCache 恢复，需要重新初始化 Locomotive Scroll
        setTimeout(() => {
          try {
            locomotive.update();
            locomotive.scrollTo(0, { duration: 0, disableLerp: true });
            ScrollTrigger.refresh();
          } catch (e) {
            /* ignore */
          }
        }, 50);
      }
    };
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      ScrollTrigger.removeEventListener("refresh", handleRefresh);
      window.removeEventListener("pageshow", handlePageShow);
      unsubscribeScroll?.();

      try {
        resizeObserver.disconnect();
      } catch (e) {
        /* ignore */
      }
      if (rafId !== null) cancelAnimationFrame(rafId);

      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());

      locomotive.destroy();
      locomotiveInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    let topResetTimer: number | null = null;
    requestAnimationFrame(() => {
      locomotiveInstanceRef.current?.update();
    });

    if (shouldHideNavFooter) {
      requestAnimationFrame(() => {
        try {
          locomotiveInstanceRef.current?.update();
          locomotiveInstanceRef.current?.scrollTo?.(0, { duration: 0, disableLerp: true });
          ScrollTrigger.refresh();
        } catch (e) {
          // ignore
        }
      });

      topResetTimer = window.setTimeout(() => {
        try {
          locomotiveInstanceRef.current?.update();
          locomotiveInstanceRef.current?.scrollTo?.(0, { duration: 0, disableLerp: true });
          ScrollTrigger.refresh();
        } catch (e) {
          // ignore
        }
      }, 120);
    }

    return () => {
      if (topResetTimer !== null) clearTimeout(topResetTimer);
    };
  }, [location.pathname, location.search, location.hash, shouldHideNavFooter]);

  return (
    <div
      ref={scrollContainerRef}
      data-scroll-container
      className="text-text-body"
    >
      <Navbar />
      <main className="bg-bg-primary">
        <Outlet />
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;

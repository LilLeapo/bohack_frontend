import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import "./FloatingQuotes.css";

// 滚动文字内容 - 每行一个主题
const marqueeContentRows = [
  "你太年轻了 别妄想改变什么 • 42小时？奇迹能编译出来？ • 没人会在乎你写的那几行代码 • 别闹了 这不是你能做到的 • ",
  "Innovation • Break The Wall • Just Ship It • Code for Good • Cyberpunk Spirit • ",
  "没时间解释了，失败在等你 • 他们在看笑话，你在写未来 • 年轻是借口，还是武器？ • 别忘了，天才也写过垃圾代码 • ",
  "Keep Builders Coding • BoHack 2025 • No Sleep Until Launch • Create The Future • ",
  "想颠覆世界？先调好Bug • 你只是又一个想当传奇的人 • AI是大人的游戏，不是你的 • 有梦想？可惜现实不支持 • ",
];

interface MarqueeTrackProps {
  content: string;
  direction: 'left' | 'right';
  speed: 'slow' | 'normal' | 'fast';
}

const MarqueeTrack = ({ content, direction, speed }: MarqueeTrackProps) => {
  const speedClass = speed === 'slow' ? 'marquee-slow' : speed === 'fast' ? 'marquee-fast' : '';
  const directionClass = direction === 'left' ? 'marquee-scroll-left' : 'marquee-scroll-right';

  return (
    <div className="marquee-track">
      <div className={`marquee-text ${directionClass} ${speedClass}`}>
        {content}
      </div>
      <div className={`marquee-text ${directionClass} ${speedClass}`}>
        {content}
      </div>
    </div>
  );
};

const FloatingQuotes = () => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  if (prefersReducedMotion) return null;

  return (
    <>
      {/* 滚动字幕背景层 */}
      <div ref={containerRef} className="marquee-container">
        <MarqueeTrack content={marqueeContentRows[0]} direction="left" speed="slow" />
        <MarqueeTrack content={marqueeContentRows[1]} direction="right" speed="fast" />
        <MarqueeTrack content={marqueeContentRows[2]} direction="left" speed="normal" />
        <MarqueeTrack content={marqueeContentRows[3]} direction="right" speed="slow" />
        <MarqueeTrack content={marqueeContentRows[4]} direction="left" speed="fast" />
      </div>

      {/* 暗角遮罩层 - Vignette 效果 */}
      <div className="vignette-overlay"></div>
    </>
  );
};

export default FloatingQuotes;
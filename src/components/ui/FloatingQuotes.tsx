import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";

const quotes = [
  { zh: "「你太年轻了，别妄想改变什么。」", en: "You're too young to change anything." },
  { zh: "「你太年轻了，经验太少。」", en: "You're too young to change anything." },
  { zh: "「42小时？你以为奇迹能编译出来？」", en: "42 hours? You think miracles can be compiled?" },
  { zh: "「创新？你连睡眠都没管理好。」", en: "Innovation? You can't even manage your sleep." },
  { zh: "「没人会在乎你写的那几行代码。」", en: "No one cares about your lines of code." },
  { zh: "「AI是大人的游戏，不是你的。」", en: "AI is for the grown-ups, not you." },
  { zh: "「别闹了，这不是你能做到的。」", en: "Come on, this isn't your level." },
  { zh: "「你只是个学生，不是创造者。」", en: "You're a student, not a creator." },
  { zh: "「有梦想？可惜现实不支持。」", en: "Got dreams? Too bad reality doesn't." },
  { zh: "「没经验、没资源、没胜算。」", en: "No experience. No resources. No chance." },
  { zh: "「黑客松？更像白日梦。」", en: "Hackathon? Sounds like a daydream." },
  { zh: "「这点代码不会改变世界。」", en: "This code won't change the world." },
  { zh: "「写不完就别写了，放弃吧。」", en: "Can't finish it? Then quit." },
  { zh: "「你不是天才，只是没睡觉的普通人。」", en: "You're not a genius, just sleep-deprived." },
  { zh: "「他们不会记得你做了什么。」", en: "No one will remember what you built." },
  { zh: "「别逞强了，这超出你的能力范围。」", en: "Stop pretending, this is out of your depth." },
  { zh: "「创造未来？你连现在都应付不好。」", en: "Create the future? You can't even handle today." },
  { zh: "「别想太多，你赢不了。」", en: "Don't overthink it—you're not winning this." },
  { zh: "「没人期待你能做到。」", en: "No one expects you to pull this off." },
  { zh: "「太年轻？正好失败一次。」", en: "Too young? Perfect time to fail." },
  { zh: "「别忘了，天才也写过垃圾代码。」", en: "Even geniuses write bad code." },
  { zh: "「想颠覆世界？先调好Bug。」", en: "Wanna disrupt the world? Fix your bugs first." },
  { zh: "「你只是又一个想当传奇的人。」", en: "You're just another wannabe legend." },
  { zh: "「没时间解释了，失败在等你。」", en: "No time to explain—failure's waiting." },
  { zh: "「他们在看笑话，你在写未来。」", en: "They're laughing. You're coding the future." },
  { zh: "「年轻是借口，还是武器？」", en: "Is youth your excuse or your weapon?" }
];

interface FloatingQuote {
  text: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

const FloatingQuotes = () => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const quotesRef = useRef<FloatingQuote[]>([]);
  const animationsRef = useRef<gsap.core.Tween[]>([]);

  useEffect(() => {
    if (prefersReducedMotion || !containerRef.current) return;

    const generateQuotes = () => {
      const floatingQuotes: FloatingQuote[] = [];
      const rows = 6; 
      const quotesPerRow = 8; 
      const totalQuotes = rows * quotesPerRow;
      const rowHeight = 100 / (rows + 1); 

      const shuffledQuotes = [...quotes].sort(() => Math.random() - 0.5);

      for (let i = 0; i < totalQuotes; i++) {
        const quote = shuffledQuotes[i % shuffledQuotes.length];
        const useEnglish = Math.random() > 0.5;
        
        const rowIndex = i % rows;
        const baseY = rowHeight * (rowIndex + 1);
        const randomYOffset = (Math.random() - 0.5) * 4; 
        
        const colIndex = Math.floor(i / rows);
        const spacingPerQuote = 130 / quotesPerRow; 
        const baseX = (colIndex * spacingPerQuote) - 15; 
        
        floatingQuotes.push({
          text: useEnglish ? quote.en : quote.zh,
          x: baseX,
          y: Math.max(10, Math.min(90, baseY + randomYOffset)), 
          size: Math.random() * 0.8 + 0.9, 
          opacity: Math.random() * 0.15 + 0.2,  
          duration: 40, 
          delay: 0
        });
      }

      return floatingQuotes;
    };

    quotesRef.current = generateQuotes();

    const container = containerRef.current;
    quotesRef.current.forEach((quote, index) => {
      const element = document.createElement("div");
      element.className = "floating-quote";
      element.textContent = quote.text;
      element.style.cssText = `
        position: absolute;
        left: ${quote.x}%;
        top: ${quote.y}%;
        white-space: nowrap;
        font-size: ${quote.size}em;
        opacity: ${quote.opacity};
        color: var(--text-muted, #9ca3af);
        pointer-events: none;
        font-weight: ${Math.random() > 0.6 ? '600' : '400'};
        transform: translateY(-50%);
      `;
      
      container.appendChild(element);

      const totalDistance = 130; 
      
      const animation = gsap.to(element, {
        left: `+=${totalDistance}%`, 
        duration: quote.duration,
        delay: quote.delay,
        ease: "none",
        repeat: -1,
        modifiers: {
          left: (left) => {
            const leftNum = parseFloat(left);
            if (leftNum > 115) {
              return `${leftNum - totalDistance}%`;
            }
            return `${leftNum}%`;
          }
        },
        onRepeat: () => {
          const newQuote = quotes[Math.floor(Math.random() * quotes.length)];
          const useEnglish = Math.random() > 0.5;
          element.textContent = useEnglish ? newQuote.en : newQuote.zh;
        }
      });

      animationsRef.current.push(animation);
    });

    return () => {
      animationsRef.current.forEach(animation => animation.kill());
      animationsRef.current = [];
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <div 
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ 
        maskImage: "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)"
      }}
    />
  );
};

export default FloatingQuotes;

import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import apiClient from "../lib/api/client";
import Button from "../components/ui/Button";

interface TimelinePhase {
  id: string;
  name: string;
  description: string;
  start_time: number;
  end_time: number;
  type: string;
}

interface Timeline {
  current_server_time: number;
  current_phase: TimelinePhase | null;
  next_phase: { name: string; start_time: number } | null;
}

interface RankItem {
  rank: number;
  name: string;
  avatar: string;
  value: number;
  trend: "up" | "down" | "stable";
}

interface Sponsor {
  id: number;
  name: string;
  logo: string;
  tier: "gold" | "silver" | "bronze";
}

const POLL_INTERVAL_TIMELINE = 30000;
const POLL_INTERVAL_RANKINGS = 15000;
const POLL_INTERVAL_CONFIG = 60000;
const SPONSOR_ROTATE_INTERVAL = 10000;

// URL 校验与安全处理
const isValidUrl = (url: string | undefined | null): boolean => {
  if (!url || typeof url !== "string" || url.trim() === "") return false;
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
};

// 安全获取图片URL（兜底处理）
const getSafeImageUrl = (url: string | undefined | null, fallback: string = ""): string => {
  return isValidUrl(url) ? url! : fallback;
};

const MOCK_TIMELINE: Timeline = {
  current_server_time: Date.now(),
  current_phase: {
    id: "phase_coding",
    name: "Coding & Focus Time",
    description: "专注编码时间，创造你的作品！",
    start_time: Date.now(),
    end_time: Date.now() + 3600000 * 4,
    type: "coding"
  },
  next_phase: {
    name: "投资市场开放",
    start_time: Date.now() + 3600000 * 4
  }
};

const MOCK_WEALTH_RANKING: RankItem[] = [
  { rank: 1, name: "Neural Ninjas", avatar: "", value: 15400, trend: "up" },
  { rank: 2, name: "Quantum Coders", avatar: "", value: 12800, trend: "stable" },
  { rank: 3, name: "Cyber Phoenix", avatar: "", value: 11200, trend: "up" },
  { rank: 4, name: "Binary Stars", avatar: "", value: 9800, trend: "down" },
  { rank: 5, name: "Data Dragons", avatar: "", value: 8500, trend: "up" }
];

const MOCK_INVESTMENT_RANKING: RankItem[] = [
  { rank: 1, name: "Investor Alpha", avatar: "", value: 285, trend: "up" },
  { rank: 2, name: "Shark Tank", avatar: "", value: 210, trend: "up" },
  { rank: 3, name: "Bull Market", avatar: "", value: 175, trend: "stable" },
  { rank: 4, name: "Golden Eye", avatar: "", value: 142, trend: "down" },
  { rank: 5, name: "Profit Prophet", avatar: "", value: 128, trend: "up" }
];

const MOCK_SPONSORS: Sponsor[] = [
  { id: 1, name: "TechCorp", logo: "", tier: "gold" },
  { id: 2, name: "InnovateLab", logo: "", tier: "gold" },
  { id: 3, name: "FutureFund", logo: "", tier: "silver" }
];

const DashboardLivePage = () => {
  const [serverTimeOffset, setServerTimeOffset] = useState(0);
  const [timeline, setTimeline] = useState<Timeline>({
    current_server_time: Date.now(),
    current_phase: null,
    next_phase: null
  });
  const [wealthRanking, setWealthRanking] = useState<RankItem[]>([]);
  const [investmentRanking, setInvestmentRanking] = useState<RankItem[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [currentSponsorIndex, setCurrentSponsorIndex] = useState(0);
  const [isOffline, setIsOffline] = useState(false);
  const [countdown, setCountdown] = useState({ hours: "00", minutes: "00", seconds: "00" });
  const [progress, setProgress] = useState(0);
  const [isCritical, setIsCritical] = useState(false);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState(false);

  const serverTimeOffsetRef = useRef(serverTimeOffset);
  serverTimeOffsetRef.current = serverTimeOffset;

  const fetchTimeline = useCallback(async () => {
    try {
      const requestTime = Date.now();
      const response = await apiClient.get<unknown, { code: number; data: Timeline; message?: string }>("/public/timeline/current");
      if (response.code === 0 && response.data) {
        const responseTime = Date.now();
        const networkLatency = (responseTime - requestTime) / 2;
        
        // 数据校验：确保时间戳有效
        const serverTime = response.data.current_server_time;
        if (typeof serverTime === "number" && serverTime > 0) {
          setServerTimeOffset(Date.now() - (serverTime + networkLatency));
        }
        
        // 校验阶段时间的合法性
        const phase = response.data.current_phase;
        if (phase && phase.end_time && phase.start_time) {
          if (phase.end_time <= phase.start_time) {
            console.warn("[DashboardLivePage] 阶段时间配置异常: end_time <= start_time");
          }
        }
        
        setTimeline(response.data);
        setIsOffline(false);
      } else {
        console.warn("[DashboardLivePage] 时间轴接口返回异常:", response.code, response.message);
        // 非0状态码时保持现有数据，标记离线
        setIsOffline(true);
      }
    } catch (error) {
      console.error("[DashboardLivePage] 获取时间轴失败:", error);
      setIsOffline(true);
    }
  }, []);

  const fetchRankings = useCallback(async () => {
    try {
      const [wealthRes, investmentRes] = await Promise.all([
        apiClient.get<unknown, { code: number; data: { list: RankItem[] }; message?: string }>("/public/rankings?type=wealth&limit=20"),
        apiClient.get<unknown, { code: number; data: { list: RankItem[] }; message?: string }>("/public/rankings?type=investment&limit=20")
      ]);
      
      if (wealthRes.code === 0 && wealthRes.data) {
        // 数据校验：确保排行榜数据有效
        const validList = (wealthRes.data.list || []).filter(
          (item) => item && typeof item.rank === "number" && typeof item.value === "number"
        );
        setWealthRanking(validList);
        setIsOffline(false);
      } else {
        console.warn("[DashboardLivePage] 财富排行榜接口返回异常:", wealthRes.code, wealthRes.message);
      }
      
      if (investmentRes.code === 0 && investmentRes.data) {
        const validList = (investmentRes.data.list || []).filter(
          (item) => item && typeof item.rank === "number" && typeof item.value === "number"
        );
        setInvestmentRanking(validList);
        setIsOffline(false);
      } else {
        console.warn("[DashboardLivePage] 投资排行榜接口返回异常:", investmentRes.code, investmentRes.message);
      }
    } catch (error) {
      console.error("[DashboardLivePage] 获取排行榜失败:", error);
      // 保持现有数据，不重置为mock数据
    }
  }, []);

  const fetchDashboardConfig = useCallback(async () => {
    try {
      const response = await apiClient.get<unknown, { code: number; data: { sponsors?: Sponsor[] }; message?: string }>("/public/dashboard/config");
      if (response.code === 0 && response.data) {
        // 数据校验：确保赞助商数据有效，并校验logo URL
        const validSponsors = (response.data.sponsors || []).filter(
          (sponsor) => sponsor && typeof sponsor.id === "number" && sponsor.name
        ).map((sponsor) => ({
          ...sponsor,
          // 使用安全的URL处理
          logo: getSafeImageUrl(sponsor.logo, "")
        }));
        setSponsors(validSponsors);
        setIsOffline(false);
      } else {
        console.warn("[DashboardLivePage] 看板配置接口返回异常:", response.code, response.message);
      }
    } catch (error) {
      console.error("[DashboardLivePage] 获取看板配置失败:", error);
      // 保持现有数据，不重置为mock数据
    }
  }, []);

  useEffect(() => {
    fetchTimeline();
    fetchRankings();
    fetchDashboardConfig();

    const timelineInterval = setInterval(fetchTimeline, POLL_INTERVAL_TIMELINE);
    const rankingsInterval = setInterval(fetchRankings, POLL_INTERVAL_RANKINGS);
    const configInterval = setInterval(fetchDashboardConfig, POLL_INTERVAL_CONFIG);

    return () => {
      clearInterval(timelineInterval);
      clearInterval(rankingsInterval);
      clearInterval(configInterval);
    };
  }, [fetchTimeline, fetchRankings, fetchDashboardConfig]);

  useEffect(() => {
    if (sponsors.length === 0) return;
    const sponsorInterval = setInterval(() => {
      setCurrentSponsorIndex((prev) => (prev + 1) % sponsors.length);
    }, SPONSOR_ROTATE_INTERVAL);
    return () => clearInterval(sponsorInterval);
  }, [sponsors.length]);

  useEffect(() => {
    const updateCountdown = () => {
      if (!timeline.current_phase?.end_time) return;

      const now = Date.now() - serverTimeOffsetRef.current;
      const diff = timeline.current_phase.end_time - now;
      const timeLeft = Math.max(0, diff);

      const hours = Math.floor(timeLeft / 3600000);
      const minutes = Math.floor((timeLeft % 3600000) / 60000);
      const seconds = Math.floor((timeLeft % 60000) / 1000);

      setCountdown({
        hours: hours.toString().padStart(2, "0"),
        minutes: minutes.toString().padStart(2, "0"),
        seconds: seconds.toString().padStart(2, "0")
      });

      setIsCritical(timeLeft > 0 && timeLeft <= 5 * 60 * 1000);

      const total = timeline.current_phase.end_time - timeline.current_phase.start_time;
      const elapsed = now - timeline.current_phase.start_time;
      let prog = 0;
      if (total > 0) {
        prog = Math.min(Math.max((elapsed / total) * 100, 0), 100);
      }
      if (timeLeft <= 0) prog = 100;
      setProgress(prog);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [timeline]);

  const getTrendIcon = (trend: string) => {
    if (trend === "up") return "▲";
    if (trend === "down") return "▼";
    return "─";
  };

  const getTrendClass = (trend: string) => {
    if (trend === "up") return "text-green-500";
    if (trend === "down") return "text-red-500";
    return "text-gray-500";
  };

  const currentSponsor = sponsors[currentSponsorIndex];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#050505] text-white font-sans">
      {/* Left Panel */}
      <div
        className={`relative flex flex-col border-r border-cyan-500/20 transition-all duration-500 ${
          isLeftCollapsed ? "w-[60px] px-2" : "w-1/4 px-6"
        } py-6`}
      >
        <button
          onClick={() => setIsLeftCollapsed(!isLeftCollapsed)}
          className="absolute right-[-15px] top-6 z-20 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-sm transition-all hover:scale-110 hover:border-cyan-500/50 hover:bg-cyan-500/20"
        >
          {isLeftCollapsed ? "◀" : "▶"}
        </button>
        <div className={`flex flex-1 flex-col transition-opacity ${isLeftCollapsed ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
          <div className="mb-4">
            <p className="text-xl font-bold">🏆 赛博大亨榜</p>
            <p className="text-sm text-gray-500">BK 总资产</p>
          </div>
          <div className="flex-1 space-y-2 overflow-auto">
            {wealthRanking.length === 0 ? (
              <div className="text-center text-gray-500 py-8">暂无数据</div>
            ) : (
              wealthRanking.map((item, idx) => (
                <div
                  key={item.name}
                  className={`flex items-center gap-3 rounded-lg p-3 ${
                    idx === 0 ? "border border-yellow-500/30 bg-yellow-500/10" : idx < 3 ? "border border-cyan-500/20 bg-cyan-500/5" : "bg-gray-900/50"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                      idx === 0 ? "bg-yellow-500 text-black" : idx < 3 ? "bg-cyan-500/20 text-cyan-400" : "bg-gray-800 text-gray-400"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-base">
                    {item.name.charAt(0)}
                  </div>
                  <div className={`flex-1 font-semibold truncate ${idx === 0 ? "text-yellow-500" : ""}`}>{item.name}</div>
                  <div className={`font-mono font-bold ${idx === 0 ? "text-yellow-500" : "text-cyan-400"}`}>
                    {item.value.toLocaleString()}
                  </div>
                  <span className={`text-xs ${getTrendClass(item.trend)}`}>{getTrendIcon(item.trend)}</span>
                </div>
              ))
            )}
          </div>

          <div className="my-3 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30" />

          <div className="mb-4">
            <p className="text-xl font-bold">📈 独具慧眼榜</p>
            <p className="text-sm text-gray-500">投资回报率</p>
          </div>
          <div className="flex-1 space-y-2 overflow-auto">
            {investmentRanking.length === 0 ? (
              <div className="text-center text-gray-500 py-8">暂无数据</div>
            ) : (
              investmentRanking.map((item, idx) => (
                <div
                  key={item.name}
                  className={`flex items-center gap-3 rounded-lg p-3 ${
                    idx === 0 ? "border border-yellow-500/30 bg-yellow-500/10" : idx < 3 ? "border border-cyan-500/20 bg-cyan-500/5" : "bg-gray-900/50"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                      idx === 0 ? "bg-yellow-500 text-black" : idx < 3 ? "bg-cyan-500/20 text-cyan-400" : "bg-gray-800 text-gray-400"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-base">
                    {item.name.charAt(0)}
                  </div>
                  <div className={`flex-1 font-semibold truncate ${idx === 0 ? "text-yellow-500" : ""}`}>{item.name}</div>
                  <div className={`font-mono font-bold ${idx === 0 ? "text-yellow-500" : "text-cyan-400"}`}>
                    +{item.value}%
                  </div>
                  <span className={`text-xs ${getTrendClass(item.trend)}`}>{getTrendIcon(item.trend)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Center Panel */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-8 pt-32">
        <div className="absolute left-1/2 top-8 -translate-x-1/2 text-center">
          <h1
            className="text-5xl font-bold tracking-wider"
            style={{
              background: "linear-gradient(45deg, #00F0FF, #FFD700, #00F0FF)",
              backgroundSize: "200% 200%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: "gradientShift 3s ease-in-out infinite"
            }}
          >
            BOHACK <span className="text-yellow-500" style={{ WebkitTextFillColor: "#FFD700", textShadow: "0 0 20px #FFD700" }}>2025</span>
          </h1>
          <p className="mt-3 text-base text-white/80">智能不在于孤岛，而在于连接。</p>
        </div>

        <p className="text-sm uppercase tracking-[0.2em] text-cyan-500/60">CURRENT PHASE</p>
        <h2 className="mt-2 text-4xl font-bold">{timeline.current_phase?.name || "Loading..."}</h2>
        <p className="mt-3 text-lg text-gray-400">{timeline.current_phase?.description || ""}</p>

        <div className={`mt-8 flex items-center gap-2 font-mono ${isCritical ? "animate-pulse" : ""}`}>
          <div className="flex flex-col items-center">
            <span className={`text-7xl font-bold ${isCritical ? "text-red-500" : "text-cyan-400"}`} style={{ textShadow: isCritical ? "0 0 30px #FF3333" : "0 0 20px #00F0FF" }}>
              {countdown.hours}
            </span>
            <span className="mt-2 text-sm text-gray-500">时</span>
          </div>
          <span className={`mb-6 text-6xl font-bold ${isCritical ? "text-red-500" : "text-cyan-400"}`}>:</span>
          <div className="flex flex-col items-center">
            <span className={`text-7xl font-bold ${isCritical ? "text-red-500" : "text-cyan-400"}`} style={{ textShadow: isCritical ? "0 0 30px #FF3333" : "0 0 20px #00F0FF" }}>
              {countdown.minutes}
            </span>
            <span className="mt-2 text-sm text-gray-500">分</span>
          </div>
          <span className={`mb-6 text-6xl font-bold ${isCritical ? "text-red-500" : "text-cyan-400"}`}>:</span>
          <div className="flex flex-col items-center">
            <span className={`text-7xl font-bold ${isCritical ? "text-red-500" : "text-cyan-400"}`} style={{ textShadow: isCritical ? "0 0 30px #FF3333" : "0 0 20px #00F0FF" }}>
              {countdown.seconds}
            </span>
            <span className="mt-2 text-sm text-gray-500">秒</span>
          </div>
        </div>

        <div className="mt-12 w-full max-w-xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-400">阶段进度</span>
            <span className="font-mono text-sm font-bold text-cyan-400">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                background: "linear-gradient(to right, #00F0FF, #FFD700)",
                boxShadow: "0 0 10px rgba(0, 240, 255, 0.5)"
              }}
            />
          </div>
        </div>

        <div className="mt-12 flex items-center gap-3 rounded-full border border-cyan-500/30 bg-cyan-500/5 px-6 py-3">
          <span className="text-gray-400">Next:</span>
          <span className="font-semibold text-cyan-400">{timeline.next_phase?.name || "TBD"}</span>
        </div>

        <div className="absolute bottom-8 left-8">
          <Button variant="secondary" asChild>
            <Link to="/">返回首页</Link>
          </Button>
        </div>
      </div>

      {/* Right Panel */}
      <div
        className={`relative flex flex-col border-l border-cyan-500/20 transition-all duration-500 ${
          isRightCollapsed ? "w-[60px] px-2" : "w-1/4 px-6"
        } py-6`}
      >
        <button
          onClick={() => setIsRightCollapsed(!isRightCollapsed)}
          className="absolute left-[-15px] top-6 z-20 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-sm transition-all hover:scale-110 hover:border-cyan-500/50 hover:bg-cyan-500/20"
        >
          {isRightCollapsed ? "▶" : "◀"}
        </button>
        <div className={`flex flex-1 flex-col transition-opacity ${isRightCollapsed ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
          <div className="mb-4">
            <p className="text-xl font-bold">🤝 合作伙伴</p>
            <p className="text-sm text-gray-500">感谢以下赞助商的大力支持</p>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center">
            {sponsors.length === 0 ? (
              <div className="flex min-h-[400px] w-full max-w-[280px] items-center justify-center rounded-xl border border-cyan-500/20 bg-gray-900/50 p-6">
                <p className="text-gray-500">暂无赞助商信息</p>
              </div>
            ) : (
              <>
                <div className="flex min-h-[400px] w-full max-w-[280px] items-center justify-center rounded-xl border border-cyan-500/20 bg-gray-900/50 p-6 shadow-[0_0_15px_rgba(0,240,255,0.3),inset_0_0_15px_rgba(0,240,255,0.1)]">
                  {currentSponsor?.logo ? (
                    <img src={currentSponsor.logo} alt={currentSponsor.name} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="text-6xl text-cyan-400">{currentSponsor?.name.charAt(0) || "?"}</span>
                  )}
                </div>
                <p className="mt-4 text-center font-semibold text-cyan-400">{currentSponsor?.name}</p>
                <div className="mt-4 flex gap-2">
                  {sponsors.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSponsorIndex(idx)}
                      className={`h-2 rounded-full transition-all ${idx === currentSponsorIndex ? "w-6 bg-cyan-400" : "w-2 bg-gray-600"}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mt-auto border-t border-cyan-500/20 pt-4">
            <p className="mb-3 text-center text-xs uppercase tracking-[0.1em] text-gray-500">当前赞助商</p>
            <div className="flex items-center gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-md border border-cyan-500/20 bg-gray-900/50">
                {currentSponsor?.logo ? (
                  <img src={currentSponsor.logo} alt={currentSponsor.name} className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-lg text-cyan-400">{currentSponsor?.name.charAt(0) || "?"}</span>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{currentSponsor?.name}</p>
                <span
                  className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-semibold uppercase ${
                    currentSponsor?.tier === "gold"
                      ? "bg-yellow-500/20 text-yellow-500"
                      : currentSponsor?.tier === "silver"
                      ? "bg-gray-400/20 text-gray-300"
                      : "bg-orange-700/20 text-orange-400"
                  }`}
                >
                  {currentSponsor?.tier}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Offline Indicator */}
      {isOffline && (
        <div className="fixed bottom-4 right-4 flex items-center gap-2 text-xs text-gray-500">
          <div className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
          <span>Offline</span>
        </div>
      )}

      <style>{`
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </div>
  );
};

export default DashboardLivePage;

import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import apiClient from "../lib/api/client";
import { adService } from "../lib/api/adService";
import { Advertisement } from "../types/ad";
import { RedPacketWidget } from "../components/dashboard/RedPacketWidget";
import Button from "../components/ui/Button";

interface TimelinePhase {
  id: string;
  name: string;
  description: string;
  start_time: number;
  end_time: number;
  type: string;
}

interface PhaseData {
  current_server_time: number;
  current_phase: TimelinePhase | null;
  next_phase: { name: string; start_time: number } | null;
}

interface TimelineEvent {
  id: number;
  type: "advertisement" | "project";
  title: string;
  time: string;
  user_id: number;
  imageUrl?: string; 
}

interface RankItem {
  user_id: number;
  username: string;
  score: number;
  avatar: string;
}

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

const POLL_INTERVAL_TIMELINE = 5000;
const POLL_INTERVAL_RANKINGS = 10000;
const POLL_INTERVAL_CONFIG = 60000;
const EVENT_ROTATE_INTERVAL = 5000;

const MOCK_PHASE_DATA: PhaseData = {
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

const DashboardLivePage = () => {
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [wealthRanking, setWealthRanking] = useState<RankItem[]>([]);
  const [investmentRanking, setInvestmentRanking] = useState<RankItem[]>([]);
  
  // Phase & Countdown State
  const [phaseData] = useState<PhaseData>(MOCK_PHASE_DATA);
  const [countdown, setCountdown] = useState({ hours: "00", minutes: "00", seconds: "00" });
  const [progress, setProgress] = useState(0);
  const [isCritical, setIsCritical] = useState(false);
  
  const [isOffline, setIsOffline] = useState(false);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState(false);

  const fetchTimelineEvents = useCallback(async () => {
    try {
      const response = await apiClient.get<unknown, { code: number; data: TimelineEvent[]; message?: string }>("/public/timeline/current");
      if (response.code === 0 && response.data) {
        setTimelineEvents(response.data || []);
        setIsOffline(false);
      } else {
        console.warn("[DashboardLivePage] 时间轴接口返回异常:", response.code, response.message);
        setIsOffline(true);
      }
    } catch (error) {
      console.error("[DashboardLivePage] 获取时间轴动态失败:", error);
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
          (item) => item && typeof item.user_id === "number" && typeof item.score === "number"
        );
        setWealthRanking(validList);
        setIsOffline(false);
      } else {
        console.warn("[DashboardLivePage] 财富排行榜接口返回异常:", wealthRes.code, wealthRes.message);
      }
      
      if (investmentRes.code === 0 && investmentRes.data) {
        const validList = (investmentRes.data.list || []).filter(
          (item) => item && typeof item.user_id === "number" && typeof item.score === "number"
        );
        setInvestmentRanking(validList);
        setIsOffline(false);
      } else {
        console.warn("[DashboardLivePage] 投资排行榜接口返回异常:", investmentRes.code, investmentRes.message);
      }
    } catch (error) {
      console.error("[DashboardLivePage] 获取排行榜失败:", error);
      if (error && typeof error === 'object' && 'response' in error) {
        console.error("详细错误:", (error as any).response);
      }
    }
  }, []);

  const [ads, setAds] = useState<Advertisement[]>([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);

  const fetchAds = useCallback(async () => {
    try {
      const response = await adService.getCurrentAds();
      if (response.code === 0 && response.data) {
        // 使用安全的URL处理
        const validAds = (response.data || []).map((ad) => ({
          ...ad,
          imageUrl: getSafeImageUrl(ad.imageUrl, "")
        }));
        setAds(validAds);
      }
    } catch (error) {
      console.error("[DashboardLivePage] 获取广告失败:", error);
    }
  }, []);

  useEffect(() => {
    fetchTimelineEvents();
    fetchRankings();
    fetchAds();

    const timelineInterval = setInterval(fetchTimelineEvents, POLL_INTERVAL_TIMELINE);
    const rankingsInterval = setInterval(fetchRankings, POLL_INTERVAL_RANKINGS);
    const adsInterval = setInterval(fetchAds, 5000); // Poll ads every 5 seconds

    return () => {
      clearInterval(timelineInterval);
      clearInterval(rankingsInterval);
      clearInterval(adsInterval);
    };
  }, [fetchTimelineEvents, fetchRankings, fetchAds]);

  // Ad Rotation Logic
  useEffect(() => {
    if (ads.length === 0) return;
    const rotateInterval = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % ads.length);
    }, EVENT_ROTATE_INTERVAL);
    return () => clearInterval(rotateInterval);
  }, [ads.length]);

  const currentAd = ads[currentAdIndex];


  // Countdown Logic (Restored)
  useEffect(() => {
    const updateCountdown = () => {
      if (!phaseData.current_phase?.end_time) return;

      const now = Date.now(); // Using local time since we are mocking phase data
      const diff = phaseData.current_phase.end_time - now;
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

      const total = phaseData.current_phase.end_time - phaseData.current_phase.start_time;
      const elapsed = now - phaseData.current_phase.start_time;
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
  }, [phaseData]);

  const cleanUrl = (url?: string) => {
    if (!url) return "";
    return url.replace(/[`\s]/g, "");
  };

  const formatTime = (timeStr: string) => {
    const date = new Date(timeStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const currentEvent = timelineEvents[currentEventIndex];

  return (
    <div className="flex h-screen w-full flex-col bg-[#050505] text-gray-100 selection:bg-cyan-500/30 overflow-hidden font-sans">
      {/* 顶部广告栏 - 已移除 */}


      <div className="flex flex-1 w-full overflow-hidden">
        {/* Left Panel - Rankings */}
        <div 
          className={`relative flex flex-col border-r border-gray-800 bg-gray-900/30 transition-all duration-500 ease-in-out ${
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
          <div className="flex-1 space-y-2 overflow-auto scrollbar-thin scrollbar-thumb-gray-800">
            {wealthRanking.length === 0 ? (
              <div className="text-center text-gray-500 py-8">暂无数据</div>
            ) : (
              wealthRanking.map((item, idx) => (
                <div
                  key={item.user_id}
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
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-base overflow-hidden">
                    {item.avatar ? <img src={cleanUrl(item.avatar)} alt={item.username} className="w-full h-full object-cover" /> : item.username.charAt(0)}
                  </div>
                  <div className={`flex-1 font-semibold truncate ${idx === 0 ? "text-yellow-500" : ""}`}>{item.username}</div>
                  <div className={`font-mono font-bold ${idx === 0 ? "text-yellow-500" : "text-cyan-400"}`}>
                    {item.score.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="my-3 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30" />

          <div className="mb-4">
            <p className="text-xl font-bold">📈 独具慧眼榜</p>
            <p className="text-sm text-gray-500">投资回报率</p>
          </div>
          <div className="flex-1 space-y-2 overflow-auto scrollbar-thin scrollbar-thumb-gray-800">
            {investmentRanking.length === 0 ? (
              <div className="text-center text-gray-500 py-8">暂无数据</div>
            ) : (
              investmentRanking.map((item, idx) => (
                <div
                  key={item.user_id}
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
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-base overflow-hidden">
                     {item.avatar ? <img src={cleanUrl(item.avatar)} alt={item.username} className="w-full h-full object-cover" /> : item.username.charAt(0)}
                  </div>
                  <div className={`flex-1 font-semibold truncate ${idx === 0 ? "text-yellow-500" : ""}`}>{item.username}</div>
                  <div className={`font-mono font-bold ${idx === 0 ? "text-yellow-500" : "text-cyan-400"}`}>
                    {item.score}%
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Center Panel - Phase & Countdown (Restored) */}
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
        <h2 className="mt-2 text-4xl font-bold">{phaseData.current_phase?.name || "Loading..."}</h2>
        <p className="mt-3 text-lg text-gray-400">{phaseData.current_phase?.description || ""}</p>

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
          <span className="font-semibold text-cyan-400">{phaseData.next_phase?.name || "TBD"}</span>
        </div>

        {/* Red Packet Widget */}
        <RedPacketWidget />

        <div className="absolute bottom-8 left-8">
          <Button variant="secondary" asChild>
            <Link to="/">返回首页</Link>
          </Button>
        </div>
      </div>

      {/* Right Panel - Active Ads (Rotating) */}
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
            {ads.length === 0 ? (
              <div className="flex min-h-[400px] w-full max-w-[280px] items-center justify-center rounded-xl border border-cyan-500/20 bg-gray-900/50 p-6">
                <p className="text-gray-500">暂无广告信息</p>
              </div>
            ) : (
              <>
                <div className="flex min-h-[400px] w-full max-w-[280px] items-center justify-center rounded-xl border border-cyan-500/20 bg-gray-900/50 p-6 shadow-[0_0_15px_rgba(0,240,255,0.3),inset_0_0_15px_rgba(0,240,255,0.1)] relative overflow-hidden">
                   {/* Ad Display */}
                   <div className="absolute top-4 right-4">
                      <span className="text-xs px-2 py-1 rounded-full border border-yellow-500/50 text-yellow-500 bg-yellow-500/10">
                        AD
                      </span>
                   </div>
                   
                   <div className="flex flex-col items-center text-center">
                      {currentAd?.imageUrl ? (
                         <div className="w-full h-48 mb-4 rounded overflow-hidden">
                            <img src={cleanUrl(currentAd.imageUrl)} alt={currentAd.title} className="w-full h-full object-contain" />
                         </div>
                      ) : (
                        <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6 text-4xl border-2 border-yellow-500 text-yellow-500">
                           📢
                        </div>
                      )}
                      
                      <h3 className="text-xl font-bold text-white mb-2 break-words max-w-full">
                        {currentAd?.title}
                      </h3>
                      
                      {currentAd?.weight && (
                        <div className="text-xs text-gray-500 mt-2">
                           Weight: {currentAd.weight}
                        </div>
                      )}
                   </div>
                </div>
                
                <div className="mt-4 flex gap-2 overflow-x-auto max-w-full pb-2 scrollbar-hide justify-center">
                  {ads.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentAdIndex(idx)}
                      className={`h-2 rounded-full transition-all flex-shrink-0 ${idx === currentAdIndex ? "w-6 bg-cyan-400" : "w-2 bg-gray-600"}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mt-auto border-t border-cyan-500/20 pt-4">
            <p className="mb-3 text-center text-xs uppercase tracking-[0.1em] text-gray-500">当前广告</p>
            <div className="flex items-center gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3">
                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-md border border-cyan-500/20 bg-gray-900/50 text-xl`}>
                  📢
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold truncate">{currentAd?.title}</p>
                </div>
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

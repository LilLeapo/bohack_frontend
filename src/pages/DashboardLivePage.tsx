import { useEffect, useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSmartRankings, getRoiRankings, rankingService } from '../lib/api/rankingService';
import { adService } from '../lib/api/adService';
import type { RankingItem } from '../lib/api/rankingService';
import type { Advertisement } from '../types/ad';
import './DashboardLivePage.css';

// 活动日程数据（从SchedulePage迁移）
// 12月26日-28日完整日程
const scheduleData = [
    // 12月26日 (周五)
    { date: "2025-12-26", time: "10:00", title: "CHECK-IN START", desc: "签到开始", status: "past" },
    { date: "2025-12-26", time: "10:00", title: "EQUIPMENT EXHIBITION", desc: "企业设备展 (至16:00)", status: "past" },
    { date: "2025-12-26", time: "13:00", title: "OPENING CEREMONY", desc: "开幕式", status: "past" },
    { date: "2025-12-26", time: "14:00", title: "HACKATHON START", desc: "42小时黑客松编程阶段", status: "past" },
    { date: "2025-12-26", time: "14:40", title: "WORKSHOP", desc: "Workshop (至15:10)", status: "past" },
    { date: "2025-12-26", time: "15:10", title: "CODING TIME", desc: "编程时间", status: "past" },

    // 12月27日 (周六)
    // 全天编程，无特定时间点

    // 12月28日 (周日)
    { date: "2025-12-28", time: "07:00", title: "SUBMISSION DEADLINE", desc: "项目提交通道关闭", status: "future" },
    { date: "2025-12-28", time: "10:00", title: "DEMO EXHIBITION", desc: "项目demo展 (至12:00)", status: "future" },
    { date: "2025-12-28", time: "10:00", title: "PARTNER EXHIBITION", desc: "合作企业展会 (至18:00)", status: "future" },
    { date: "2025-12-28", time: "13:00", title: "PROJECT ROADSHOW", desc: "项目公开路演 (至15:30)", status: "future" },
    { date: "2025-12-28", time: "15:30", title: "CLOSING CEREMONY", desc: "闭幕式暨颁奖仪式", status: "future" },
    { date: "2025-12-28", time: "18:00", title: "AFTER PARTY", desc: "After Party", status: "future" }
];

const DashboardLivePage = () => {
    const navigate = useNavigate();
    const kvUrl = `${import.meta.env.BASE_URL}key_vision.png`;
    // 初始值为空
    const [assetsRankings, setAssetsRankings] = useState<RankingItem[]>([]);
    const [roiRankings, setRoiRankings] = useState<RankingItem[]>([]);
    // 初始状态为空，等待API返回数据
    const [advertisements, setAdvertisements] = useState<any[]>([]);
    const [isLoadingAds, setIsLoadingAds] = useState<boolean>(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [activeAdIndex, setActiveAdIndex] = useState(0);
    const [nextStage, setNextStage] = useState<{ title: string; time: string } | null>(null);
    const [countdown, setCountdown] = useState<string>('');

    const clockRef = useRef<HTMLDivElement>(null);
    const timelineRef = useRef<HTMLDivElement>(null);

    // 处理广告卡片点击跳转
    const handleAdClick = (ad: any) => {
        if (ad.projectUrl) {
            window.open(ad.projectUrl, '_blank', 'noopener,noreferrer');
        }
    };

    // 初始化数据获取
    useEffect(() => {
        const fetchData = async () => {
            try {
                // 获取大亨榜（财富榜）- 使用新的 /api/public/leaderboard 接口
                try {
                    const leaderboardResponse = await rankingService.getLeaderboardData();
                    if (leaderboardResponse.code === 0 && leaderboardResponse.data.team.list.length > 0) {
                        // 将团队排行榜数据转换为 RankingItem 格式
                        const teamRankings: RankingItem[] = leaderboardResponse.data.team.list
                            .slice(0, 15)
                            .map((item) => ({
                                rank: item.rank,
                                name: item.display_name,
                                avatar: item.avatar || '',
                                value: item.balance,
                                trend: 'stable' as const
                            }));
                        if (teamRankings.length > 0) {
                            setAssetsRankings(teamRankings);
                        }
                    }
                } catch (leaderboardError) {
                    console.warn('[DashboardLivePage] 获取大亨榜失败，尝试备用接口:', leaderboardError);
                    // 回退到旧接口
                    const wealthData = await getSmartRankings('wealth', 15);
                    if (wealthData.length > 0) {
                        setAssetsRankings(wealthData);
                    }
                }

                // 获取投资回报率榜（慧眼榜）- 使用新的 /api/public/roi-rankings 接口
                const roiData = await getRoiRankings(15);
                if (roiData.length > 0) {
                    setRoiRankings(roiData);
                }

                // 获取广告/赞助商
                try {
                    const adsResponse = await adService.getCurrentAds();
                    if (adsResponse.data && adsResponse.data.length > 0) {
                        setAdvertisements(adsResponse.data);
                    } else {
                        // API返回为空时
                        console.log('[DashboardLivePage] 广告数据为空');
                        setAdvertisements([]);
                    }
                } catch (adError) {
                    console.error('[DashboardLivePage] 获取广告失败:', adError);
                    setAdvertisements([]);
                } finally {
                    setIsLoadingAds(false);
                }
            } catch (error) {
                console.error('[DashboardLivePage] 数据加载失败，继续使用mock数据:', error);
                // API失败时保持mock数据，不需要再次设置
            }
        };

        fetchData();

        // 每30秒刷新一次排行榜数据
        const refreshInterval = setInterval(fetchData, 30000);

        return () => clearInterval(refreshInterval);
    }, []);

    // Timer & Status Logic (Clock, Glitch, Next Stage, Countdown)
    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setCurrentTime(now);

            // Calculate Current Stage and Countdown to Next
            const nowTime = now.getTime();
            let nextIndex = -1;

            for (let i = 0; i < scheduleData.length; i++) {
                const item = scheduleData[i];
                const eventDate = new Date(`${item.date}T${item.time}:00`);
                const eventTime = eventDate.getTime();

                if (eventTime > nowTime) {
                    nextIndex = i;

                    // Countdown to NEXT stage
                    let diffSeconds = Math.floor((eventTime - nowTime) / 1000);
                    if (diffSeconds < 0) diffSeconds = 0;

                    const hours = Math.floor(diffSeconds / 3600);
                    const minutes = Math.floor((diffSeconds % 3600) / 60);
                    const seconds = diffSeconds % 60;

                    const formattedHours = hours.toString().padStart(2, '0');
                    // If hours > 99, it might break the layout slightly but it's correct data.
                    // Or we could show days if we wanted, but hour format is fine.

                    setCountdown(
                        `${formattedHours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
                    );
                    break;
                }
            }

            if (nextIndex !== -1) {
                // If there is a next stage, the current stage is the one before it
                if (nextIndex > 0) {
                    const currentItem = scheduleData[nextIndex - 1];
                    setNextStage({ title: currentItem.title, time: currentItem.time });
                } else {
                    // Before any event starts
                    setNextStage({ title: "PRE-EVENT", time: "--:--" });
                }
            } else {
                // No next stage found, means we are past the last start time
                // So current stage is the last item
                const lastItem = scheduleData[scheduleData.length - 1];
                setNextStage({ title: lastItem.title, time: lastItem.time });
                setCountdown("00:00:00");
            }

            // Glitch Effect
            if (Math.random() > 0.95 && clockRef.current) {
                clockRef.current.style.textShadow = '2px 2px red, -2px -2px blue';
                setTimeout(() => {
                    if (clockRef.current) {
                        clockRef.current.style.textShadow = '0 0 20px var(--neon-blue)';
                    }
                }, 100);
            }

        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // 广告轮播
    useEffect(() => {
        if (advertisements.length === 0) return;

        const adInterval = setInterval(() => {
            setActiveAdIndex((prev) => (prev + 1) % advertisements.length);
        }, 3500);

        return () => clearInterval(adInterval);
    }, [advertisements.length]);

    // 自动滚动到当前或即将进行的活动
    useEffect(() => {
        if (!timelineRef.current) return;

        // 找到第一个future或active状态的项目
        const firstRelevantIndex = scheduleData.findIndex(
            item => item.status === 'active' || item.status === 'future'
        );

        if (firstRelevantIndex !== -1) {
            // 使用setTimeout确保DOM已完全渲染
            setTimeout(() => {
                if (timelineRef.current) {
                    const timelineItems = timelineRef.current.children;
                    if (timelineItems[firstRelevantIndex]) {
                        const itemElement = timelineItems[firstRelevantIndex] as HTMLElement;
                        // 滚动到该元素，并居中显示
                        itemElement.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center'
                        });
                    }
                }
            }, 500); // 延迟500ms确保页面加载完成
        }
    }, []); // 只在组件挂载时执行一次

    // 使用 useMemo 缓存广告列表，减少不必要的重渲染
    const displayedAds = useMemo(() => {
        return advertisements.slice(0, 10);
    }, [advertisements]);



    // 格式化时间
    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-GB', { hour12: false });
    };

    // 格式化日期
    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
        const day = date.getDate();
        return `${year}-${month}-${day.toString().padStart(2, '0')}`;
    };

    // 渲染排行榜项
    const renderRankItem = (item: RankingItem, index: number, type: 'assets' | 'roi') => {
        // Filter empty items
        if (!item || !item.name || item.value === undefined || item.value === null) {
            return null;
        }

        const displayValue = type === 'assets'
            ? `$${Math.floor(item.value).toLocaleString()}`
            : `+${item.value.toFixed(1)}%`;

        return (
            <div key={`${type}-${index}`} className="rank-item">
                <span className="rank-num">{item.rank}</span>
                <div className="user-info">
                    <div className="avatar"></div>
                    {item.name}
                </div>
                <div className="value-display">{displayValue}</div>
            </div>
        );
    };

    const handleBackToProfile = () => {
        // Assuming useNavigate is available, but wait, it's not imported in the original file I viewed.
        // I need to check imports.
        // Original file imports: import { useEffect, useState, useRef, useMemo } from 'react';
        // I need to add useNavigate.
        window.location.href = '/profile'; // Simple fallback if I don't want to mess with Hook imports in this Replace block, but adding hook is better.
        // Actually, let's look at imports.
    };

    return (
        <div
            className="dashboard-live-page"
            style={
                {
                    ["--kv-bg-image" as any]: `url("${kvUrl}")`,
                } as React.CSSProperties
            }
        >
            {/* 扫描线效果 */}
            <div className="scanlines"></div>

            {/* Back Button */}
            <button
                onClick={() => navigate('/profile')}
                className="absolute top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-white/10 border border-white/10 rounded-lg backdrop-blur-sm transition-all text-sm font-mono text-gray-400 hover:text-white group"
            >
                <span>BACK TO PROFILE</span>
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
            </button>

            {/* 雷达装饰 */}
            <div className="radar-decoration">
                <div className="radar-line"></div>
            </div>

            {/* 主网格布局 */}
            <div className="dashboard-grid">

                {/* 左侧列：排行榜 */}
                <div className="column">
                    {/* 大亨榜（财富榜） */}
                    <div className="panel assets-panel">
                        <div className="panel-header">
                            <span style={{ color: 'var(--neon-gold)' }}>🏆 ASSETS // 团队大亨榜</span>
                        </div>
                        <div className="list-container">
                            <div className="scroll-wrapper">
                                {assetsRankings.map((item, index) => renderRankItem(item, index, 'assets'))}
                                {assetsRankings.map((item, index) => renderRankItem(item, index + assetsRankings.length, 'assets'))}
                            </div>
                        </div>
                    </div>

                    {/* 慧眼榜（ROI榜） */}
                    <div className="panel roi-panel">
                        <div className="panel-header">
                            <span style={{ color: 'var(--neon-green)' }}>📈 ROI // 慧眼榜</span>
                        </div>
                        <div className="list-container">
                            <div className="scroll-wrapper">
                                {roiRankings.map((item, index) => renderRankItem(item, index, 'roi'))}
                                {roiRankings.map((item, index) => renderRankItem(item, index + roiRankings.length, 'roi'))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 中间列：时间轴 */}
                <div className="column">
                    <div className="panel center-panel">
                        {/* 大时钟区域 */}
                        <div className="clock-section">
                            <div className="status-badge">EVENT LIVE STATUS: ACTIVE</div>
                            <div className="big-time" ref={clockRef}>
                                {formatTime(currentTime)}
                            </div>
                            <div className="date-display">{formatDate(currentTime)}</div>
                        </div>

                        {/* 下一阶段显示 */}
                        <div className="next-stage-section">
                            <div className="label">CURRENT STAGE // 当前阶段</div>
                            <div className="stage-title">{nextStage?.title || "LOADING..."}</div>
                            <div className="countdown-display">T-MINUS: {countdown}</div>
                        </div>

                        {/* 流程时间轴 - Simplified or kept as is, but now below the new section */}
                        <div className="timeline-container" ref={timelineRef}>
                            {scheduleData.map((item, index) => (
                                <div key={`${item.time}-${index}`} className={`timeline-item ${item.status}`}>
                                    <div className="timeline-dot"></div>
                                    <div className="t-time">{item.time}</div>
                                    <div className="t-content">
                                        <div className="t-title">{item.title}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 右侧列：赞助商 */}
                <div className="column">
                    <div className="panel right-panel">
                        <div className="panel-header">
                            <span style={{ color: 'var(--premium-gold)' }}>🤝 PARTNERS // 赞助商</span>
                        </div>
                        <div className="ad-grid">
                            {isLoadingAds ? (
                                // Loading 状态
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    color: 'var(--premium-gold)',
                                    fontSize: '0.9rem',
                                    fontFamily: 'Orbitron, monospace'
                                }}>
                                    LOADING PARTNERS...
                                </div>
                            ) : (
                                displayedAds.map((ad, index) => (
                                    <div
                                        key={ad.id}
                                        className={`partner-card ${index === activeAdIndex ? 'active' : ''} ${ad.projectUrl ? 'clickable' : ''}`}
                                        onClick={() => handleAdClick(ad)}
                                        style={{ cursor: ad.projectUrl ? 'pointer' : 'default' }}
                                    >
                                        {/* 左侧：队伍信息 */}
                                        <div className="partner-info">
                                            <div className="partner-name">
                                                {ad.teamName}
                                                {ad.team_id && <span style={{ opacity: 0.6, marginLeft: '8px' }}>#{ad.team_id}</span>}
                                            </div>
                                            <div className="partner-desc">{ad.description}</div>
                                        </div>
                                        {/* 右侧：队伍图片 */}
                                        <div className="partner-image-wrapper">
                                            <img
                                                src={ad.imageUrl}
                                                alt={ad.teamName}
                                                className="partner-image"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default DashboardLivePage;

import { useEffect, useState } from "react";
import Container from "../components/ui/Container";
import { rankingService } from "../lib/api/rankingService";
import type { RankingItem, RankScope } from "../types/api";
import { TrendingUp, Users, User, Trophy, Crown, Medal, Award } from "lucide-react";

const RankingsPage = () => {
  const [teamRankings, setTeamRankings] = useState<RankingItem[]>([]);
  const [userRankings, setUserRankings] = useState<RankingItem[]>([]);
  const [activeTab, setActiveTab] = useState<RankScope>("TEAM");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRankings = async () => {
    setLoading(true);
    try {
      const response = await rankingService.getLeaderboardData();
      if (response.code === 0) {
        setTeamRankings(response.data.team.list);
        setUserRankings(response.data.user.list);
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.message || "获取排行榜失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRankings();
    // 每 30 秒自动刷新一次
    const interval = setInterval(fetchRankings, 30000);
    return () => clearInterval(interval);
  }, []);

  const rankings = activeTab === "TEAM" ? teamRankings : userRankings;
  const scope = activeTab;

  // Render rank badge based on position
  const renderRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-[0_0_12px_rgba(250,204,21,0.4)]">
          <Crown className="h-5 w-5 text-black" />
        </div>
      );
    } else if (rank === 2) {
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-gray-300 to-gray-400 shadow-[0_0_12px_rgba(156,163,175,0.3)]">
          <Medal className="h-5 w-5 text-black" />
        </div>
      );
    } else if (rank === 3) {
      return (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-700 shadow-[0_0_12px_rgba(217,119,6,0.3)]">
          <Award className="h-5 w-5 text-black" />
        </div>
      );
    }
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 border border-white/10">
        <span className="text-lg font-bold text-neutral-400">{rank}</span>
      </div>
    );
  };

  return (
    <section data-scroll-section className="noise-texture pt-32 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 min-h-screen">
      <Container>
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mb-6 flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Trophy className="h-8 w-8 text-blue-400" />
            </div>
          </div>
          <span className="section-label inline-block mb-4">Leaderboard</span>
          <h1 className="gradient-title text-3xl font-extrabold sm:text-4xl mb-4">
            资产排行榜
          </h1>
          <p className="text-lead max-w-2xl mx-auto">
            查看个人或团队的 BK 资产排名，实时更新
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center mb-10">
          <div className="glass-premium rounded-xl p-1.5 border border-white/10 inline-flex gap-1">
            <button
              onClick={() => setActiveTab("TEAM")}
              className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center gap-2 ${activeTab === "TEAM"
                  ? "bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.2)]"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
            >
              <Users className="h-4 w-4" />
              团队排行榜
            </button>
            <button
              onClick={() => setActiveTab("USER")}
              className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center gap-2 ${activeTab === "USER"
                  ? "bg-purple-500/20 text-purple-400 border border-purple-500/30 shadow-[0_0_12px_rgba(168,85,247,0.2)]"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
            >
              <User className="h-4 w-4" />
              个人排行榜
            </button>
          </div>
        </div>

        {/* Content */}
        {loading && rankings.length === 0 ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          </div>
        ) : error ? (
          <div className="max-w-2xl mx-auto glass-premium rounded-2xl p-8 border border-red-500/20 text-center">
            <p className="text-red-400">{error}</p>
          </div>
        ) : rankings.length === 0 ? (
          <div className="max-w-2xl mx-auto glass-premium rounded-2xl p-12 border border-white/10 text-center">
            <p className="text-neutral-400 italic">暂无排名数据</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-3">
            {rankings.map((item) => (
              <div
                key={item.owner_id}
                className={`glass-premium rounded-2xl p-5 border transition-all duration-300 hover:border-white/20 ${item.rank <= 3
                    ? "border-blue-500/20 bg-gradient-to-r from-blue-500/5 to-transparent"
                    : "border-white/10"
                  }`}
              >
                <div className="flex items-center gap-4">
                  {/* Rank Badge */}
                  {renderRankBadge(item.rank)}

                  {/* Avatar */}
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/10 overflow-hidden">
                    {item.avatar ? (
                      <img src={item.avatar} alt={item.display_name} className="h-full w-full object-cover" />
                    ) : (
                      scope === "USER" ? <User className="h-6 w-6 text-neutral-400" /> : <Users className="h-6 w-6 text-neutral-400" />
                    )}
                  </div>

                  {/* Name and Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white truncate">{item.display_name}</span>
                      {scope === "USER" && item.role && (
                        <span className={`px-2 py-0.5 rounded text-xs font-medium shrink-0 ${item.role === 'contestant'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          }`}>
                          {item.role === 'contestant' ? '参赛者' : item.role === 'experiencer' ? '体验者' : item.role}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-neutral-500 mt-1">
                      #{item.owner_id}
                    </p>
                  </div>

                  {/* Balance */}
                  <div className="text-right">
                    <p className="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-1">
                      BK 余额
                    </p>
                    <p className={`text-xl font-bold font-mono ${item.rank === 1 ? "text-yellow-400" :
                        item.rank === 2 ? "text-gray-300" :
                          item.rank === 3 ? "text-amber-500" :
                            "text-blue-400"
                      }`}>
                      {item.balance.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Rules Card */}
        <div className="max-w-3xl mx-auto mt-12">
          <div className="glass-premium rounded-2xl p-6 border border-white/10">
            <h3 className="flex items-center gap-3 text-lg font-semibold text-white mb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-blue-400" />
              </div>
              排名规则
            </h3>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                资产排名实时更新，同余额情况下，先达到该余额的{scope === "USER" ? "选手" : "团队"}排名靠前。
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                当前查看：{scope === "USER" ? "个人资产排行榜" : "团队资产排行榜"}。
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                可以随时切换查看个人或团队的排行榜。
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default RankingsPage;

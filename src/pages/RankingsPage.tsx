import { useEffect, useState } from "react";
import Container from "../components/ui/Container";
import { rankingService } from "../lib/api/rankingService";
import type { RankingItem, RankScope } from "../types/api";
import { TrendingUp, Users, User, Trophy } from "lucide-react";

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

  return (
    <div className="min-h-screen bg-bg-primary py-24 sm:py-32">
      <Container>
        <header className="mb-12 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent-purple/10">
            <Trophy className="h-8 w-8 text-accent-purple" />
          </div>
          <h1 className="text-4xl font-extrabold text-text-head sm:text-5xl">
            资产排行榜
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-text-body">
            查看个人或团队的 BK 资产排名，实时更新。
          </p>
          
          {/* 切换标签 */}
          <div className="mt-6 flex gap-2 rounded-lg bg-bg-secondary p-1">
            <button
              onClick={() => setActiveTab("TEAM")}
              className={`px-6 py-2 rounded-md font-semibold transition-all ${
                activeTab === "TEAM"
                  ? "bg-accent-purple text-white"
                  : "text-text-muted hover:text-text-head"
              }`}
            >
              <Users className="inline-block h-4 w-4 mr-2" />
              团队排行榜
            </button>
            <button
              onClick={() => setActiveTab("USER")}
              className={`px-6 py-2 rounded-md font-semibold transition-all ${
                activeTab === "USER"
                  ? "bg-accent-purple text-white"
                  : "text-text-muted hover:text-text-head"
              }`}
            >
              <User className="inline-block h-4 w-4 mr-2" />
              个人排行榜
            </button>
          </div>
        </header>

        {loading && rankings.length === 0 ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent-purple border-t-transparent"></div>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-6 text-center text-red-500">
            {error}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border-main bg-bg-surface shadow-xl">
            {/* 表头 */}
            <div className="grid grid-cols-[80px_1fr_120px] bg-bg-secondary p-4 text-xs font-bold uppercase tracking-wider text-text-muted sm:grid-cols-[100px_1fr_180px_120px]">
              <div className="text-center">排名</div>
              <div>{scope === "USER" ? "用户" : "团队"}</div>
              <div className="hidden sm:block">ID</div>
              <div className="text-right">BK 余额</div>
            </div>

            {/* 列表 */}
            <div className="divide-y divide-border-main">
              {rankings.map((item) => (
                <div 
                  key={item.owner_id} 
                  className={`grid grid-cols-[80px_1fr_120px] items-center p-4 transition-colors hover:bg-white/5 sm:grid-cols-[100px_1fr_180px_120px] ${
                    item.rank <= 3 ? "bg-accent-purple/5" : ""
                  }`}
                >
                  <div className="flex justify-center">
                    {item.rank === 1 ? (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-500 text-black font-bold">1</div>
                    ) : item.rank === 2 ? (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-300 text-black font-bold">2</div>
                    ) : item.rank === 3 ? (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-600 text-black font-bold">3</div>
                    ) : (
                      <span className="text-lg font-medium text-text-muted">{item.rank}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg-secondary overflow-hidden">
                      {item.avatar ? (
                        <img src={item.avatar} alt={item.display_name} className="h-full w-full object-cover" />
                      ) : (
                        scope === "USER" ? <User className="h-5 w-5 text-text-muted" /> : <Users className="h-5 w-5 text-text-muted" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="font-semibold text-text-head truncate">{item.display_name}</span>
                      {scope === "USER" && item.role && (
                        <span className={`px-2 py-0.5 rounded text-xs font-medium shrink-0 ${
                          item.role === 'contestant' 
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                            : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        }`}>
                          {item.role === 'contestant' ? '参赛者' : item.role === 'experiencer' ? '体验者' : item.role}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="hidden text-sm text-text-muted sm:block font-mono">
                    #{item.owner_id}
                  </div>
                  <div className="text-right font-mono text-lg font-bold text-accent-purple">
                    {item.balance.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
            
            {rankings.length === 0 && (
              <div className="p-12 text-center text-text-muted italic">
                暂无排名数据
              </div>
            )}
          </div>
        )}

        <div className="mt-12 rounded-lg bg-bg-secondary p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-text-head">
            <TrendingUp className="h-5 w-5 text-accent-purple" />
            排名规则
          </h3>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-text-body">
            <li>资产排名实时更新，同余额情况下，先达到该余额的{scope === "USER" ? "选手" : "团队"}排名靠前。</li>
            <li>当前查看：{scope === "USER" ? "个人资产排行榜" : "团队资产排行榜"}。</li>
            <li>可以随时切换查看个人或团队的排行榜。</li>
          </ul>
        </div>
      </Container>
    </div>
  );
};

export default RankingsPage;


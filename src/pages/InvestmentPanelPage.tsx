import { useEffect, useState } from "react";
import Container from "../components/ui/Container";
import { investmentService } from "../lib/api/investmentService";
import type { InvestmentPanelItem, MarketStats } from "../types/api";
import { LineChart, TrendingUp, BarChart3, Activity, Wallet } from "lucide-react";
import Button from "../components/ui/Button";

const InvestmentPanelPage = () => {
  const [items, setItems] = useState<InvestmentPanelItem[]>([]);
  const [stats, setStats] = useState<MarketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [panelRes, statsRes] = await Promise.all([
        investmentService.getInvestmentPanel(),
        investmentService.getMarketStats()
      ]);

      if (panelRes.code === 0) setItems(panelRes.data);
      if (statsRes.code === 0) setStats(statsRes.data);
    } catch (err: any) {
      setError(err.message || "获取投资数据失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // 10秒刷新一次
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-bg-primary py-24 sm:py-32">
      <Container>
        <header className="mb-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-4">
              <span className="section-label">Investment Market</span>
              <h1 className="text-4xl font-extrabold text-text-head sm:text-5xl">
                投资面板 <span className="text-accent-purple">Beta</span>
              </h1>
              <p className="max-w-2xl text-lg text-text-body">
                基于项目进度的动态经济系统。支持项目方上报进度，投资者根据预期价值进行股票交易。
              </p>
            </div>
            
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => fetchData()}>
                刷新市场
              </Button>
            </div>
          </div>
        </header>

        {/* 市场概览 */}
        <section className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="stat-card p-6 rounded-xl border border-border-main bg-bg-surface">
            <div className="flex items-center gap-3 text-text-muted mb-4">
              <Activity className="h-5 w-5" />
              <span className="text-xs uppercase tracking-wider font-bold">全场总估值</span>
            </div>
            <div className="text-3xl font-mono font-bold text-text-head">
              {stats?.total_valuation.toLocaleString()} <span className="text-sm font-normal text-text-muted">BK</span>
            </div>
          </div>
          
          <div className="stat-card p-6 rounded-xl border border-border-main bg-bg-surface">
            <div className="flex items-center gap-3 text-text-muted mb-4">
              <Wallet className="h-5 w-5" />
              <span className="text-xs uppercase tracking-wider font-bold">累计投资额</span>
            </div>
            <div className="text-3xl font-mono font-bold text-accent-purple">
              {stats?.total_invested.toLocaleString()} <span className="text-sm font-normal text-text-muted">BK</span>
            </div>
          </div>

          <div className="stat-card p-6 rounded-xl border border-border-main bg-bg-surface">
            <div className="flex items-center gap-3 text-text-muted mb-4">
              <TrendingUp className="h-5 w-5" />
              <span className="text-xs uppercase tracking-wider font-bold">平均完成进度</span>
            </div>
            <div className="text-3xl font-mono font-bold text-green-500">
              {stats?.avg_progress}%
            </div>
          </div>

          <div className="stat-card p-6 rounded-xl border border-border-main bg-bg-surface">
            <div className="flex items-center gap-3 text-text-muted mb-4">
              <BarChart3 className="h-5 w-5" />
              <span className="text-xs uppercase tracking-wider font-bold">活跃项目</span>
            </div>
            <div className="text-3xl font-mono font-bold text-text-head">
              {stats?.total_projects}
            </div>
          </div>
        </section>

        {loading && items.length === 0 ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent-purple border-t-transparent"></div>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-6 text-center text-red-500">
            {error}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div 
                key={item.project_id} 
                className="group relative flex flex-col overflow-hidden rounded-xl border border-border-main bg-bg-surface transition-all hover:-translate-y-1 hover:border-accent-purple/50 hover:shadow-2xl hover:shadow-accent-purple/10"
              >
                {/* 顶部：进度条 */}
                <div className="h-1 w-full bg-bg-secondary">
                  <div 
                    className="h-full bg-accent-purple transition-all duration-500" 
                    style={{ width: `${item.progress_percent}%` }}
                  ></div>
                </div>

                <div className="p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-text-head group-hover:text-accent-purple transition-colors">
                        {item.project_title}
                      </h3>
                      <p className="mt-1 text-sm text-text-muted">
                        by {item.team_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold uppercase tracking-wider text-text-muted">最新股价</div>
                      <div className="text-xl font-mono font-bold text-accent-purple">
                        {item.stock_price.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-border-main/50">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-text-muted tracking-widest">当前进度</div>
                      <div className="text-lg font-mono font-bold text-text-head">{item.progress_percent}%</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-text-muted tracking-widest">当前估值</div>
                      <div className="text-lg font-mono font-bold text-text-head">{item.current_valuation.toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      <div className="h-8 w-8 rounded-full border-2 border-bg-surface bg-bg-secondary overflow-hidden">
                        {item.avatar ? (
                          <img src={item.avatar} alt={item.team_name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] font-bold">
                            {item.team_name.charAt(0)}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <Button 
                      variant="primary" 
                      className="text-xs py-2 px-4 h-auto"
                      onClick={() => window.location.href = `/investment/projects/${item.project_id}`}
                    >
                      去投资交易 →
                    </Button>
                  </div>
                </div>
                
                {item.last_progress_update && (
                  <div className="bg-bg-secondary/50 px-6 py-2 text-[10px] text-text-muted flex justify-between">
                    <span>最后更新时间</span>
                    <span>{new Date(item.last_progress_update).toLocaleString()}</span>
                  </div>
                )}
              </div>
            ))}
            
            {items.length === 0 && (
              <div className="col-span-full py-24 text-center">
                <p className="text-text-muted italic">暂无上报进度的项目，快去提交你的项目吧！</p>
              </div>
            )}
          </div>
        )}

        <div className="mt-20 grid gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-text-head">极简股价机制</h2>
            <div className="space-y-4 rounded-xl border border-border-main bg-bg-surface p-8">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent-purple/10 text-xl font-bold text-accent-purple">1</div>
                <div>
                  <h4 className="font-bold text-text-head">项目价值由你决定</h4>
                  <p className="text-sm text-text-body">股价 = (基础估值 + 累计投资) × 进度系数。拉到的投资越多，基础估值越高。</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-500/10 text-xl font-bold text-green-500">2</div>
                <div>
                  <h4 className="font-bold text-text-head">真实进度锚定</h4>
                  <p className="text-sm text-text-body">选手自报进度作为早期参考，中期路演和最终评审将由评委进行权威校准，挤出“泡沫”。</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/10 text-xl font-bold text-blue-500">3</div>
                <div>
                  <h4 className="font-bold text-text-head">自由买卖交易</h4>
                  <p className="text-sm text-text-body">基于价格优先、时间优先的原则，在市场中通过下单进行股份买卖，实现财富增值。</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-text-head">近期成交快报</h2>
            <div className="rounded-xl border border-border-main bg-bg-surface overflow-hidden">
               {/* 这是一个占位，实际可能需要获取全局成交记录 */}
               <div className="p-12 text-center text-text-muted italic">
                 实时交易流正在接入中...
               </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default InvestmentPanelPage;


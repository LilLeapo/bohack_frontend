import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { investmentService } from "../lib/api/investmentService";
import type { PublicStockPrice, MarketStats, StockHolding } from "../types/api";
import "./InvestmentPanelPage.css";

// 持仓盈亏数据类型
interface HoldingWithProfit extends StockHolding {
  profit_amount: number;
  profit_percent: number;
  total_cost: number;
}

// ========== SVG Icons ==========
const ActivityIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

const WalletIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
);

const TrendingUpIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

const BarChartIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const RefreshIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);

// ========== 投资面板页面组件 ==========
const InvestmentPanelPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'market' | 'portfolio'>('market');
  const [items, setItems] = useState<PublicStockPrice[]>([]);
  const [stats, setStats] = useState<MarketStats | null>(null);
  const [holdings, setHoldings] = useState<HoldingWithProfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 持仓总计统计
  const totalMarketValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
  const totalCost = holdings.reduce((sum, h) => sum + h.total_cost, 0);
  const totalProfit = totalMarketValue - totalCost;
  const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

  const fetchData = async () => {
    try {
      setError(null);
      const [panelRes, statsRes, holdingsRes] = await Promise.all([
        investmentService.getPublicStockPrices(),
        investmentService.getMarketStats(),
        investmentService.getMyHoldings()
      ]);

      if (panelRes.code === 0) setItems(panelRes.data);
      if (statsRes.code === 0) setStats(statsRes.data);

      if (holdingsRes.code === 0) {
        // 计算每个持仓的盈亏
        const holdingsWithProfit: HoldingWithProfit[] = holdingsRes.data.map((holding) => {
          const total_cost = holding.quantity * holding.avg_cost;
          const profit_amount = holding.market_value - total_cost;
          const profit_percent = holding.avg_cost > 0 ? ((holding.current_price - holding.avg_cost) / holding.avg_cost) * 100 : 0;

          return {
            ...holding,
            profit_amount,
            profit_percent,
            total_cost
          };
        });
        setHoldings(holdingsWithProfit);
      }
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

  const handleNavigateToProject = (projectId: number) => {
    navigate(`/investment/projects/${projectId}`);
  };

  return (
    <div className="investment-page">
      {/* 背景效果 */}
      <div className="invest-noise-overlay"></div>
      <div className="invest-gradient-overlay"></div>
      <div className="invest-glow invest-glow-purple"></div>
      <div className="invest-glow invest-glow-blue"></div>

      {/* 主内容 */}
      <div className="invest-container">
        {/* 页头 */}
        <header className="invest-header">
          <div className="invest-header-actions">
            <div>
              <div className="invest-header-status">
                <div className="invest-status-dot">
                  <span className="invest-status-ping"></span>
                  <span className="invest-status-core"></span>
                </div>
                <span className="invest-status-text">Investment Market</span>
              </div>
              <h1 className="invest-title">
                投资面板 <span className="invest-title-accent">Beta</span>
              </h1>
              <p className="invest-subtitle">
                基于项目进度的动态经济系统。支持项目方上报进度，投资者根据预期价值进行股票交易。
              </p>
            </div>
            <button className="invest-btn-refresh" onClick={() => fetchData()}>
              <RefreshIcon />
              <span>刷新市场</span>
            </button>
          </div>
        </header>

        {/* Tab 切换 */}
        <div className="invest-tabs">
          <button
            className={`invest-tab ${activeTab === 'market' ? 'active' : ''}`}
            onClick={() => setActiveTab('market')}
          >
            <BarChartIcon />
            <span>市场面板</span>
            <span className="invest-tab-count">{items.length}</span>
          </button>
          <button
            className={`invest-tab ${activeTab === 'portfolio' ? 'active' : ''}`}
            onClick={() => setActiveTab('portfolio')}
          >
            <WalletIcon />
            <span>我的持仓</span>
            <span className="invest-tab-count">{holdings.length}</span>
          </button>
        </div>

        {/* 根据 Tab 显示不同内容 */}
        {activeTab === 'market' ? (
          <>
            {/* 市场概览 */}
            <div className="invest-stats-grid">
              <div className="glass-premium invest-stat-card">
                <div className="invest-stat-header">
                  <ActivityIcon />
                  <span className="invest-stat-label">全场总估值</span>
                </div>
                <div className="invest-stat-value">
                  {stats?.total_valuation.toLocaleString() ?? '--'}
                  <span className="invest-stat-unit">BK</span>
                </div>
              </div>

              <div className="glass-premium invest-stat-card">
                <div className="invest-stat-header">
                  <WalletIcon />
                  <span className="invest-stat-label">累计投资额</span>
                </div>
                <div className="invest-stat-value invest-stat-value-purple">
                  {stats?.total_invested.toLocaleString() ?? '--'}
                  <span className="invest-stat-unit">BK</span>
                </div>
              </div>

              <div className="glass-premium invest-stat-card">
                <div className="invest-stat-header">
                  <TrendingUpIcon />
                  <span className="invest-stat-label">平均完成进度</span>
                </div>
                <div className="invest-stat-value invest-stat-value-green">
                  {stats?.avg_progress ?? '--'}%
                </div>
              </div>

              <div
                className="glass-premium invest-stat-card"
                onClick={() => stats?.top_project && handleNavigateToProject(stats.top_project.project_id)}
                style={{ cursor: stats?.top_project ? 'pointer' : 'default' }}
              >
                <div className="invest-stat-header">
                  <BarChartIcon />
                  <span className="invest-stat-label">最高市值项目</span>
                </div>
                <div className="invest-stat-value" style={{
                  fontSize: stats?.top_project?.title && stats.top_project.title.length > 6 ? '1.25rem' : '1.5rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {stats?.top_project?.title ?? (stats?.total_projects ? `${stats.total_projects} Projects` : '--')}
                </div>
                {stats?.top_project && (
                  <div className="invest-stat-unit" style={{ color: '#c084fc' }}>
                    {stats.top_project.valuation.toLocaleString()} BK
                  </div>
                )}
              </div>
            </div>

            {/* 项目列表 */}
            {loading && items.length === 0 ? (
              <div className="invest-loading">
                <div className="invest-spinner"></div>
              </div>
            ) : error ? (
              <div className="invest-error">{error}</div>
            ) : (
              <div className="invest-projects-grid">
                {items.map((item) => (
                  <div key={item.project_id} className="glass-premium invest-project-card">
                    {/* 顶部进度条 */}
                    <div className="invest-progress-bar">
                      <div
                        className="invest-progress-fill"
                        style={{ width: `${item.progress_percent}%` }}
                      ></div>
                    </div>

                    {/* 卡片内容 */}
                    <div className="invest-project-content">
                      <div className="invest-project-header">
                        <div>
                          <h3 className="invest-project-title">{item.project_title}</h3>
                          <p className="invest-project-team">by {item.team_name}</p>
                        </div>
                        <div className="invest-project-price-block">
                          <div className="invest-project-price-label">最新股价</div>
                          <div className="invest-project-price">{item.current_price.toFixed(2)}</div>
                        </div>
                      </div>

                      <div className="invest-project-data">
                        <div>
                          <div className="invest-data-item-label">潜力系数</div>
                          <div className="invest-data-item-value">{item.pricing_params.progress_coefficient.toFixed(2)}</div>
                        </div>
                        <div>
                          <div className="invest-data-item-label">已售份额</div>
                          <div className="invest-data-item-value">{item.total_shares_sold.toLocaleString()}</div>
                        </div>
                      </div>

                      <div className="invest-project-footer">
                        <div className="invest-project-avatar">
                          {item.team_name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          {item.repo_url && (
                            <a
                              href={item.repo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="invest-btn-github"
                              title="View Source"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                              </svg>
                            </a>
                          )}
                          <button
                            className="invest-btn-trade"
                            onClick={() => handleNavigateToProject(item.project_id)}
                          >
                            <span>去投资交易</span>
                            <ArrowRightIcon />
                          </button>
                        </div>
                      </div>

                      {/* 更新时间 */}
                      {item.last_updated && (
                        <div className="invest-project-update">
                          <span>最后更新时间</span>
                          <span>{new Date(item.last_updated).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="invest-empty">
                    <p className="invest-empty-text">暂无上报进度的项目，快去提交你的项目吧！</p>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            {/* 持仓统计 */}
            {!loading && holdings.length > 0 && (
              <div className="invest-stats-grid">
                <div className="glass-premium invest-stat-card">
                  <div className="invest-stat-header">
                    <WalletIcon />
                    <span className="invest-stat-label">总市值</span>
                  </div>
                  <div className="invest-stat-value">
                    {totalMarketValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    <span className="invest-stat-unit">BK</span>
                  </div>
                </div>

                <div className="glass-premium invest-stat-card">
                  <div className="invest-stat-header">
                    <WalletIcon />
                    <span className="invest-stat-label">总成本</span>
                  </div>
                  <div className="invest-stat-value">
                    {totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    <span className="invest-stat-unit">BK</span>
                  </div>
                </div>

                <div className="glass-premium invest-stat-card">
                  <div className="invest-stat-header">
                    {totalProfit >= 0 ? <TrendingUpIcon /> : <TrendingUpIcon />}
                    <span className="invest-stat-label">总收益</span>
                  </div>
                  <div className={`invest-stat-value ${totalProfit >= 0 ? 'invest-stat-value-green' : 'invest-stat-value-red'}`}>
                    {totalProfit >= 0 ? '+' : ''}{totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    <span className="invest-stat-unit">
                      ({totalProfit >= 0 ? '+' : ''}{totalProfitPercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 持仓列表 */}
            {loading && holdings.length === 0 ? (
              <div className="invest-loading">
                <div className="invest-spinner"></div>
              </div>
            ) : holdings.length === 0 ? (
              <div className="invest-empty">
                <p className="invest-empty-text">您还没有任何持仓</p>
                <button className="invest-btn-refresh" onClick={() => setActiveTab('market')}>
                  <BarChartIcon />
                  <span>查看市场</span>
                </button>
              </div>
            ) : (
              <div className="invest-projects-grid">
                {holdings.map((holding) => (
                  <div
                    key={holding.project_id}
                    className="glass-premium invest-project-card invest-holding-card"
                    onClick={() => handleNavigateToProject(holding.project_id)}
                  >
                    {/* 盈亏指示条 */}
                    <div className="invest-progress-bar invest-profit-bar">
                      <div
                        className={`invest-progress-fill ${holding.profit_amount >= 0 ? 'profit' : 'loss'}`}
                        style={{ width: `${Math.min(Math.abs(holding.profit_percent), 100)}%` }}
                      ></div>
                    </div>

                    {/* 卡片内容 */}
                    <div className="invest-project-content">
                      <div className="invest-project-header">
                        <div>
                          <h3 className="invest-project-title">{holding.project_title}</h3>
                        </div>
                        <div className={`invest-holding-badge ${holding.profit_amount >= 0 ? 'profit' : 'loss'}`}>
                          {holding.profit_amount >= 0 ? '+' : ''}{holding.profit_percent.toFixed(2)}%
                        </div>
                      </div>

                      <div className="invest-project-data">
                        <div>
                          <div className="invest-data-item-label">持仓数量</div>
                          <div className="invest-data-item-value">{holding.quantity.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="invest-data-item-label">当前价格</div>
                          <div className="invest-data-item-value">{holding.current_price.toFixed(2)}</div>
                        </div>
                        <div>
                          <div className="invest-data-item-label">平均成本</div>
                          <div className="invest-data-item-value">{holding.avg_cost.toFixed(2)}</div>
                        </div>
                        <div>
                          <div className="invest-data-item-label">市值</div>
                          <div className="invest-data-item-value">{holding.market_value.toFixed(2)}</div>
                        </div>
                      </div>

                      <div className="invest-project-footer">
                        <div className={`invest-profit-amount ${holding.profit_amount >= 0 ? 'profit' : 'loss'}`}>
                          {holding.profit_amount >= 0 ? '+' : ''}{holding.profit_amount.toFixed(2)} BK
                        </div>
                        {holding.repo_url && (
                          <a
                            href={holding.repo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="invest-btn-github"
                            title="View Source"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default InvestmentPanelPage;

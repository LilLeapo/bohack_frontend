import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { investmentService } from "../lib/api/investmentService";
import type { InvestmentPanelItem, MarketStats } from "../types/api";
import "./InvestmentPanelPage.css";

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

          <div className="glass-premium invest-stat-card">
            <div className="invest-stat-header">
              <BarChartIcon />
              <span className="invest-stat-label">活跃项目</span>
            </div>
            <div className="invest-stat-value">
              {stats?.total_projects ?? '--'}
            </div>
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
                      <div className="invest-project-price">{item.stock_price.toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="invest-project-data">
                    <div>
                      <div className="invest-data-item-label">当前进度</div>
                      <div className="invest-data-item-value">{item.progress_percent}%</div>
                    </div>
                    <div>
                      <div className="invest-data-item-label">当前估值</div>
                      <div className="invest-data-item-value">{item.current_valuation.toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="invest-project-footer">
                    <div className="invest-project-avatar">
                      {item.avatar ? (
                        <img src={item.avatar} alt={item.team_name} />
                      ) : (
                        item.team_name.charAt(0).toUpperCase()
                      )}
                    </div>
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
                {item.last_progress_update && (
                  <div className="invest-project-update">
                    <span>最后更新时间</span>
                    <span>{new Date(item.last_progress_update).toLocaleString()}</span>
                  </div>
                )}
              </div>
            ))}

            {items.length === 0 && (
              <div className="invest-empty">
                <p className="invest-empty-text">暂无上报进度的项目，快去提交你的项目吧！</p>
              </div>
            )}
          </div>
        )}

        {/* 底部说明区 */}
        <div className="invest-bottom-grid">
          <div>
            <h2 className="invest-section-title">极简股价机制</h2>
            <div className="glass-premium invest-rules-card">
              <div className="invest-rule-item">
                <div className="invest-rule-number invest-rule-number-purple">1</div>
                <div className="invest-rule-content">
                  <h4>项目价值由你决定</h4>
                  <p>股价 = (基础估值 + 累计投资) × 进度系数。拉到的投资越多，基础估值越高。</p>
                </div>
              </div>
              <div className="invest-rule-item">
                <div className="invest-rule-number invest-rule-number-green">2</div>
                <div className="invest-rule-content">
                  <h4>真实进度锚定</h4>
                  <p>选手自报进度作为早期参考，中期路演和最终评审将由评委进行权威校准，挤出"泡沫"。</p>
                </div>
              </div>
              <div className="invest-rule-item">
                <div className="invest-rule-number invest-rule-number-blue">3</div>
                <div className="invest-rule-content">
                  <h4>自由买卖交易</h4>
                  <p>基于价格优先、时间优先的原则，在市场中通过下单进行股份买卖，实现财富增值。</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="invest-section-title">近期成交快报</h2>
            <div className="glass-premium invest-trades-card">
              <div className="invest-trades-placeholder">
                实时交易流正在接入中...
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestmentPanelPage;

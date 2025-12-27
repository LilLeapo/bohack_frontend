import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { investmentService } from "../lib/api/investmentService";
import type { StockHolding } from "../types/api";
import "./PortfolioPage.css";

// ========== SVG Icons ==========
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

const TrendingDownIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
    </svg>
);

const RefreshIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
);

// 计算持仓盈亏
interface HoldingWithProfit extends StockHolding {
    profit_amount: number;
    profit_percent: number;
    total_cost: number;
}

const PortfolioPage = () => {
    const navigate = useNavigate();
    const [holdings, setHoldings] = useState<HoldingWithProfit[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 总计统计
    const totalMarketValue = holdings.reduce((sum, h) => sum + h.market_value, 0);
    const totalCost = holdings.reduce((sum, h) => sum + h.total_cost, 0);
    const totalProfit = totalMarketValue - totalCost;
    const totalProfitPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

    const fetchData = async () => {
        try {
            setError(null);
            const response = await investmentService.getMyHoldings();

            if (response.code === 0) {
                // 计算每个持仓的盈亏
                const holdingsWithProfit: HoldingWithProfit[] = response.data.map((holding) => {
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
            } else {
                setError(response.message || "获取持仓数据失败");
            }
        } catch (err: any) {
            setError(err.message || "网络错误，请稍后重试");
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
        <div className="portfolio-page">
            {/* 背景效果 */}
            <div className="portfolio-noise-overlay"></div>
            <div className="portfolio-gradient-overlay"></div>
            <div className="portfolio-glow portfolio-glow-purple"></div>
            <div className="portfolio-glow portfolio-glow-green"></div>

            {/* 主内容 */}
            <div className="portfolio-container">
                {/* 页头 */}
                <header className="portfolio-header">
                    <div className="portfolio-header-actions">
                        <div>
                            <div className="portfolio-header-status">
                                <div className="portfolio-status-dot">
                                    <span className="portfolio-status-ping"></span>
                                    <span className="portfolio-status-core"></span>
                                </div>
                                <span className="portfolio-status-text">My Portfolio</span>
                            </div>
                            <h1 className="portfolio-title">
                                我的持仓 <span className="portfolio-title-accent">Portfolio</span>
                            </h1>
                            <p className="portfolio-subtitle">
                                实时查看您的股票持仓情况，包括成本、市值和盈亏分析。
                            </p>
                        </div>
                        <button className="portfolio-btn-refresh" onClick={() => fetchData()}>
                            <RefreshIcon />
                            <span>刷新数据</span>
                        </button>
                    </div>
                </header>

                {/* 总计统计 */}
                {!loading && holdings.length > 0 && (
                    <div className="portfolio-stats-grid">
                        <div className="glass-premium portfolio-stat-card">
                            <div className="portfolio-stat-header">
                                <WalletIcon />
                                <span className="portfolio-stat-label">总市值</span>
                            </div>
                            <div className="portfolio-stat-value">
                                {totalMarketValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                <span className="portfolio-stat-unit">BK</span>
                            </div>
                        </div>

                        <div className="glass-premium portfolio-stat-card">
                            <div className="portfolio-stat-header">
                                <WalletIcon />
                                <span className="portfolio-stat-label">总成本</span>
                            </div>
                            <div className="portfolio-stat-value">
                                {totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                <span className="portfolio-stat-unit">BK</span>
                            </div>
                        </div>

                        <div className="glass-premium portfolio-stat-card">
                            <div className="portfolio-stat-header">
                                {totalProfit >= 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                                <span className="portfolio-stat-label">总收益</span>
                            </div>
                            <div className={`portfolio-stat-value ${totalProfit >= 0 ? 'portfolio-stat-value-green' : 'portfolio-stat-value-red'}`}>
                                {totalProfit >= 0 ? '+' : ''}{totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                <span className="portfolio-stat-unit">
                                    ({totalProfit >= 0 ? '+' : ''}{totalProfitPercent.toFixed(2)}%)
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* 持仓列表 */}
                {loading && holdings.length === 0 ? (
                    <div className="portfolio-loading">
                        <div className="portfolio-spinner"></div>
                    </div>
                ) : error ? (
                    <div className="portfolio-error">{error}</div>
                ) : holdings.length === 0 ? (
                    <div className="portfolio-empty">
                        <p className="portfolio-empty-text">您还没有任何持仓</p>
                        <a href="/investment" className="portfolio-btn-invest">
                            前往投资面板
                        </a>
                    </div>
                ) : (
                    <div className="portfolio-holdings-grid">
                        {holdings.map((holding) => (
                            <div
                                key={holding.project_id}
                                className="glass-premium portfolio-holding-card"
                                onClick={() => handleNavigateToProject(holding.project_id)}
                            >
                                {/* 盈亏指示条 */}
                                <div className="portfolio-profit-bar">
                                    <div
                                        className={`portfolio-profit-bar-fill ${holding.profit_amount >= 0 ? 'profit' : 'loss'}`}
                                        style={{ width: `${Math.min(Math.abs(holding.profit_percent), 100)}%` }}
                                    ></div>
                                </div>

                                {/* 卡片内容 */}
                                <div className="portfolio-holding-content">
                                    <div className="portfolio-holding-header">
                                        <h3 className="portfolio-holding-title">{holding.project_title}</h3>
                                        <div className={`portfolio-holding-badge ${holding.profit_amount >= 0 ? 'profit' : 'loss'}`}>
                                            {holding.profit_amount >= 0 ? '+' : ''}{holding.profit_percent.toFixed(2)}%
                                        </div>
                                    </div>

                                    <div className="portfolio-holding-data">
                                        <div className="portfolio-data-item">
                                            <div className="portfolio-data-label">持仓数量</div>
                                            <div className="portfolio-data-value">{holding.quantity.toLocaleString()}</div>
                                        </div>
                                        <div className="portfolio-data-item">
                                            <div className="portfolio-data-label">当前价格</div>
                                            <div className="portfolio-data-value">{holding.current_price.toFixed(2)}</div>
                                        </div>
                                        <div className="portfolio-data-item">
                                            <div className="portfolio-data-label">平均成本</div>
                                            <div className="portfolio-data-value">{holding.avg_cost.toFixed(2)}</div>
                                        </div>
                                        <div className="portfolio-data-item">
                                            <div className="portfolio-data-label">市值</div>
                                            <div className="portfolio-data-value">{holding.market_value.toFixed(2)}</div>
                                        </div>
                                    </div>

                                    <div className="portfolio-holding-footer">
                                        <div className={`portfolio-profit-amount ${holding.profit_amount >= 0 ? 'profit' : 'loss'}`}>
                                            {holding.profit_amount >= 0 ? '+' : ''}{holding.profit_amount.toFixed(2)} BK
                                        </div>
                                        {holding.repo_url && (
                                            <a
                                                href={holding.repo_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="portfolio-btn-github"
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
            </div>
        </div>
    );
};

export default PortfolioPage;

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { investmentService } from "../lib/api/investmentService";
import type {
  ProjectInvestmentDetail,
  OrderBook,
  StockTrade,
  StockOrder,
  StockHolding,
  BuyStockPreviewResponse,
  SellStockPreviewResponse
} from "../types/api";
import "./InvestmentPanelPage.css";
import PriceTrendChart from "../components/investment/PriceTrendChart";
import { motion, AnimatePresence } from "framer-motion";

// ========== SVG Icons ==========
const ArrowLeftIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const ActivityIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

const LayersIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
  </svg>
);

const ChartIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="48" height="48" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const HistoryIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const XCircleIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

// ========== 项目投资详情页面组件 ==========
const ProjectInvestmentDetailPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<ProjectInvestmentDetail | null>(null);
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [trades, setTrades] = useState<StockTrade[]>([]);
  const [myOrders, setMyOrders] = useState<StockOrder[]>([]);
  const [myHolding, setMyHolding] = useState<StockHolding | null>(null);
  const [realtimePrice, setRealtimePrice] = useState<number | null>(null);
  const [potentialFactor, setPotentialFactor] = useState<number | null>(null);
  const [trendData, setTrendData] = useState<any[]>([]);

  // Buy Confirmation Modal State
  const [showBuyConfirmModal, setShowBuyConfirmModal] = useState(false);
  const [buyPreviewData, setBuyPreviewData] = useState<BuyStockPreviewResponse | null>(null);

  // Sell Confirmation Modal State
  const [showSellConfirmModal, setShowSellConfirmModal] = useState(false);
  const [sellPreviewData, setSellPreviewData] = useState<SellStockPreviewResponse | null>(null);

  const [orderQty, setOrderQty] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tradeMessage, setTradeMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const fetchData = async () => {
    if (!projectId) return;
    const pid = parseInt(projectId);

    try {
      const [projRes, bookRes, tradeRes, ordersRes, holdingRes, priceRes, trendRes] = await Promise.allSettled([
        investmentService.getProjectDetail(pid),
        investmentService.getOrderBook(pid),
        investmentService.getTradeHistory(pid),
        investmentService.getTransactions(pid),
        investmentService.getMyHoldings(pid),
        investmentService.getPublicStockPrices(),
        investmentService.getProjectPriceTrend(pid)
      ]);

      if (projRes.status === 'fulfilled' && projRes.value.code === 0) setProject(projRes.value.data);
      if (bookRes.status === 'fulfilled' && bookRes.value.code === 0) setOrderBook(bookRes.value.data);
      if (tradeRes.status === 'fulfilled' && tradeRes.value.code === 0) setTrades(tradeRes.value.data);
      if (ordersRes.status === 'fulfilled' && ordersRes.value.code === 0) setMyOrders(ordersRes.value.data);
      if (holdingRes.status === 'fulfilled' && holdingRes.value.code === 0) {
        setMyHolding(holdingRes.value.data[0] || null);
      }
      if (priceRes.status === 'fulfilled' && priceRes.value.code === 0) {
        const priceData = priceRes.value.data.find(p => p.project_id === pid);
        if (priceData) {
          setRealtimePrice(priceData.current_price);
          // Set potential factor from public stock prices to match investment panel
          if (priceData.pricing_params?.progress_coefficient !== undefined) {
            setPotentialFactor(priceData.pricing_params.progress_coefficient);
          }
        }
      }
      if (trendRes.status === 'fulfilled' && trendRes.value.code === 0) {
        setTrendData(trendRes.value.data.data_points);
      }
    } catch (err: any) {
      console.error("Fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [projectId]);

  const handlePlaceOrder = async (side: "BUY" | "SELL") => {
    if (!projectId || !orderQty) return;

    const qty = parseFloat(orderQty);
    if (isNaN(qty) || qty <= 0) {
      setTradeMessage({ type: 'error', text: "请输入有效的数量" });
      return;
    }

    // If BUY, show preview modal first
    if (side === "BUY") {
      setIsSubmitting(true);
      setTradeMessage(null);
      try {
        const previewRes = await investmentService.buyStockPreview(parseInt(projectId), qty);
        if (previewRes.code === 0) {
          setBuyPreviewData(previewRes.data);
          setShowBuyConfirmModal(true);
        } else {
          setTradeMessage({ type: 'error', text: previewRes.message });
        }
      } catch (err: any) {
        setTradeMessage({ type: 'error', text: err.message || "获取预估价格失败" });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // If SELL, show preview modal first
    if (side === "SELL") {
      setIsSubmitting(true);
      setTradeMessage(null);
      try {
        const previewRes = await investmentService.sellStockPreview(parseInt(projectId), qty);
        if (previewRes.code === 0) {
          setSellPreviewData(previewRes.data);
          setShowSellConfirmModal(true);
        } else {
          setTradeMessage({ type: 'error', text: previewRes.message });
        }
      } catch (err: any) {
        setTradeMessage({ type: 'error', text: err.message || "获取预估收益失败" });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
  };

  const handleConfirmBuy = async () => {
    if (!projectId || !buyPreviewData) return;

    setIsSubmitting(true);
    setTradeMessage(null);
    try {
      const response = await investmentService.buyStock(parseInt(projectId), buyPreviewData.quantity);

      if (response.code === 0) {
        setTradeMessage({ type: 'success', text: '买入成功！' });
        setOrderQty("");
        setShowBuyConfirmModal(false);
        setBuyPreviewData(null);
        fetchData();
      } else {
        setTradeMessage({ type: 'error', text: "Buy failed: " + response.message });
        setShowBuyConfirmModal(false);
      }
    } catch (err: any) {
      setTradeMessage({ type: 'error', text: err.message || "交易失败" });
      setShowBuyConfirmModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmSell = async () => {
    if (!projectId || !sellPreviewData) return;

    setIsSubmitting(true);
    setTradeMessage(null);
    try {
      const response = await investmentService.sellStock(parseInt(projectId), sellPreviewData.quantity);

      if (response.code === 0) {
        setTradeMessage({ type: 'success', text: '卖出成功！' });
        setOrderQty("");
        setShowSellConfirmModal(false);
        setSellPreviewData(null);
        fetchData();
      } else {
        setTradeMessage({ type: 'error', text: "Sell failed: " + response.message });
        setShowSellConfirmModal(false);
      }
    } catch (err: any) {
      setTradeMessage({ type: 'error', text: err.message || "交易失败" });
      setShowSellConfirmModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    try {
      const response = await investmentService.cancelOrder(orderId);
      if (response.code === 0) {
        fetchData();
      }
    } catch (err) {
      console.error("Cancel failed", err);
    }
  };

  if (loading && !project) {
    return (
      <div className="investment-page">
        <div className="invest-noise-overlay"></div>
        <div className="invest-gradient-overlay"></div>
        <div className="invest-glow invest-glow-purple"></div>
        <div className="invest-glow invest-glow-blue"></div>
        <div className="invest-loading" style={{ minHeight: '100vh' }}>
          <div className="invest-spinner"></div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="investment-page">
        <div className="invest-noise-overlay"></div>
        <div className="invest-gradient-overlay"></div>
        <div className="invest-glow invest-glow-purple"></div>
        <div className="invest-glow invest-glow-blue"></div>
        <div className="invest-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: '1rem' }}>
          <p style={{ color: 'var(--invest-text-dim)' }}>项目不存在或加载失败</p>
          <button className="invest-btn-refresh" onClick={() => navigate('/investment')}>
            <ArrowLeftIcon />
            <span>返回投资面板</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="investment-page">
      {/* 背景效果 */}
      <div className="invest-noise-overlay"></div>
      <div className="invest-gradient-overlay"></div>
      <div className="invest-glow invest-glow-purple"></div>
      <div className="invest-glow invest-glow-blue"></div>

      {/* 主内容 */}
      <div className="invest-container">
        {/* 返回按钮 */}
        <button
          className="invest-back-btn"
          onClick={() => navigate('/investment')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '2rem',
            fontSize: '0.875rem',
            color: 'var(--invest-text-dim)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            transition: 'color 0.2s'
          }}
          onMouseOver={(e) => (e.currentTarget.style.color = '#c084fc')}
          onMouseOut={(e) => (e.currentTarget.style.color = 'var(--invest-text-dim)')}
        >
          <ArrowLeftIcon /> 返回投资面板
        </button>

        <div className="invest-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          {/* 项目头部信息 */}
          <header className="glass-premium" style={{ borderRadius: '1rem', padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <span style={{
                      background: 'rgba(168, 85, 247, 0.1)',
                      border: '1px solid rgba(168, 85, 247, 0.2)',
                      color: '#c084fc',
                      padding: '0.125rem 0.5rem',
                      borderRadius: '0.25rem',
                      fontSize: '10px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em'
                    }}>
                      #{project.projectId}
                    </span>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'white', margin: 0 }}>{project.title}</h1>
                    {(project.repo_url || project.repoUrl) && (
                      <a href={project.repo_url || project.repoUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--invest-text-dim)', display: 'flex', alignItems: 'center' }} title="View Source">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                        </svg>
                      </a>
                    )}
                  </div>
                  <p style={{ color: 'var(--invest-text-dim)', fontSize: '1rem', marginBottom: '1rem', lineHeight: 1.6 }}>
                    {project.description}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--invest-text-dim)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <ActivityIcon /> 潜力系数: <strong style={{ color: 'white' }}>{(potentialFactor ?? project.progress_factor).toFixed(2)}</strong>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <LayersIcon /> 团队: <strong style={{ color: 'white' }}>{project.team?.team_name}</strong>
                    </span>
                  </div>
                </div>

                <div style={{
                  background: 'rgba(0, 0, 0, 0.3)',
                  borderRadius: '0.75rem',
                  padding: '1rem 1.5rem',
                  textAlign: 'right'
                }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--invest-text-dim)', marginBottom: '0.25rem' }}>当前股价</div>
                  <div style={{ fontSize: '2.5rem', fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace', fontWeight: 700, color: '#c084fc' }}>
                    {(realtimePrice ?? project.stock_price).toFixed(2)}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--invest-text-dim)', marginTop: '0.25rem' }}>
                    市值: {project.current_valuation.toLocaleString()} BK
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* 两栏布局 */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
            <style>{`
              @media (min-width: 1024px) {
                .invest-detail-main-grid {
                  grid-template-columns: 1fr 380px !important;
                }
              }
            `}</style>
            <div className="invest-detail-main-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
              {/* 左侧：图表和历史 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* 图表占位 */}
                <div className="glass-premium" style={{
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  height: '300px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <ChartIcon style={{ width: 18, height: 18 }} /> 价格趋势
                    </h3>
                    {/* Time range selector placeholder - can be implemented later */}
                  </div>
                  <div style={{ flex: 1, minHeight: 0 }}>
                    <PriceTrendChart data={trendData} isLoading={loading} />
                  </div>
                </div>

                {/* 成交历史 & 进度日志 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                  {/* 成交历史 */}
                  <div>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>
                      <HistoryIcon /> 成交历史
                    </h3>
                    <div className="glass-premium" style={{ borderRadius: '0.75rem', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                        <thead style={{ background: 'rgba(0, 0, 0, 0.3)' }}>
                          <tr>
                            <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--invest-text-dim)', fontWeight: 700 }}>成交价</th>
                            <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--invest-text-dim)', fontWeight: 700 }}>成交量</th>
                            <th style={{ padding: '0.75rem', textAlign: 'left', fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--invest-text-dim)', fontWeight: 700 }}>时间</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trades.slice(0, 10).map((t) => (
                            <tr key={t.trade_id} style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                              <td style={{ padding: '0.75rem', color: 'white', fontWeight: 700 }}>{t.price.toFixed(2)}</td>
                              <td style={{ padding: '0.75rem', color: 'var(--invest-text-dim)' }}>{t.quantity}</td>
                              <td style={{ padding: '0.75rem', color: 'var(--invest-text-dim)', fontSize: '10px' }}>{new Date(t.created_at).toLocaleTimeString()}</td>
                            </tr>
                          ))}
                          {trades.length === 0 && (
                            <tr>
                              <td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: 'var(--invest-text-dim)', fontStyle: 'italic' }}>暂无成交记录</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 进度日志 */}
                  <div>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 600, color: 'white', marginBottom: '1rem' }}>
                      <ActivityIcon /> 进度动态
                    </h3>
                    <div className="glass-premium" style={{ borderRadius: '0.75rem', overflow: 'hidden', maxHeight: '300px', overflowY: 'auto' }}>
                      {project.progress_logs.map((log, idx) => (
                        <div key={idx} style={{ padding: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <span style={{
                              padding: '0.125rem 0.375rem',
                              borderRadius: '0.25rem',
                              fontSize: '8px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              background: log.actor_type === 'judge_override' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(168, 85, 247, 0.1)',
                              color: log.actor_type === 'judge_override' ? '#f87171' : '#c084fc'
                            }}>
                              {log.actor_type === 'judge_override' ? '评委校准' : '自报进度'}
                            </span>
                            <span style={{ fontSize: '10px', color: 'var(--invest-text-dim)' }}>
                              {new Date(log.created_at).toLocaleDateString()} {new Date(log.created_at).toLocaleTimeString()}
                            </span>
                          </div>
                          <div style={{ fontWeight: 700, color: 'white' }}>
                            {log.old_value !== null ? (log.old_value * 100).toFixed(0) : 0}% → {(log.new_value * 100).toFixed(0)}%
                          </div>
                          {log.note && (
                            <p style={{ fontSize: '10px', color: 'var(--invest-text-dim)', fontStyle: 'italic', background: 'rgba(0, 0, 0, 0.2)', padding: '0.5rem', borderRadius: '0.25rem', marginTop: '0.5rem' }}>
                              "{log.note}"
                            </p>
                          )}
                        </div>
                      ))}
                      {project.progress_logs.length === 0 && (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--invest-text-dim)', fontStyle: 'italic' }}>暂无进度记录</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 右侧：交易面板 */}
              <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* 持仓概览 */}
                <div className="glass-premium" style={{ borderRadius: '0.75rem', padding: '1.25rem' }}>
                  <h3 style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--invest-text-dim)', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>我的持仓</span>
                    {myHolding?.repo_url && (
                      <a href={myHolding.repo_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--invest-text-dim)' }} title="GitHub Repo">
                        <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
                          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                        </svg>
                      </a>
                    )}
                  </h3>
                  {myHolding ? (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem' }}>
                        <div style={{ fontSize: '1.5rem', fontFamily: 'monospace', fontWeight: 700, color: 'white' }}>
                          {myHolding.quantity} <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--invest-text-dim)' }}>股</span>
                        </div>
                        <div style={{ fontSize: '0.875rem', color: '#4ade80' }}>
                          盈利: +{(myHolding.market_value - myHolding.quantity * myHolding.avg_cost).toFixed(2)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--invest-text-dim)' }}>
                        <span>持仓成本: {myHolding.avg_cost.toFixed(2)}</span>
                        <span>当前价值: {myHolding.market_value.toFixed(2)} BK</span>
                      </div>
                    </div>
                  ) : (
                    <p style={{ fontSize: '0.875rem', color: 'var(--invest-text-dim)', fontStyle: 'italic' }}>尚未持有该项目股份</p>
                  )}
                </div>

                {/* 下单面板 */}
                <div className="glass-premium" style={{
                  borderRadius: '0.75rem',
                  padding: '1.25rem',
                  borderTop: '3px solid #a855f7'
                }}>
                  <h3 style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'white', marginBottom: '1.25rem' }}>建立新订单</h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    <div>
                      <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--invest-text-dim)', marginBottom: '0.5rem' }}>委托数量 (股)</label>
                      <input
                        type="number"
                        value={orderQty}
                        onChange={(e) => setOrderQty(e.target.value)}
                        placeholder="0"
                        style={{
                          width: '100%',
                          background: '#0A0A0C',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: '0.75rem',
                          padding: '0.75rem 1rem',
                          fontSize: '0.875rem',
                          color: 'white',
                          fontFamily: 'monospace',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', paddingTop: '0.5rem' }}>
                      <button
                        onClick={() => handlePlaceOrder("BUY")}
                        disabled={isSubmitting}
                        style={{
                          padding: '0.75rem',
                          background: '#16a34a',
                          border: 'none',
                          borderRadius: '0.5rem',
                          color: 'white',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          cursor: isSubmitting ? 'not-allowed' : 'pointer',
                          opacity: isSubmitting ? 0.5 : 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        ↑ 买入
                      </button>
                      <button
                        onClick={() => handlePlaceOrder("SELL")}
                        disabled={isSubmitting}
                        style={{
                          padding: '0.75rem',
                          background: '#dc2626',
                          border: 'none',
                          borderRadius: '0.5rem',
                          color: 'white',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          cursor: isSubmitting ? 'not-allowed' : 'pointer',
                          opacity: isSubmitting ? 0.5 : 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        ↓ 卖出
                      </button>
                    </div>

                    {tradeMessage && (
                      <p style={{
                        textAlign: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        color: tradeMessage.type === 'success' ? '#4ade80' : '#f87171'
                      }}>
                        {tradeMessage.text}
                      </p>
                    )}
                  </div>
                </div>

                {/* 订单簿 */}
                <div className="glass-premium" style={{ borderRadius: '0.75rem', overflow: 'hidden' }}>
                  <div style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--invest-text-dim)' }}>
                    <span>价格 (BK)</span>
                    <span>数量 (股)</span>
                  </div>

                  {/* 卖盘 */}
                  <div>
                    {[...(orderBook?.asks || [])].reverse().slice(0, 5).map((ask, i) => (
                      <div key={`ask-${i}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 1rem', fontSize: '0.75rem', fontFamily: 'monospace', borderTop: '1px solid rgba(255, 255, 255, 0.03)' }}>
                        <span style={{ color: '#f87171', fontWeight: 700 }}>{ask.price.toFixed(2)}</span>
                        <span style={{ color: 'var(--invest-text-dim)' }}>{ask.quantity}</span>
                      </div>
                    ))}
                    {(!orderBook?.asks || orderBook.asks.length === 0) && (
                      <div style={{ padding: '0.5rem', textAlign: 'center', fontSize: '10px', color: 'var(--invest-text-dim)', fontStyle: 'italic' }}>无卖盘</div>
                    )}
                  </div>

                  {/* 最新成交价分隔线 */}
                  <div style={{ background: 'rgba(0, 0, 0, 0.2)', padding: '0.5rem', textAlign: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.05)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <div style={{ height: '1px', flex: 1, background: 'rgba(255, 255, 255, 0.1)' }}></div>
                    <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', fontWeight: 700, color: 'white' }}>
                      {orderBook?.last_price?.toFixed(2) || "---"}
                    </span>
                    <div style={{ height: '1px', flex: 1, background: 'rgba(255, 255, 255, 0.1)' }}></div>
                  </div>

                  {/* 买盘 */}
                  <div>
                    {orderBook?.bids.slice(0, 5).map((bid, i) => (
                      <div key={`bid-${i}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 1rem', fontSize: '0.75rem', fontFamily: 'monospace', borderTop: '1px solid rgba(255, 255, 255, 0.03)' }}>
                        <span style={{ color: '#4ade80', fontWeight: 700 }}>{bid.price.toFixed(2)}</span>
                        <span style={{ color: 'var(--invest-text-dim)' }}>{bid.quantity}</span>
                      </div>
                    ))}
                    {(!orderBook?.bids || orderBook.bids.length === 0) && (
                      <div style={{ padding: '0.5rem', textAlign: 'center', fontSize: '10px', color: 'var(--invest-text-dim)', fontStyle: 'italic' }}>无买盘</div>
                    )}
                  </div>
                </div>

                {/* 我的交易记录 */}
                {myOrders.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--invest-text-dim)', marginBottom: '0.75rem' }}>我的交易记录</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {myOrders.slice(0, 5).map((o) => (
                        <div key={o.order_id} className="glass-premium" style={{
                          borderRadius: '0.5rem',
                          padding: '0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '0.75rem',
                          fontFamily: 'monospace'
                        }}>
                          <div>
                            <span style={{ color: o.side === 'BUY' ? '#4ade80' : '#f87171' }}>{o.side === 'BUY' ? '买入' : '卖出'}</span> {o.price.toFixed(2)} BK / {o.quantity} 股
                            <div style={{ fontSize: '10px', color: 'var(--invest-text-dim)' }}>
                              状态: {o.status} | {new Date(o.created_at).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          </div>
        </div>
        {/* Buy Confirmation Modal */}
        <AnimatePresence>
          {showBuyConfirmModal && buyPreviewData && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-premium w-full max-w-md rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
                style={{ background: '#09090b', boxShadow: '0 0 50px rgba(168, 85, 247, 0.2)' }}
              >
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-green-400">⚡</span> 确认买入
                  </h3>

                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">买入数量</span>
                      <span className="text-white font-mono font-bold text-lg">{buyPreviewData.quantity} 股</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">平均成交价</span>
                      <span className="text-purple-400 font-mono font-bold">{buyPreviewData.avg_price.toFixed(2)} BK</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">预估总花费</span>
                      <div className="text-right">
                        <span className="text-white font-mono font-bold text-xl block">{buyPreviewData.cost.toFixed(2)} BK</span>
                      </div>
                    </div>

                    {!buyPreviewData.can_afford && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-400 text-sm flex items-start gap-2">
                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span>余额不足 (需要 {buyPreviewData.cost.toFixed(2)} BK, 拥有 {buyPreviewData.user_balance.toFixed(2)} BK)</span>
                      </div>
                    )}

                    <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-lg p-3 text-yellow-500/80 text-xs leading-relaxed">
                      ⚠️ <strong>注意：</strong> 只是预估价，实际成交价与即时购买量为准。价格随购买量按积分曲线增长。
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowBuyConfirmModal(false)}
                      className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition font-medium"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleConfirmBuy}
                      disabled={!buyPreviewData.can_afford || isSubmitting}
                      className={`flex-1 px-4 py-3 rounded-xl font-bold text-white transition flex items-center justify-center gap-2
                        ${!buyPreviewData.can_afford
                          ? 'bg-gray-700 cursor-not-allowed opacity-50'
                          : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 shadow-lg shadow-green-900/20'
                        }`}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          交易中...
                        </>
                      ) : (
                        '确认支付'
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Sell Confirmation Modal */}
        <AnimatePresence>
          {showSellConfirmModal && sellPreviewData && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-premium w-full max-w-md rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
                style={{ background: '#09090b', boxShadow: '0 0 50px rgba(220, 38, 38, 0.2)' }}
              >
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-red-400">⚠️</span> 确认卖出
                  </h3>

                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">卖出数量</span>
                      <span className="text-white font-mono font-bold text-lg">{sellPreviewData.quantity} 股</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">平均成交价</span>
                      <span className="text-purple-400 font-mono font-bold">{sellPreviewData.avg_price.toFixed(2)} BK</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">预估总市值</span>
                      <span className="text-white font-mono font-bold">{sellPreviewData.gross_value.toFixed(2)} BK</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">手续费 (10%)</span>
                      <span className="text-red-400 font-mono font-bold">-{sellPreviewData.fee.toFixed(2)} BK</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400 text-sm">预估净收入</span>
                      <div className="text-right">
                        <span className="text-green-400 font-mono font-bold text-xl block">{sellPreviewData.net_income.toFixed(2)} BK</span>
                      </div>
                    </div>

                    <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-lg p-3 text-yellow-500/80 text-xs leading-relaxed">
                      ⚠️ <strong>注意：</strong> 只是预估收益，实际收益与即时购买量为准。
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowSellConfirmModal(false)}
                      className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition font-medium"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleConfirmSell}
                      disabled={isSubmitting}
                      className="flex-1 px-4 py-3 rounded-xl font-bold text-white transition flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-900/20"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          交易中...
                        </>
                      ) : (
                        '确认卖出'
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div >
    </div >
  );
};

export default ProjectInvestmentDetailPage;

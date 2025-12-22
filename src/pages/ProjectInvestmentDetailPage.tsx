import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Container from "../components/ui/Container";
import { investmentService } from "../lib/api/investmentService";
import type { 
  ProjectInvestmentDetail, 
  OrderBook, 
  StockTrade, 
  StockOrder, 
  StockHolding 
} from "../types/api";
import { 
  ArrowLeft, 
  TrendingUp, 
  Activity, 
  History, 
  Layers, 
  BarChart, 
  ArrowUpCircle, 
  ArrowDownCircle,
  XCircle
} from "lucide-react";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

const ProjectInvestmentDetailPage = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<ProjectInvestmentDetail | null>(null);
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [trades, setTrades] = useState<StockTrade[]>([]);
  const [myOrders, setMyOrders] = useState<StockOrder[]>([]);
  const [myHolding, setMyHolding] = useState<StockHolding | null>(null);
  
  const [orderPrice, setOrderPrice] = useState<string>("");
  const [orderQty, setOrderQty] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tradeMessage, setTradeMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const fetchData = async () => {
    if (!projectId) return;
    const pid = parseInt(projectId);
    
    try {
      const [projRes, bookRes, tradeRes, ordersRes, holdingRes] = await Promise.allSettled([
        investmentService.getProjectDetail(pid),
        investmentService.getOrderBook(pid),
        investmentService.getTradeHistory(pid),
        investmentService.getMyOrders(pid, "PENDING"),
        investmentService.getMyHoldings(pid)
      ]);

      if (projRes.status === 'fulfilled' && projRes.value.code === 0) setProject(projRes.value.data);
      if (bookRes.status === 'fulfilled' && bookRes.value.code === 0) setOrderBook(bookRes.value.data);
      if (tradeRes.status === 'fulfilled' && tradeRes.value.code === 0) setTrades(tradeRes.value.data);
      if (ordersRes.status === 'fulfilled' && ordersRes.value.code === 0) setMyOrders(ordersRes.value.data);
      if (holdingRes.status === 'fulfilled' && holdingRes.value.code === 0) {
        setMyHolding(holdingRes.value.data[0] || null);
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
    if (!projectId || !orderPrice || !orderQty) return;
    
    setIsSubmitting(true);
    setTradeMessage(null);
    try {
      const response = await investmentService.placeOrder(parseInt(projectId), {
        side,
        price: parseFloat(orderPrice),
        quantity: parseInt(orderQty)
      });
      
      if (response.code === 0) {
        setTradeMessage({ type: 'success', text: "下单成功！" });
        setOrderPrice("");
        setOrderQty("");
        fetchData();
      } else {
        setTradeMessage({ type: 'error', text: response.message });
      }
    } catch (err: any) {
      setTradeMessage({ type: 'error', text: err.message || "交易失败" });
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
      <div className="flex h-screen items-center justify-center bg-bg-primary">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent-purple border-t-transparent"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-bg-primary gap-4">
        <p className="text-text-muted">项目不存在或加载失败</p>
        <Link to="/investment" className="text-accent-purple hover:underline">返回投资面板</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary py-24 sm:py-32">
      <Container>
        <Link to="/investment" className="mb-8 flex items-center gap-2 text-sm text-text-muted hover:text-accent-purple transition-colors">
          <ArrowLeft className="h-4 w-4" /> 返回投资面板
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* 左侧：项目详情与历史 */}
          <div className="space-y-8">
            <header className="rounded-xl border border-border-main bg-bg-surface p-8 shadow-subtle">
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="rounded bg-accent-purple/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-accent-purple">
                      #{project.projectId}
                    </span>
                    <h1 className="text-3xl font-bold text-text-head sm:text-4xl">{project.title}</h1>
                  </div>
                  <p className="max-w-xl text-lg text-text-body">{project.description}</p>
                  <div className="flex items-center gap-4 text-sm text-text-muted">
                    <span className="flex items-center gap-1"><Activity className="h-4 w-4" /> 进度: <b className="text-text-head">{project.progress_percent}%</b></span>
                    <span className="flex items-center gap-1"><Layers className="h-4 w-4" /> 团队: <b className="text-text-head">{project.team?.team_name}</b></span>
                  </div>
                </div>
                
                <div className="rounded-lg bg-bg-secondary p-4 text-right">
                  <div className="text-xs font-bold uppercase tracking-widest text-text-muted">当前股价</div>
                  <div className="text-4xl font-mono font-bold text-accent-purple">
                    {project.stock_price.toFixed(2)}
                  </div>
                  <div className="mt-1 text-xs text-text-muted">
                    市值: {project.current_valuation.toLocaleString()} BK
                  </div>
                </div>
              </div>
            </header>

            {/* 图表占位 */}
            <div className="rounded-xl border border-border-main bg-bg-surface p-8 h-64 flex flex-col items-center justify-center gap-4">
              <BarChart className="h-12 w-12 text-border-main" />
              <p className="text-text-muted font-mono text-sm tracking-widest uppercase">价格趋势图表模块加载中...</p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              {/* 成交历史 */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-lg font-bold text-text-head">
                  <History className="h-5 w-5 text-accent-purple" /> 成交历史
                </h3>
                <div className="rounded-xl border border-border-main bg-bg-surface overflow-hidden">
                  <table className="w-full text-left text-sm font-mono">
                    <thead className="bg-bg-secondary text-[10px] uppercase font-bold text-text-muted tracking-widest">
                      <tr>
                        <th className="p-4">成交价</th>
                        <th className="p-4">成交量</th>
                        <th className="p-4">时间</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-main/50">
                      {trades.map((t) => (
                        <tr key={t.trade_id} className="hover:bg-white/5">
                          <td className="p-4 text-text-head font-bold">{t.price.toFixed(2)}</td>
                          <td className="p-4 text-text-body">{t.quantity}</td>
                          <td className="p-4 text-text-muted text-[10px]">{new Date(t.created_at).toLocaleTimeString()}</td>
                        </tr>
                      ))}
                      {trades.length === 0 && (
                        <tr><td colSpan={3} className="p-8 text-center text-text-muted italic">暂无成交记录</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 进度日志 */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-lg font-bold text-text-head">
                  <Activity className="h-5 w-5 text-accent-purple" /> 进度动态
                </h3>
                <div className="rounded-xl border border-border-main bg-bg-surface overflow-hidden">
                   <div className="divide-y divide-border-main/50 max-h-[400px] overflow-y-auto">
                     {project.progress_logs.map((log, idx) => (
                       <div key={idx} className="p-4 hover:bg-white/5 space-y-2">
                         <div className="flex justify-between items-center text-xs">
                           <span className={`px-1.5 py-0.5 rounded font-bold uppercase text-[8px] ${
                             log.actor_type === 'judge_override' ? 'bg-red-500/10 text-red-500' : 'bg-accent-purple/10 text-accent-purple'
                           }`}>
                             {log.actor_type === 'judge_override' ? '评委校准' : '自报进度'}
                           </span>
                           <span className="text-text-muted">{new Date(log.created_at).toLocaleDateString()} {new Date(log.created_at).toLocaleTimeString()}</span>
                         </div>
                         <div className="font-bold text-text-head">
                           {log.old_value !== null ? (log.old_value * 100).toFixed(0) : 0}% → {(log.new_value * 100).toFixed(0)}%
                         </div>
                         {log.note && <p className="text-[10px] text-text-body italic bg-bg-secondary p-2 rounded">"{log.note}"</p>}
                       </div>
                     ))}
                   </div>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：交易面板 */}
          <aside className="space-y-8">
            {/* 持仓概览 */}
            <div className="rounded-xl border border-border-main bg-bg-surface p-6 shadow-subtle">
              <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-4">我的持仓</h3>
              {myHolding ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <div className="text-2xl font-mono font-bold text-text-head">{myHolding.quantity} <span className="text-xs font-normal text-text-muted">股</span></div>
                    <div className="text-sm text-green-500">盈利: +{(myHolding.market_value - myHolding.quantity * myHolding.avg_cost).toFixed(2)}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-text-muted">
                    <div>持仓成本: {myHolding.avg_cost.toFixed(2)}</div>
                    <div className="text-right">当前价值: {myHolding.market_value.toFixed(2)} BK</div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-text-muted italic">尚未持有该项目股份</p>
              )}
            </div>

            {/* 下单面板 */}
            <div className="rounded-xl border border-border-main bg-bg-surface p-6 shadow-xl border-t-4 border-t-accent-purple">
              <h3 className="text-sm font-bold uppercase tracking-widest text-text-head mb-6">建立新订单</h3>
              
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-text-muted">委托价格 (BK)</label>
                  <Input 
                    type="number" 
                    step="0.01" 
                    value={orderPrice} 
                    onChange={(e) => setOrderPrice(e.target.value)}
                    placeholder="0.00" 
                    className="font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase text-text-muted">委托数量 (股)</label>
                  <Input 
                    type="number" 
                    value={orderQty} 
                    onChange={(e) => setOrderQty(e.target.value)}
                    placeholder="0" 
                    className="font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Button 
                    variant="primary" 
                    className="bg-green-600 hover:bg-green-700 flex items-center justify-center gap-2"
                    onClick={() => handlePlaceOrder("BUY")}
                    disabled={isSubmitting}
                  >
                    <ArrowUpCircle className="h-4 w-4" /> 买入
                  </Button>
                  <Button 
                    variant="primary" 
                    className="bg-red-600 hover:bg-red-700 flex items-center justify-center gap-2"
                    onClick={() => handlePlaceOrder("SELL")}
                    disabled={isSubmitting}
                  >
                    <ArrowDownCircle className="h-4 w-4" /> 卖出
                  </Button>
                </div>

                {tradeMessage && (
                  <p className={`text-center text-xs font-medium ${tradeMessage.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                    {tradeMessage.text}
                  </p>
                )}
              </div>
            </div>

            {/* 订单簿 */}
            <div className="rounded-xl border border-border-main bg-bg-surface overflow-hidden">
               <div className="bg-bg-secondary p-3 text-[10px] font-bold uppercase tracking-widest text-text-muted flex justify-between">
                 <span>价格 (BK)</span>
                 <span>数量 (股)</span>
               </div>
               
               {/* 卖盘 */}
               <div className="divide-y divide-border-main/20">
                 {[...(orderBook?.asks || [])].reverse().map((ask, i) => (
                   <div key={`ask-${i}`} className="flex justify-between p-2 text-xs font-mono group hover:bg-red-500/5">
                     <span className="text-red-500 font-bold">{ask.price.toFixed(2)}</span>
                     <span className="text-text-muted">{ask.quantity}</span>
                   </div>
                 ))}
                 {orderBook?.asks.length === 0 && <div className="p-2 text-center text-[10px] text-text-muted italic">无卖盘</div>}
               </div>

               {/* 最新成交价分隔线 */}
               <div className="bg-bg-secondary/50 p-2 text-center border-y border-border-main flex items-center justify-center gap-2">
                 <div className="h-[1px] flex-1 bg-border-main/50"></div>
                 <span className="text-xs font-mono font-bold text-text-head">
                   {orderBook?.last_price?.toFixed(2) || "---"}
                 </span>
                 <div className="h-[1px] flex-1 bg-border-main/50"></div>
               </div>

               {/* 买盘 */}
               <div className="divide-y divide-border-main/20">
                 {orderBook?.bids.map((bid, i) => (
                   <div key={`bid-${i}`} className="flex justify-between p-2 text-xs font-mono group hover:bg-green-500/5">
                     <span className="text-green-500 font-bold">{bid.price.toFixed(2)}</span>
                     <span className="text-text-muted">{bid.quantity}</span>
                   </div>
                 ))}
                 {orderBook?.bids.length === 0 && <div className="p-2 text-center text-[10px] text-text-muted italic">无买盘</div>}
               </div>
            </div>

            {/* 我的未成交订单 */}
            {myOrders.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted">当前委托</h3>
                <div className="space-y-3">
                  {myOrders.map((o) => (
                    <div key={o.order_id} className="rounded-lg border border-border-main bg-bg-surface p-3 flex items-center justify-between text-xs font-mono">
                      <div>
                        <span className={o.side === 'BUY' ? 'text-green-500' : 'text-red-500'}>{o.side}</span> {o.price.toFixed(2)} BK / {o.quantity} 股
                        <div className="text-[10px] text-text-muted">已成交: {o.filled_quantity}</div>
                      </div>
                      <button 
                        onClick={() => handleCancelOrder(o.order_id)}
                        className="text-text-muted hover:text-red-500 transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </Container>
    </div>
  );
};

export default ProjectInvestmentDetailPage;


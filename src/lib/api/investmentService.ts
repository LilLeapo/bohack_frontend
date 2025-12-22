import apiClient from "./client";
import type { 
  ApiResponse, 
  InvestmentPanelItem, 
  ProjectInvestmentDetail, 
  MarketStats,
  PlaceOrderRequest,
  StockOrder,
  StockHolding,
  OrderBook,
  StockTrade,
  ProgressUpdateRequest
} from "../../types/api";

export const investmentService = {
  // --- 公共接口 ---
  
  /** 获取投资面板列表 */
  getInvestmentPanel: async (orderBy: string = "valuation", limit: number = 100): Promise<ApiResponse<InvestmentPanelItem[]>> => {
    return apiClient.get("/public/investment/panel", {
      params: { order_by: orderBy, limit }
    });
  },
  
  /** 获取项目投资详情 */
  getProjectDetail: async (projectId: number): Promise<ApiResponse<ProjectInvestmentDetail>> => {
    return apiClient.get(`/public/investment/projects/${projectId}`);
  },
  
  /** 获取市场统计 */
  getMarketStats: async (): Promise<ApiResponse<MarketStats>> => {
    return apiClient.get("/public/investment/stats");
  },
  
  /** 获取订单簿 */
  getOrderBook: async (projectId: number, depth: number = 10): Promise<ApiResponse<OrderBook>> => {
    return apiClient.get(`/public/stocks/${projectId}/orderbook`, {
      params: { depth }
    });
  },
  
  /** 获取成交历史 */
  getTradeHistory: async (projectId: number, limit: number = 50): Promise<ApiResponse<StockTrade[]>> => {
    return apiClient.get(`/public/stocks/${projectId}/trades`, {
      params: { limit }
    });
  },
  
  // --- 游戏/交易接口 (需登录) ---
  
  /** 下单买入/卖出 */
  placeOrder: async (projectId: number, data: PlaceOrderRequest): Promise<ApiResponse<any>> => {
    return apiClient.post(`/game/stocks/${projectId}/orders`, data);
  },
  
  /** 撤销订单 */
  cancelOrder: async (orderId: number): Promise<ApiResponse<any>> => {
    return apiClient.delete(`/game/stocks/orders/${orderId}`);
  },
  
  /** 获取我的订单 */
  getMyOrders: async (projectId?: number, status?: string): Promise<ApiResponse<StockOrder[]>> => {
    return apiClient.get("/game/stocks/orders", {
      params: { project_id: projectId, status }
    });
  },
  
  /** 获取我的持仓 */
  getMyHoldings: async (projectId?: number): Promise<ApiResponse<StockHolding[]>> => {
    return apiClient.get("/game/stocks/holdings", {
      params: { project_id: projectId }
    });
  },
  
  /** 直接投资项目 */
  investInProject: async (projectId: number, amount: number): Promise<ApiResponse<any>> => {
    return apiClient.post(`/game/projects/${projectId}/invest`, { amount });
  },
  
  /** 选手上报进度 */
  updateProgress: async (projectId: number, progressFactor: number): Promise<ApiResponse<any>> => {
    return apiClient.post(`/game/projects/${projectId}/progress`, { progress_factor: progressFactor });
  }
};


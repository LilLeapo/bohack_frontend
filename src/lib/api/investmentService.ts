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
  ProgressUpdateRequest,
  BuyStockResponse,
  SellStockResponse,
  PublicStockPrice,
  PriceTrendResponse,
  BuyStockPreviewResponse,
  SellStockPreviewResponse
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


  /** 获取公共实时股价（包括 GitHub 链接） */
  getPublicStockPrices: async (): Promise<ApiResponse<PublicStockPrice[]>> => {
    return apiClient.get("/public/stocks/prices");
  },

  /** 获取成交历史 */
  getTradeHistory: async (projectId: number, limit: number = 50): Promise<ApiResponse<StockTrade[]>> => {
    return apiClient.get(`/public/stocks/${projectId}/trades`, {
      params: { limit }
    });
  },

  /** 获取项目价格趋势 */
  getProjectPriceTrend: async (projectId: number): Promise<ApiResponse<PriceTrendResponse>> => {
    return apiClient.get(`/public/stocks/${projectId}/price-trend`);
  },

  // --- 游戏/交易接口 (需登录) ---

  /** 下单买入 */
  buyStock: async (projectId: number, quantity: number): Promise<ApiResponse<BuyStockResponse>> => {
    return apiClient.post("/api/trade/buy", { project_id: projectId, quantity });
  },

  /** 买入预览 (获取预估价格) */
  buyStockPreview: async (projectId: number, quantity: number): Promise<ApiResponse<BuyStockPreviewResponse>> => {
    return apiClient.post("/api/trade/buy/preview", { project_id: projectId, quantity });
  },

  /** 下单卖出 */
  sellStock: async (projectId: number, quantity: number): Promise<ApiResponse<SellStockResponse>> => {
    return apiClient.post("/api/trade/sell", { project_id: projectId, quantity });
  },

  /** 卖出预览 (获取预估收益) */
  sellStockPreview: async (projectId: number, quantity: number): Promise<ApiResponse<SellStockPreviewResponse>> => {
    return apiClient.post("/api/trade/sell/preview", { project_id: projectId, quantity });
  },

  /** 撤销订单 */
  cancelOrder: async (orderId: number): Promise<ApiResponse<any>> => {
    return apiClient.delete(`/api/game/stocks/orders/${orderId}`);
  },

  /** 获取交易记录 */
  getTransactions: async (projectId?: number, limit: number = 50): Promise<ApiResponse<StockOrder[]>> => {
    return apiClient.get("/api/trade/transactions", {
      params: { project_id: projectId, limit }
    });
  },

  /** 获取我的持仓（包括 GitHub 链接） */
  getMyHoldings: async (projectId?: number): Promise<ApiResponse<StockHolding[]>> => {
    return apiClient.get("/api/trade/holdings", {
      params: { project_id: projectId }
    });
  },

  /** 直接投资项目 */
  investInProject: async (projectId: number, amount: number): Promise<ApiResponse<any>> => {
    return apiClient.post(`/api/game/projects/${projectId}/invest`, { amount });
  },

  /** 选手上报进度 */
  updateProgress: async (projectId: number, progressFactor: number): Promise<ApiResponse<any>> => {
    return apiClient.post(`/api/game/projects/${projectId}/progress`, { progress_factor: progressFactor });
  }
};


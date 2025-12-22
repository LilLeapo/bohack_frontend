// 塔罗牌卡牌类型
export interface TarotCard {
  id: number;
  numeral: string;
  name: string;
  nameEn: string;
  symbol: string;
  prize: number;
  prizeText: string;
  netGain: number;
  type: "none" | "bk" | "item";
  rarity: "common" | "uncommon" | "rare" | "epic" | "epic-red" | "legendary";
  rarityText: string;
  weight: number;
  story: string;
  twist: string;
  lore: string;
}

// 后端返回的卡牌配置（包含可调整的权重）
export interface TarotCardConfig {
  id: number;
  weight: number;
  prize: number;
  prizeText: string;
}

// 抽卡请求
export interface TarotDrawRequest {
  cost?: number;
  requestId?: string; // 幂等性请求ID，防止重复扣费
}

// 抽卡响应
export interface TarotDrawResponse {
  cardId: number;
  prize: number;
  prizeType: "none" | "bk" | "item";
  newBalance: number;
  isNewCard: boolean;
}

// 获取游戏配置响应
export interface TarotConfigResponse {
  spinCost: number;
  cards: TarotCardConfig[];
  userBalance: number;
  unlockedCards: number[];
}

// 抽卡历史记录
export interface TarotHistoryItem {
  name: string;
  numeral: string;
  rarity: TarotCard["rarity"];
  netGain: number;
  type: TarotCard["type"];
  timestamp?: string;
}

// 获取历史记录响应
export interface TarotHistoryResponse {
  history: TarotHistoryItem[];
}

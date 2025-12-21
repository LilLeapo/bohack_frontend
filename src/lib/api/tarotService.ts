import apiClient from "./client";
import type {
  TarotDrawRequest,
  TarotDrawResponse,
  TarotConfigResponse,
  TarotHistoryResponse
} from "../../types/tarot";
import type { ApiResponse } from "../../types/api";

/**
 * 塔罗牌游戏 API 服务
 * 
 * 后端接口：
 * 1. GET /tarot/config - 获取游戏配置（卡牌权重、抽卡费用等）
 * 2. POST /tarot/draw - 抽卡（幂等性保护：使用请求ID防止重复扣费）
 * 3. GET /tarot/history - 获取抽卡历史
 * 
 * 缺陷修复要点：
 * - 幂等性：前端生成唯一请求ID，后端据此防止重复扣费
 * - 原子性：后端保证余额扣减和发奖的原子操作
 * - 数据校验：前端对响应数据进行校验
 */

// 生成唯一请求ID（用于幂等性保护）
const generateRequestId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
};

// 获取游戏配置（卡牌权重、用户余额、已解锁卡牌等）
export const getTarotConfig = async (): Promise<TarotConfigResponse> => {
  const response = await apiClient.get("/tarot/config") as ApiResponse<TarotConfigResponse>;
  
  // 数据校验
  if (!response.data) {
    throw new Error("获取配置失败：响应数据为空");
  }
  
  const { spinCost, userBalance, cards, unlockedCards } = response.data;
  
  // 校验必要字段
  if (typeof spinCost !== "number" || spinCost < 0) {
    console.warn("[TarotService] spinCost 无效，使用默认值");
  }
  if (typeof userBalance !== "number") {
    console.warn("[TarotService] userBalance 无效");
  }
  
  return response.data;
};

// 抽卡（带幂等性保护）
export const drawTarotCard = async (
  request?: TarotDrawRequest
): Promise<TarotDrawResponse> => {
  // 生成唯一请求ID，防止网络抖动导致重复扣费
  const requestId = generateRequestId();
  
  const response = await apiClient.post("/tarot/draw", {
    ...request,
    requestId // 传递请求ID给后端进行幂等校验
  }) as ApiResponse<TarotDrawResponse>;
  
  // 数据校验
  if (!response.data) {
    throw new Error("抽卡失败：响应数据为空");
  }
  
  const { cardId, newBalance, prize, prizeType } = response.data;
  
  // 校验必要字段
  if (typeof cardId !== "number" || cardId < 0 || cardId > 7) {
    throw new Error(`抽卡结果异常：cardId=${cardId}`);
  }
  if (typeof newBalance !== "number") {
    console.warn("[TarotService] newBalance 无效");
  }
  
  return response.data;
};

// 获取抽卡历史
export const getTarotHistory = async (): Promise<TarotHistoryResponse> => {
  const response = await apiClient.get("/tarot/history") as ApiResponse<TarotHistoryResponse>;
  
  if (!response.data) {
    return { history: [] };
  }
  
  return response.data;
};

// 默认卡牌数据（当后端未返回时使用）
export const DEFAULT_TAROT_CARDS = [
  {
    id: 0,
    numeral: "0",
    name: "虚无",
    nameEn: "The Void",
    symbol: "🕳️",
    prize: 0,
    prizeText: "0 BK",
    netGain: -10,
    type: "none" as const,
    rarity: "common" as const,
    rarityText: "深邃黑",
    weight: 28,
    story:
      "你盯着屏幕，光标在黑色终端里孤独地闪烁。四周死寂，灵感枯竭，所有的API都返回 404。你觉得自己是一座沉入海底的孤岛。",
    twist:
      "在这个网络里，静默不是死亡，而是倾听的开始。只有清空内存，才能装载未来。",
    lore: "有时候，我们需要归零重来。"
  },
  {
    id: 1,
    numeral: "I",
    name: "熵增",
    nameEn: "The Entropy",
    symbol: "🔥",
    prize: 0,
    prizeText: "0 BK",
    netGain: -10,
    type: "none" as const,
    rarity: "common" as const,
    rarityText: "警示红",
    weight: 23,
    story:
      "Bug 像病毒一样蔓延，高温度的随机采样让系统陷入混沌。你的代码跑不通，你的逻辑在崩溃，混乱主宰了一切。",
    twist:
      "混乱是进化的梯子。没有随机的变异，就没有物种的诞生。拥抱错误，那是系统在尝试突变。",
    lore: "为了更好的秩序，先经历混乱。"
  },
  {
    id: 2,
    numeral: "II",
    name: "握手",
    nameEn: "The Handshake",
    symbol: "🤝",
    prize: 5,
    prizeText: "5 BK",
    netGain: -5,
    type: "bk" as const,
    rarity: "common" as const,
    rarityText: "迷雾灰",
    weight: 20,
    story:
      "你走出工位，向旁边陌生的团队发出了第一个 SYN 请求。虽然只是简单的寒暄，虽然回应尚不明确，但信号已经发出。",
    twist:
      "价值不在于信息本身，而在于传输的过程。这次握手虽然亏损了时间，但你建立了比代码更稳固的协议——信任。",
    lore: "你付出了成本，但赢得了连接。"
  },
  {
    id: 3,
    numeral: "III",
    name: "迭代",
    nameEn: "The Iteration",
    symbol: "🐍",
    prize: 15,
    prizeText: "15 BK",
    netGain: 5,
    type: "bk" as const,
    rarity: "uncommon" as const,
    rarityText: "复古绿",
    weight: 22,
    story:
      "你删掉了写了三小时的代码，回滚到了上一个版本。看似在原地踏步，看似在做无用功，疲惫感袭来。",
    twist:
      "这不是倒退，这是蓄力。螺旋上升的轨迹在平面上看起来就是圆圈。你比上一次更接近真理了。",
    lore: "进一寸有一寸的欢喜。"
  },
  {
    id: 4,
    numeral: "IV",
    name: "锚点",
    nameEn: "The Totem",
    symbol: "☕",
    prize: 0,
    prizeText: "兑换券",
    netGain: -10,
    type: "item" as const,
    rarity: "epic" as const,
    rarityText: "星云紫",
    weight: 4,
    story:
      "在虚拟的海洋里漂流太久，你开始怀疑现实的触感。直到你摸到了那枚贴纸，喝到了那口水。",
    twist:
      "赛博世界的尽头是碳基生物的体温。虽然我们追求云端，但请不要忘记，是肉体承载着灵魂在飞翔。",
    lore: "连接虚拟与现实的信物。"
  },
  {
    id: 5,
    numeral: "V",
    name: "觉醒",
    nameEn: "The Awakening",
    symbol: "⚡",
    prize: 20,
    prizeText: "20 BK",
    netGain: 10,
    type: "bk" as const,
    rarity: "rare" as const,
    rarityText: "电光蓝",
    weight: 12,
    story:
      "凌晨三点，那个困扰你一整天的 Bug 突然迎刃而解。多巴胺在脑内疯狂分泌，你不再困倦，你进入了心流。",
    twist:
      "不是你解开了代码，是代码接纳了你。在那一刻，你不再是编写者，你是电流本身。",
    lore: "智慧涌现的奖赏。"
  },
  {
    id: 6,
    numeral: "VI",
    name: "涌现",
    nameEn: "The Emergence",
    symbol: "🌊",
    prize: 50,
    prizeText: "50 BK",
    netGain: 40,
    type: "bk" as const,
    rarity: "epic-red" as const,
    rarityText: "涌现红",
    weight: 4,
    story:
      "你的 Demo 跑通了。这不再是简单的功能堆砌，这是一种全新的可能性。哪怕只有一瞬间，你们的项目闪耀着改变世界的光芒。",
    twist:
      "你原以为自己在造一滴水，结果你掀起了海啸。这就是涌现，1+1 > 2 的奇迹。",
    lore: "创造力的爆发。"
  },
  {
    id: 7,
    numeral: "VII",
    name: "超级节点",
    nameEn: "The Singularity",
    symbol: "👑",
    prize: 100,
    prizeText: "100 BK",
    netGain: 90,
    type: "bk" as const,
    rarity: "legendary" as const,
    rarityText: "荣耀金",
    weight: 1,
    story:
      "你不再寻找连接，你成为了连接本身。资源、算力、人才向你汇聚。在这42小时的终局，你触碰到了上帝的指尖。",
    twist:
      "所有的代码终将过时，所有的项目终将重构。但你在这里点燃的火种，将顺着神经网络，传遍整个世界。你，就是神谕。",
    lore: "你成为了传说。"
  }
];

export const DEFAULT_SPIN_COST = 10;

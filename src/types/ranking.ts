/**
 * 排行榜相关类型定义
 * 
 * 对应后端 API:
 * - GET /api/public/rankings?type=wealth - 财富榜
 * - GET /api/public/rankings?type=investment - 投资回报率榜
 * - GET /api/v1/game/leaderboard?type=wealth - 游戏排行榜（旧接口）
 */

// ============= 排行榜类型 =============

/**
 * 排行榜类型
 */
export type RankingType = 'wealth' | 'investment' | 'investment_roi';

/**
 * 趋势类型
 */
export type TrendType = 'up' | 'down' | 'stable';

// ============= 排行榜项 =============

/**
 * 排行榜项（公共接口返回）
 */
export interface RankingItem {
  rank: number;
  name: string;
  avatar?: string;
  value: number;
  trend: TrendType;
}

/**
 * 排行榜响应
 */
export interface RankingResponse {
  list: RankingItem[];
}

// ============= 游戏排行榜项（旧接口格式） =============

/**
 * 游戏排行榜项
 */
export interface LeaderboardItem {
  rank: number;
  team_name: string;
  value: number;
}

// ============= ROI Rankings (New API) =============

/**
 * ROI排行榜项（新接口 GET /api/public/roi-rankings）
 */
export interface RoiRankingItem {
  rank: number;
  user_id: number;
  username: string;
  avatar: string;
  role: 'contestant' | 'experiencer' | 'visitor' | 'admin';
  roi: number;  // ROI percentage
  invested: number;  // Total invested amount
  returns: number;  // Total returns/gains
}

/**
 * ROI排行榜响应
 */
export interface RoiRankingResponse {
  list: RoiRankingItem[];
  current_user_rank: RoiRankingItem | null;
}

// ============= 查询参数 =============

/**
 * 排行榜查询参数
 */
export interface RankingParams {
  type: RankingType;
  limit?: number;
}


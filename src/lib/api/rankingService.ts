import apiClient from "./client";
import type { ApiResponse } from "../../types/api";
import type {
  RankingItem,
  RankingResponse,
  RankingType,
  RankingParams,
  LeaderboardItem,
  RoiRankingItem,
  RoiRankingResponse
} from "../../types/ranking";

// 重新导出类型
export type {
  RankingItem,
  RankingResponse,
  RankingType,
  RankingParams,
  LeaderboardItem,
  RoiRankingItem,
  RoiRankingResponse
};

/**
 * 排行榜 API 服务
 * 
 * 后端接口：
 * 1. GET /api/public/rankings?type=wealth - 财富榜（团队钱包余额）
 * 2. GET /api/public/rankings?type=investment - 投资回报率榜
 * 3. GET /api/v1/game/leaderboard?type=wealth - 游戏排行榜（旧接口）
 */

// ============= API 服务 =============

/**
 * 获取公共排行榜
 * 公开接口，无需认证
 * 
 * @param type - 排行榜类型：wealth（财富榜）或 investment（投资回报率榜）
 * @param limit - 返回数量限制，默认20，最大100
 */
export const getRankings = async (
  type: RankingType = 'wealth',
  limit: number = 20
): Promise<RankingItem[]> => {
  try {
    const response = await apiClient.get(`/public/rankings?type=${type}&limit=${limit}`) as ApiResponse<RankingResponse>;

    if (!response.data?.list) {
      return [];
    }

    return response.data.list;
  } catch (error) {
    console.error("[RankingService] 获取排行榜失败:", error);
    return [];
  }
};

/**
 * 获取财富排行榜
 */
export const getWealthRankings = async (limit: number = 20): Promise<RankingItem[]> => {
  return getRankings('wealth', limit);
};

/**
 * 获取投资回报率排行榜
 */
export const getInvestmentRankings = async (limit: number = 20): Promise<RankingItem[]> => {
  return getRankings('investment', limit);
};

/**
 * 获取ROI排行榜（新接口 /api/public/roi-rankings）
 * 返回用户ROI数据
 */
export const getRoiRankings = async (limit: number = 20): Promise<RankingItem[]> => {
  try {
    const response = await apiClient.get(`/public/roi-rankings?limit=${limit}`) as ApiResponse<RoiRankingResponse>;

    if (!response.data?.list) {
      return [];
    }

    // 将ROI排行榜数据转换为通用RankingItem格式
    return response.data.list.map(item => ({
      rank: item.rank,
      name: item.username,
      avatar: item.avatar,
      value: item.roi,  // ROI percentage as value
      trend: 'stable' as const
    }));
  } catch (error) {
    console.error("[RankingService] 获取ROI排行榜失败:", error);
    return [];
  }
};

/**
 * 获取游戏排行榜（旧接口，兼容用）
 * 
 * @param type - 排行榜类型：wealth 或 investment_roi
 */
export const getLeaderboard = async (
  type: 'wealth' | 'investment_roi' = 'wealth'
): Promise<LeaderboardItem[]> => {
  try {
    const response = await apiClient.get(`/v1/game/leaderboard?type=${type}`) as ApiResponse<LeaderboardItem[]>;

    if (!response.data) {
      return [];
    }

    return response.data;
  } catch (error) {
    console.error("[RankingService] 获取游戏排行榜失败:", error);
    return [];
  }
};

/**
 * 将旧格式排行榜数据转换为新格式
 */
export const convertLeaderboardToRanking = (items: LeaderboardItem[]): RankingItem[] => {
  return items.map(item => ({
    rank: item.rank,
    name: item.team_name,
    avatar: '',
    value: item.value,
    trend: 'stable' as const
  }));
};

/**
 * 智能获取排行榜（优先使用新接口，失败时回退到旧接口）
 */
export const getSmartRankings = async (
  type: RankingType = 'wealth',
  limit: number = 20
): Promise<RankingItem[]> => {
  // 优先尝试新接口
  const rankings = await getRankings(type, limit);

  if (rankings.length > 0) {
    return rankings;
  }

  // 回退到旧接口
  const leaderboardType = type === 'investment' ? 'investment_roi' : 'wealth';
  const leaderboard = await getLeaderboard(leaderboardType);

  return convertLeaderboardToRanking(leaderboard);
};

// ============= RankingsPage 兼容服务 =============
// 用于支持 RankingsPage.tsx 的 API 调用格式

import type { RankingResponseData, RankingItem as ApiRankingItem, RankScope } from "../../types/api";

/**
 * 获取资产排行榜（兼容 RankingsPage）
 * 与后端 /api/public/leaderboard 接口对接
 * 返回格式：{ code: 0, data: { team: { list, current_user_rank }, user: { list, current_user_rank } } }
 */
export const getAssetRankings = async (scope: RankScope = 'TEAM'): Promise<{
  code: number;
  message: string;
  data: RankingResponseData;
}> => {
  try {
    const response = await apiClient.get('/public/leaderboard') as ApiResponse<{
      team: { list: ApiRankingItem[]; current_user_rank: any | null };
      user: { list: ApiRankingItem[]; current_user_rank: any | null };
    }>;

    if (!response.data) {
      throw new Error('未获取到排行榜数据');
    }

    // 根据scope选择团队或个人数据
    const selectedData = scope === 'TEAM' ? response.data.team : response.data.user;

    const list: ApiRankingItem[] = (selectedData?.list || []).map((item: ApiRankingItem, index: number) => ({
      rank: item.rank ?? index + 1,
      display_name: item.display_name || '',
      avatar: item.avatar || '',
      balance: item.balance || 0,
      owner_id: item.owner_id || 0,
      role: item.role
    }));

    return {
      code: 0,
      message: 'success',
      data: {
        rank_scope: scope,
        list,
        current_user_rank: selectedData?.current_user_rank || null
      }
    };
  } catch (error: any) {
    console.error("[RankingService] 获取资产排行榜失败:", error);
    return {
      code: -1,
      message: error.message || '获取排行榜失败',
      data: {
        rank_scope: scope,
        list: [],
        current_user_rank: null
      }
    };
  }
};

/**
 * 获取完整排行榜数据（包含团队和个人）
 * 与后端 /api/public/leaderboard 接口对接
 */
export const getLeaderboardData = async (): Promise<{
  code: number;
  message: string;
  data: {
    team: RankingResponseData;
    user: RankingResponseData;
  };
}> => {
  try {
    const response = await apiClient.get('/public/leaderboard') as ApiResponse<{
      team: { list: ApiRankingItem[]; current_user_rank: any | null };
      user: { list: ApiRankingItem[]; current_user_rank: any | null };
    }>;

    if (!response.data) {
      throw new Error('未获取到排行榜数据');
    }

    // 处理团队数据
    const teamList: ApiRankingItem[] = (response.data.team?.list || []).map((item: ApiRankingItem, index: number) => ({
      rank: item.rank ?? index + 1,
      display_name: item.display_name || '',
      avatar: item.avatar || '',
      balance: item.balance || 0,
      owner_id: item.owner_id || 0,
      role: item.role
    }));

    // 处理个人数据
    const userList: ApiRankingItem[] = (response.data.user?.list || []).map((item: ApiRankingItem, index: number) => ({
      rank: item.rank ?? index + 1,
      display_name: item.display_name || '',
      avatar: item.avatar || '',
      balance: item.balance || 0,
      owner_id: item.owner_id || 0,
      role: item.role
    }));

    return {
      code: 0,
      message: 'success',
      data: {
        team: {
          rank_scope: 'TEAM' as RankScope,
          list: teamList,
          current_user_rank: response.data.team?.current_user_rank || null
        },
        user: {
          rank_scope: 'USER' as RankScope,
          list: userList,
          current_user_rank: response.data.user?.current_user_rank || null
        }
      }
    };
  } catch (error: any) {
    console.error("[RankingService] 获取排行榜数据失败:", error);
    return {
      code: -1,
      message: error.message || '获取排行榜失败',
      data: {
        team: {
          rank_scope: 'TEAM' as RankScope,
          list: [],
          current_user_rank: null
        },
        user: {
          rank_scope: 'USER' as RankScope,
          list: [],
          current_user_rank: null
        }
      }
    };
  }
};

/**
 * 命名导出的 rankingService 对象
 * 用于 RankingsPage.tsx 的兼容调用
 */
export const rankingService = {
  getRankings: getAssetRankings,
  getLeaderboardData
};

export default {
  getRankings,
  getWealthRankings,
  getInvestmentRankings,
  getRoiRankings,
  getLeaderboard,
  convertLeaderboardToRanking,
  getSmartRankings,
  getAssetRankings,
  getLeaderboardData,
  rankingService
};


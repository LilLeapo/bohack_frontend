import apiClient from "./client";
import type { ApiResponse, RankingResponseData } from "../../types/api";

export const rankingService = {
  /**
   * 获取排行榜
   * @param type wealth (默认) 或 investment
   * @param limit 数量限制 (默认100)
   */
  getRankings: async (type: string = "wealth", limit: number = 100): Promise<ApiResponse<RankingResponseData>> => {
    return apiClient.get(`/public/leaderboard`, {
      params: { type, limit }
    });
  }
};


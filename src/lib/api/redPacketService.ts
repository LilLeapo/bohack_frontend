import apiClient from "./client";
import type { ApiResponse } from "../../types/api";
import type { 
  CheckRedPacketResponse, 
  ClaimRedPacketResponse, 
  RedPacketClaimItem 
} from "../../types/redPacket";

export const redPacketService = {
  /**
   * 检查是否有活跃红包
   * 建议轮询间隔: 10-30秒
   */
  async checkRedPacket(): Promise<ApiResponse<CheckRedPacketResponse>> {
    return apiClient.get("/api/v1/game/red-packet/check");
  },

  /**
   * 领取红包
   * 注意：需要处理并发和防抖
   */
  async claimRedPacket(): Promise<ApiResponse<ClaimRedPacketResponse>> {
    return apiClient.post("/api/v1/game/red-packet/claim");
  },

  /**
   * 获取用户的领取记录 (可选，预留接口)
   */
  async getMyClaims(): Promise<ApiResponse<RedPacketClaimItem[]>> {
    return apiClient.get("/api/v1/game/red-packet/my-claims");
  }
};

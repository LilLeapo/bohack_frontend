import apiClient from "./client";
import type { ApiResponse } from "../../types/api";
import type { 
  CheckRedPacketResponse, 
  ClaimRedPacketResponse, 
  RedPacketClaimItem 
} from "../../types/redPacket";

/**
 * 红包服务 API
 * 
 * 后端接口：
 * - GET /api/v1/game/red-packet/check - 检查活跃红包
 * - POST /api/v1/game/red-packet/claim - 领取红包
 * - GET /api/v1/game/red-packet/my-claims - 获取领取记录
 * 
 * 注意：client.ts 的 baseURL 已经是 /api，所以这里只需要 /v1/game/red-packet/...
 */
export const redPacketService = {
  /**
   * 检查是否有活跃红包
   * 建议轮询间隔: 10-30秒
   */
  async checkRedPacket(): Promise<ApiResponse<CheckRedPacketResponse>> {
    return apiClient.get("/v1/game/red-packet/check");
  },

  /**
   * 领取红包
   * 注意：需要处理并发和防抖
   * 
   * 响应示例（成功）：
   * { success: true, amount: 4.5, message: "恭喜获得 4.5 BK！" }
   * 
   * 响应示例（失败）：
   * { success: false, amount: 0, message: "您已经领取过该红包" }
   */
  async claimRedPacket(): Promise<ApiResponse<ClaimRedPacketResponse>> {
    return apiClient.post("/v1/game/red-packet/claim");
  },

  /**
   * 获取用户的领取记录
   */
  async getMyClaims(): Promise<ApiResponse<RedPacketClaimItem[]>> {
    return apiClient.get("/v1/game/red-packet/my-claims");
  }
};

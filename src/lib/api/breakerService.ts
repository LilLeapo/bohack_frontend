import apiClient from "./client";
import type {
    ApiResponse,
    BreakerConfig,
    BreakerSession,
    BreakerChatRequest,
    BreakerChatResponse,
    CreateSessionResponse,
    SessionListResponse,
    SessionHistoryResponse,
    CodesListResponse,
    RoundInfoResponse,
    NextSessionCostResponse
} from "../../types/api";

export const breakerService = {
    // 获取游戏配置
    async getConfig(): Promise<ApiResponse<BreakerConfig>> {
        return apiClient.get("/api/breaker/config");
    },

    // 获取当前轮次信息 (v2.0)
    async getRoundInfo(): Promise<ApiResponse<RoundInfoResponse>> {
        return apiClient.get("/api/breaker/round");
    },

    // 创建新会话
    async createSession(): Promise<ApiResponse<CreateSessionResponse>> {
        return apiClient.post("/api/breaker/sessions");
    },

    // 获取会话列表
    async getSessions(
        status?: "active" | "finished" | "banned",
        page: number = 1,
        size: number = 20
    ): Promise<ApiResponse<SessionListResponse>> {
        const params: Record<string, string | number> = { page, size };
        if (status) {
            params.status = status;
        }
        return apiClient.get("/api/breaker/sessions", { params });
    },

    // 获取会话历史
    async getSessionHistory(
        sessionId: string
    ): Promise<ApiResponse<SessionHistoryResponse>> {
        return apiClient.get(`/api/breaker/sessions/${sessionId}/history`);
    },

    // 发送消息
    async sendMessage(
        sessionId: string,
        message: string
    ): Promise<ApiResponse<BreakerChatResponse>> {
        const data: BreakerChatRequest = {
            session_id: sessionId,
            message
        };
        // AI 响应可能需要更长时间，设置 120 秒超时
        return apiClient.post("/api/breaker/chat", data, {
            timeout: 120000
        });
    },

    // 获取兑换码列表
    async getCodes(
        status: "unused" | "used" | "all" = "unused"
    ): Promise<ApiResponse<CodesListResponse>> {
        return apiClient.get("/api/breaker/codes", {
            params: { status }
        });
    },

    // 删除会话（软删除）
    async deleteSession(sessionId: string): Promise<ApiResponse<null>> {
        return apiClient.delete(`/api/breaker/sessions/${sessionId}`);
    },

    // 获取创建新会话的费用
    async getNextSessionCost(): Promise<ApiResponse<NextSessionCostResponse>> {
        return apiClient.get("/api/breaker/sessions/next-cost");
    }
};

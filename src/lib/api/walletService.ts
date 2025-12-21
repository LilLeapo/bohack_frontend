import apiClient from "./client";
import type { ApiResponse } from "../../types/api";
import type {
  UserToTeamTransferRequest,
  UserToTeamTransferResponse,
  TeamToUserTransferRequest,
  TeamToUserTransferResponse,
  MergeAssetsRequest,
  MergeAssetsResponse,
  TransferHistoryResponse
} from "../../types/wallet";

/**
 * 钱包/转账 API 服务
 * 
 * 后端接口：
 * 1. POST /api/transfer/user-to-team - 用户转账到团队
 * 2. POST /api/transfer/team-to-user - 团队转账给用户（仅队长）
 * 3. POST /api/v1/game/teams/merge-assets - 合并所有成员资产到团队（危险操作）
 * 4. GET /api/transfer/history - 获取转账历史（可选，后端待实现）
 */

// 生成唯一的客户端事务ID（用于幂等性保护）
export const generateClientTxnId = (prefix: string, uid: number | string): string => {
  return `${prefix}_${uid}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
};

// 用户钱包 -> 团队钱包（充值/出资）
export const transferUserToTeam = async (
  amount: number,
  uid: number
): Promise<UserToTeamTransferResponse> => {
  const client_txn_id = generateClientTxnId('team_deposit', uid);
  
  const request: UserToTeamTransferRequest = {
    amount,
    client_txn_id
  };

  console.log("[WalletService] 用户->团队转账:", { amount, client_txn_id });

  const response = await apiClient.post("/api/transfer/user-to-team", request) as ApiResponse<UserToTeamTransferResponse>;
  
  if (!response.data) {
    throw new Error("转账失败：响应数据为空");
  }

  console.log("[WalletService] 转账成功:", response.data);
  return response.data;
};

// 团队钱包 -> 用户钱包（队长发放/报销）
export const transferTeamToUser = async (
  amount: number,
  targetUid: number,
  teamId: number
): Promise<TeamToUserTransferResponse> => {
  const client_txn_id = generateClientTxnId('team_withdraw', teamId);
  
  const request: TeamToUserTransferRequest = {
    amount,
    target_uid: targetUid,
    client_txn_id
  };

  console.log("[WalletService] 团队->用户转账:", { amount, targetUid, client_txn_id });

  const response = await apiClient.post("/api/transfer/team-to-user", request) as ApiResponse<TeamToUserTransferResponse>;
  
  if (!response.data) {
    throw new Error("转账失败：响应数据为空");
  }

  console.log("[WalletService] 转账成功:", response.data);
  return response.data;
};

// 合并所有成员资产到团队（危险操作，不可逆）
export const mergeAssetsToTeam = async (): Promise<MergeAssetsResponse> => {
  const request: MergeAssetsRequest = {
    confirm: true
  };

  console.warn("[WalletService] 执行危险操作：合并所有成员资产到团队");

  const response = await apiClient.post("/api/v1/game/teams/merge-assets", request) as ApiResponse<MergeAssetsResponse>;
  
  if (!response.data) {
    throw new Error("合并资产失败：响应数据为空");
  }

  console.log("[WalletService] 合并完成:", response.data);
  return response.data;
};

// 获取转账历史（可选接口，后端待实现）
export const getTransferHistory = async (
  page: number = 1,
  pageSize: number = 20
): Promise<TransferHistoryResponse> => {
  try {
    const response = await apiClient.get(`/api/transfer/history?page=${page}&page_size=${pageSize}`) as ApiResponse<TransferHistoryResponse>;
    
    if (!response.data) {
      return { history: [], total: 0, page: 1, page_size: pageSize };
    }

    return response.data;
  } catch (error) {
    console.warn("[WalletService] 获取转账历史失败（接口可能未实现）:", error);
    return { history: [], total: 0, page: 1, page_size: pageSize };
  }
};

// 统一错误处理：从后端响应中提取错误消息
export const extractErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null) {
    const err = error as Record<string, unknown>;
    // 优先使用 message 字段
    if (typeof err.message === 'string' && err.message) {
      return err.message;
    }
    // 其次使用 detail 字段（HTTPException）
    if (typeof err.detail === 'string' && err.detail) {
      return err.detail;
    }
    // 尝试从 data 中提取
    if (typeof err.data === 'object' && err.data !== null) {
      const data = err.data as Record<string, unknown>;
      if (typeof data.message === 'string') return data.message;
      if (typeof data.detail === 'string') return data.detail;
    }
  }
  return "操作失败，请稍后重试";
};

import apiClient from "./client";
import type { ApiResponse } from "../../types/api";
import type {
  P2PTransferRequest,
  P2PTransferResponse,
  UserToTeamRequest,
  UserToTeamResponse,
  TeamToUserRequest,
  TeamToUserResponse,
  Transaction,
  TransferHistoryParams,
  TransferHistoryResponse
} from "../../types/transfer";

// 重新导出类型，保持向后兼容
export type {
  P2PTransferRequest,
  P2PTransferResponse,
  UserToTeamRequest,
  UserToTeamResponse,
  TeamToUserRequest,
  TeamToUserResponse,
  Transaction,
  TransferHistoryParams,
  TransferHistoryResponse
};

/**
 * 转账服务 API
 * 
 * 后端接口：
 * 1. POST /api/transfer/p2p - P2P 用户间转账
 * 2. POST /api/transfer/user-to-team - 用户→团队转账（充值）
 * 3. POST /api/transfer/team-to-user - 团队→用户转账（队长发放）
 * 4. GET /api/transfer/history - 查询流水
 */

// ============= 工具函数 =============

/**
 * 生成唯一的客户端交易ID（用于幂等性保护）
 * @param prefix - 前缀标识交易类型
 * @param id - 用户UID或团队ID
 */
export const generateClientTxnId = (prefix: string, id: number): string => {
  return `${prefix}_${id}_${Date.now()}`;
};

// ============= API 服务 =============

/**
 * P2P 用户间转账
 * 💰 用户钱包 → 💰 用户钱包
 * 
 * @param request.to_uid - 接收方用户UID
 * @param request.amount - 转账金额
 * @param request.client_txn_id - 客户端交易ID（防重复）
 * @param request.memo - 转账备注（可选）
 */
export const p2pTransfer = async (request: P2PTransferRequest): Promise<P2PTransferResponse> => {
  const response = await apiClient.post("/transfer/p2p", request) as ApiResponse<P2PTransferResponse>;
  
  if (!response.data) {
    throw new Error("转账失败：响应数据为空");
  }
  
  return response.data;
};

/**
 * 用户→团队转账（团队充值/出资）
 * 💰 用户钱包 → 🏢 团队钱包
 * 权限：必须已加入团队
 * 
 * @param request.team_id - 目标团队ID
 * @param request.amount - 转账金额
 * @param request.client_txn_id - 客户端交易ID（防重复）
 * @param request.memo - 转账备注（可选）
 */
export const userToTeamTransfer = async (request: UserToTeamRequest): Promise<UserToTeamResponse> => {
  const response = await apiClient.post("/transfer/user-to-team", request) as ApiResponse<UserToTeamResponse>;
  
  if (!response.data) {
    throw new Error("转账失败：响应数据为空");
  }
  
  return response.data;
};

/**
 * 团队→用户转账（队长发放/报销）
 * 🏢 团队钱包 → 💰 用户钱包
 * 权限：必须是队长
 * 
 * @param request.team_id - 团队ID
 * @param request.to_uid - 接收方用户UID（必须是团队成员）
 * @param request.amount - 转账金额
 * @param request.client_txn_id - 客户端交易ID（防重复）
 * @param request.memo - 转账备注（可选）
 */
export const teamToUserTransfer = async (request: TeamToUserRequest): Promise<TeamToUserResponse> => {
  const response = await apiClient.post("/transfer/team-to-user", request) as ApiResponse<TeamToUserResponse>;
  
  if (!response.data) {
    throw new Error("转账失败：响应数据为空");
  }
  
  return response.data;
};

/**
 * 查询流水（个人/团队）
 * @param params.scope - 查询范围：'user' 或 'team'
 * @param params.team_id - 团队ID（scope=team 时可选）
 * @param params.types - 类型筛选，逗号分隔（如 'TEAM_DEPOSIT,TEAM_WITHDRAW'）
 * @param params.page - 页码
 * @param params.size - 每页条数
 */
export const getTransferHistory = async (params: TransferHistoryParams = {}): Promise<TransferHistoryResponse> => {
  const queryParams = new URLSearchParams();
  
  if (params.scope) queryParams.append('scope', params.scope);
  if (params.team_id) queryParams.append('team_id', params.team_id.toString());
  if (params.types) queryParams.append('types', params.types);
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.size) queryParams.append('size', params.size.toString());
  
  const queryString = queryParams.toString();
  const url = queryString ? `/transfer/history?${queryString}` : '/transfer/history';
  
  const response = await apiClient.get(url) as ApiResponse<TransferHistoryResponse>;
  
  if (!response.data) {
    return {
      scope: params.scope || 'user',
      page: params.page || 1,
      size: params.size || 20,
      total: 0,
      list: []
    };
  }
  
  return response.data;
};

/**
 * 获取用户交易记录
 */
export const getUserHistory = async (page: number = 1, size: number = 20): Promise<TransferHistoryResponse> => {
  return getTransferHistory({ scope: 'user', page, size });
};

/**
 * 获取团队交易记录
 */
export const getTeamHistory = async (teamId?: number, page: number = 1, size: number = 20): Promise<TransferHistoryResponse> => {
  return getTransferHistory({ scope: 'team', team_id: teamId, page, size });
};

// ============= 错误处理工具 =============

/**
 * 统一错误消息提取
 * 后端可能返回 message 或 detail
 */
export const extractErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null) {
    const err = error as Record<string, unknown>;
    if (typeof err.message === 'string') return err.message;
    if (typeof err.detail === 'string') return err.detail;
  }
  return '操作失败，请稍后重试';
};

/**
 * 获取交易类型的中文显示
 */
export const getTransactionTypeText = (type: string): string => {
  const typeMap: Record<string, string> = {
    TRANSFER: "P2P转账",
    TEAM_DEPOSIT: "团队充值",
    TEAM_WITHDRAW: "团队发放",
    CHECKIN: "签到奖励",
    RED_PACKET: "红包",
    TAROT: "塔罗抽卡",
    ADMIN_ISSUE: "管理员发放",
    MERGE: "资产合并",
    spend_ad: "广告消费",
  };
  return typeMap[type] || type;
};

export default {
  p2pTransfer,
  userToTeamTransfer,
  teamToUserTransfer,
  getTransferHistory,
  getUserHistory,
  getTeamHistory,
  generateClientTxnId,
  extractErrorMessage,
  getTransactionTypeText
};

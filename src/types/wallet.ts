// 钱包相关类型定义

// 用户钱包信息
export interface UserWallet {
  balance: number;  // 用户BK余额 (users.bk_balance)
}

// 团队钱包信息
export interface TeamWallet {
  teamId: number;
  teamName: string;
  totalBalance: number;  // 团队BK余额 (teams.total_bk_balance)
  leaderUid: number;     // 队长UID
}

// 转账请求基础接口
interface TransferBaseRequest {
  amount: number;
  client_txn_id: string;  // 前端生成的唯一事务ID，用于幂等性保护
}

// 用户 -> 团队 转账请求
export interface UserToTeamTransferRequest extends TransferBaseRequest {}

// 用户 -> 团队 转账响应
export interface UserToTeamTransferResponse {
  user_balance: number;   // 转账后用户余额
  team_balance: number;   // 转账后团队余额
  txn_id: string;         // 后端事务ID
}

// 团队 -> 用户 转账请求
export interface TeamToUserTransferRequest extends TransferBaseRequest {
  target_uid: number;     // 接收方用户UID（必须是团队成员）
}

// 团队 -> 用户 转账响应
export interface TeamToUserTransferResponse {
  user_balance: number;   // 接收方用户余额
  team_balance: number;   // 转账后团队余额
  txn_id: string;         // 后端事务ID
}

// 合并资产到团队请求（危险操作）
export interface MergeAssetsRequest {
  confirm: boolean;       // 必须为true才能执行
}

// 合并资产响应
export interface MergeAssetsResponse {
  team_balance: number;   // 合并后团队余额
  merged_count: number;   // 合并的成员数量
  merged_amount: number;  // 合并的总金额
}

// 转账历史记录项
export interface TransferHistoryItem {
  txn_id: string;
  type: 'user_to_team' | 'team_to_user' | 'system_reward' | 'game_reward';
  amount: number;
  from_uid?: number;
  from_name?: string;
  to_uid?: number;
  to_name?: string;
  team_id?: number;
  team_name?: string;
  created_at: string;
  description?: string;
}

// 转账历史响应
export interface TransferHistoryResponse {
  history: TransferHistoryItem[];
  total: number;
  page: number;
  page_size: number;
}

// 生成客户端事务ID的工具函数类型
export type GenerateClientTxnId = (prefix: string, uid: number | string) => string;

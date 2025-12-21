/**
 * 转账相关类型定义
 * 
 * 对应后端 API:
 * - POST /api/transfer/p2p - P2P 用户间转账
 * - POST /api/transfer/user-to-team - 用户→团队转账（充值）
 * - POST /api/transfer/team-to-user - 团队→用户转账（队长发放）
 * - GET /api/transfer/history - 查询流水
 */

// ============= 交易类型枚举 =============

/**
 * 交易类型
 */
export type TransactionType = 
  | 'TRANSFER'       // P2P转账
  | 'TEAM_DEPOSIT'   // 团队充值（用户→团队）
  | 'TEAM_WITHDRAW'  // 团队发放（团队→用户）
  | 'CHECKIN'        // 签到奖励
  | 'RED_PACKET'     // 红包
  | 'TAROT'          // 塔罗抽卡
  | 'ADMIN_ISSUE'    // 管理员发放
  | 'MERGE'          // 资产合并
  | 'spend_ad';      // 广告消费

/**
 * 交易状态
 */
export type TransactionStatus = 'SUCCESS' | 'PENDING' | 'FAILED';

// ============= P2P 转账 =============

/**
 * P2P 转账请求
 */
export interface P2PTransferRequest {
  to_uid: number;
  amount: number;
  client_txn_id: string;
  memo?: string;
}

/**
 * P2P 转账响应
 */
export interface P2PTransferResponse {
  txn_id: number;
  current_balance: number;
}

// ============= 用户→团队转账 =============

/**
 * 用户→团队转账请求
 */
export interface UserToTeamRequest {
  team_id: number;
  amount: number;
  client_txn_id: string;
  memo?: string;
}

/**
 * 用户→团队转账响应
 */
export interface UserToTeamResponse {
  txn_id: number;
  user_balance: number;
  team_balance: number;
  status: TransactionStatus;
}

// ============= 团队→用户转账 =============

/**
 * 团队→用户转账请求（队长操作）
 */
export interface TeamToUserRequest {
  team_id: number;
  to_uid: number;
  amount: number;
  client_txn_id: string;
  memo?: string;
}

/**
 * 团队→用户转账响应
 */
export interface TeamToUserResponse {
  txn_id: number;
  user_balance: number;  // 接收方余额
  team_balance: number;
  status: TransactionStatus;
}

// ============= 交易记录 =============

/**
 * 交易记录
 */
export interface Transaction {
  txn_id: number;
  from_uid: number | null;
  to_uid: number | null;
  team_id: number | null;
  amount: number;
  type: TransactionType;
  description: string;
  status: string;
  created_at: string;
}

/**
 * 流水查询参数
 */
export interface TransferHistoryParams {
  scope?: 'user' | 'team';
  team_id?: number;
  types?: string;
  page?: number;
  size?: number;
}

/**
 * 流水查询响应
 */
export interface TransferHistoryResponse {
  scope: 'user' | 'team';
  page: number;
  size: number;
  total: number;
  list: Transaction[];
}


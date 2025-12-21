export interface CheckRedPacketResponse {
  has_active: boolean;          // 是否有活跃红包
  event_id?: number;            // 红包ID
  type?: 'random' | 'fixed';    // 红包类型：拼手气 或 普通
  remaining_packets?: number;   // 剩余个数
  remaining_amount?: number;    // 剩余金额
  total_packets?: number;       // 总个数
  user_claimed?: boolean;       // 当前用户是否已领取
  expires_at?: string;          // 过期时间 (ISO 8601)
}

export interface ClaimRedPacketResponse {
  success: boolean;             // 是否领取成功
  event_id?: number;            // 红包ID
  amount: number;               // 领取金额 (失败为0)
  message: string;              // 提示信息
}

export interface RedPacketClaimItem {
  claim_id: number;
  event_id: number;
  amount: number;
  claimed_at: string;
}

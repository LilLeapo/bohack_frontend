/**
 * 团队相关类型定义
 * 
 * 对应后端 API:
 * - POST /api/v1/game/teams - 创建团队
 * - POST /api/v1/game/teams/{team_id}/join - 加入团队
 * - GET /api/v1/game/teams - 获取所有团队列表
 * - GET /api/v1/game/teams/me - 获取我的团队信息
 * - POST /api/v1/game/teams/merge-assets - 合并资产到团队
 */

// ============= 基础类型 =============

/**
 * 用户角色
 */
export type UserRole = 'visitor' | 'contestant' | 'experiencer';

/**
 * 团队成员
 */
export interface TeamMember {
  uid: number;
  username: string;
  role: UserRole;
  bk_balance: number;
}

/**
 * 团队基础信息
 */
export interface Team {
  team_id: number;
  team_name: string;
  leader_uid: number;
  leader_name?: string;
  total_bk_balance: number;
  current_valuation: number;
  total_shares: number;
  created_at: string;
  members?: TeamMember[];
}

/**
 * 团队列表项（公开接口返回）
 */
export interface TeamListItem {
  team_id: number;
  team_name: string;
  leader_name: string;
  leader_uid?: number;
  total_bk_balance?: number;
  current_valuation: number;
  total_shares?: number;
  members: TeamMember[];
}

// ============= API 请求/响应类型 =============

/**
 * 创建团队请求
 */
export interface CreateTeamRequest {
  team_name: string;
}

/**
 * 创建团队响应
 */
export interface CreateTeamResponse {
  team_id: number;
  team_name: string;
}

/**
 * 加入团队响应
 */
export interface JoinTeamResponse {
  joined: boolean;
  team_id: number;
}

/**
 * 合并资产请求
 */
export interface MergeAssetsRequest {
  team_id: number;
}

/**
 * 合并资产响应
 */
export interface MergeAssetsResponse {
  merged: boolean;
  team_id: number;
  amount: number;
}

/**
 * 我的团队信息（GET /api/v1/game/teams/me 响应）
 */
export interface MyTeamInfo {
  team_id: number;
  team_name: string;
  leader_uid: number;
  leader_name: string;
  total_bk_balance: number;
  current_valuation: number;
  is_leader: boolean;
  members: TeamMember[];
}


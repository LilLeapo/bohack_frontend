// 团队相关类型定义

// 团队成员信息
export interface TeamMember {
  uid: number;
  username: string;
  avatarUrl: string | null;
  role: 'leader' | 'member';
  joinedAt: string;
  bkBalance?: number;  // 个人BK余额（仅队长可见）
}

// 团队详细信息
export interface Team {
  teamId: number;
  teamName: string;
  totalBkBalance: number;   // 团队BK余额
  leaderUid: number;        // 队长UID
  leaderName: string;       // 队长用户名
  members: TeamMember[];    // 团队成员列表
  memberCount: number;      // 成员数量
  createdAt: string;
  updatedAt: string;
}

// 我的团队信息（简化版）
export interface MyTeamInfo {
  teamId: number;
  teamName: string;
  totalBkBalance: number;
  leaderUid: number;
  leaderName: string;
  isLeader: boolean;        // 当前用户是否为队长
  memberCount: number;
  members: TeamMember[];
}

// 团队列表项（用于排行榜等）
export interface TeamListItem {
  teamId: number;
  teamName: string;
  totalBkBalance: number;
  leaderName: string;
  memberCount: number;
  rank?: number;
}

// 获取团队列表请求参数
export interface GetTeamsParams {
  page?: number;
  pageSize?: number;
  sortBy?: 'balance' | 'created_at' | 'member_count';
  sortOrder?: 'asc' | 'desc';
}

// 团队列表响应
export interface TeamsListResponse {
  teams: TeamListItem[];
  total: number;
  page: number;
  pageSize: number;
}

// 创建团队请求
export interface CreateTeamRequest {
  teamName: string;
}

// 加入团队请求
export interface JoinTeamRequest {
  teamId: number;
  inviteCode?: string;
}

// 离开团队请求（无参数）
export interface LeaveTeamRequest {}

// 团队邀请码
export interface TeamInviteCode {
  code: string;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
}

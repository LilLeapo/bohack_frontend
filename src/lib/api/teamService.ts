import apiClient from "./client";
import type { ApiResponse } from "../../types/api";
import type {
  Team,
  MyTeamInfo,
  TeamListItem,
  TeamMember,
  GetTeamsParams,
  TeamsListResponse,
  CreateTeamRequest,
  JoinTeamRequest,
  TeamInviteCode
} from "../../types/team";

/**
 * 团队 API 服务
 * 
 * 后端接口：
 * 1. GET /api/v1/game/teams - 获取团队列表
 * 2. GET /api/v1/game/teams/me - 获取我的团队信息（建议后端新增）
 * 3. POST /api/v1/game/teams - 创建团队
 * 4. POST /api/v1/game/teams/join - 加入团队
 * 5. POST /api/v1/game/teams/leave - 离开团队
 */

// 获取团队列表
export const getTeamsList = async (params?: GetTeamsParams): Promise<TeamsListResponse> => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.pageSize) queryParams.append('page_size', params.pageSize.toString());
  if (params?.sortBy) queryParams.append('sort_by', params.sortBy);
  if (params?.sortOrder) queryParams.append('sort_order', params.sortOrder);

  const queryString = queryParams.toString();
  const url = `/api/v1/game/teams${queryString ? `?${queryString}` : ''}`;

  const response = await apiClient.get(url) as ApiResponse<TeamsListResponse>;
  
  if (!response.data) {
    return { teams: [], total: 0, page: 1, pageSize: 20 };
  }

  return response.data;
};

// 获取我的团队信息
// 注意：此接口后端可能尚未实现，需要先调用 getTeamsList 筛选
export const getMyTeamInfo = async (currentUid: number): Promise<MyTeamInfo | null> => {
  try {
    // 尝试调用专用接口（后端可能已实现）
    const response = await apiClient.get("/api/v1/game/teams/me") as ApiResponse<MyTeamInfo>;
    if (response.data) {
      return {
        ...response.data,
        isLeader: response.data.leaderUid === currentUid
      };
    }
  } catch (error) {
    console.log("[TeamService] 专用接口未实现，尝试从团队列表获取");
  }

  // 降级方案：从用户信息或团队列表中获取
  // 这里需要后端配合，暂时返回 null
  return null;
};

// 根据团队ID获取团队详情
export const getTeamById = async (teamId: number): Promise<Team | null> => {
  try {
    const response = await apiClient.get(`/api/v1/game/teams/${teamId}`) as ApiResponse<Team>;
    return response.data || null;
  } catch (error) {
    console.error("[TeamService] 获取团队详情失败:", error);
    return null;
  }
};

// 获取团队成员列表
export const getTeamMembers = async (teamId: number): Promise<TeamMember[]> => {
  try {
    const response = await apiClient.get(`/api/v1/game/teams/${teamId}/members`) as ApiResponse<{ members: TeamMember[] }>;
    return response.data?.members || [];
  } catch (error) {
    console.error("[TeamService] 获取团队成员失败:", error);
    return [];
  }
};

// 创建团队
export const createTeam = async (teamName: string): Promise<Team | null> => {
  const request: CreateTeamRequest = { teamName };

  try {
    const response = await apiClient.post("/api/v1/game/teams", request) as ApiResponse<Team>;
    return response.data || null;
  } catch (error) {
    console.error("[TeamService] 创建团队失败:", error);
    throw error;
  }
};

// 加入团队
export const joinTeam = async (teamId: number, inviteCode?: string): Promise<boolean> => {
  const request: JoinTeamRequest = { teamId, inviteCode };

  try {
    await apiClient.post("/api/v1/game/teams/join", request);
    return true;
  } catch (error) {
    console.error("[TeamService] 加入团队失败:", error);
    throw error;
  }
};

// 离开团队
export const leaveTeam = async (): Promise<boolean> => {
  try {
    await apiClient.post("/api/v1/game/teams/leave", {});
    return true;
  } catch (error) {
    console.error("[TeamService] 离开团队失败:", error);
    throw error;
  }
};

// 生成团队邀请码（仅队长）
export const generateInviteCode = async (teamId: number): Promise<TeamInviteCode | null> => {
  try {
    const response = await apiClient.post(`/api/v1/game/teams/${teamId}/invite-code`, {}) as ApiResponse<TeamInviteCode>;
    return response.data || null;
  } catch (error) {
    console.error("[TeamService] 生成邀请码失败:", error);
    return null;
  }
};

// 从用户Profile接口获取团队信息的辅助函数
// 当用户已加入团队时，从用户信息中提取team_id
export const extractTeamIdFromUser = (user: { team_id?: number; teamId?: number } | null): number | null => {
  if (!user) return null;
  return user.team_id ?? user.teamId ?? null;
};

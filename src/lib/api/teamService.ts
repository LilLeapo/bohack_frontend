import apiClient from "./client";
import type { ApiResponse } from "../../types/api";
import type {
  Team,
  TeamListItem,
  TeamMember,
  CreateTeamRequest,
  CreateTeamResponse,
  JoinTeamResponse,
  MergeAssetsRequest,
  MergeAssetsResponse,
  MyTeamInfo
} from "../../types/team";

// 重新导出类型，保持向后兼容
export type {
  Team,
  TeamListItem,
  TeamMember,
  CreateTeamRequest,
  CreateTeamResponse,
  JoinTeamResponse,
  MergeAssetsRequest,
  MergeAssetsResponse,
  MyTeamInfo
};

/**
 * 团队管理 API 服务
 * 
 * 后端接口：
 * 1. POST /api/v1/game/teams - 创建团队
 * 2. POST /api/v1/game/teams/{team_id}/join - 加入团队
 * 3. GET /api/v1/game/teams - 获取所有团队列表
 * 4. GET /api/v1/game/teams/me - 获取我的团队信息
 * 5. POST /api/v1/game/teams/merge-assets - 合并资产到团队
 */

// ============= API 服务 =============

/**
 * 获取所有团队列表
 * 公开接口，无需认证
 */
export const getAllTeams = async (): Promise<TeamListItem[]> => {
  const response = await apiClient.get("/v1/game/teams") as ApiResponse<TeamListItem[]>;

  if (!response.data) {
    return [];
  }

  return response.data;
};

/**
 * 创建团队
 * 权限：只有 contestant 可以创建
 */
export const createTeam = async (request: CreateTeamRequest): Promise<CreateTeamResponse> => {
  const response = await apiClient.post("/v1/game/teams", request) as ApiResponse<CreateTeamResponse>;

  if (!response.data) {
    throw new Error("创建团队失败：响应数据为空");
  }

  return response.data;
};

/**
 * 加入团队
 * 权限：只有 contestant 可以加入
 */
export const joinTeam = async (teamId: number): Promise<JoinTeamResponse> => {
  const response = await apiClient.post(`/v1/game/teams/${teamId}/join`) as ApiResponse<JoinTeamResponse>;

  if (!response.data) {
    throw new Error("加入团队失败：响应数据为空");
  }

  return response.data;
};

/**
 * 合并资产到团队
 * 将团队所有成员的个人 BK 余额合并到团队账户
 * ⚠️ 危险操作：会清零所有成员个人钱包，不可逆！
 * 权限：只有 contestant 且必须为该团队成员
 */
export const mergeAssets = async (request: MergeAssetsRequest): Promise<MergeAssetsResponse> => {
  const response = await apiClient.post("/v1/game/teams/merge-assets", request) as ApiResponse<MergeAssetsResponse>;

  if (!response.data) {
    throw new Error("合并资产失败：响应数据为空");
  }

  return response.data;
};

/**
 * 踢出团队成员
 * 权限：只有 Team Leader 可以操作
 */
export const kickMember = async (teamId: number, memberUid: number): Promise<void> => {
  await apiClient.post(`/v1/game/teams/${teamId}/kick`, {
    member_uid: memberUid
  });
};

/**
 * 更新团队信息
 * 权限：只有 Team Leader 可以操作
 */
export const updateTeamInfo = async (teamId: number, teamName: string): Promise<void> => {
  await apiClient.put(`/v1/game/teams/${teamId}`, {
    team_name: teamName
  });
};

/**
 * 解散团队
 * 权限：只有 Team Leader 可以操作
 * 条件：团队中只剩队长一人时才能解散
 * 效果：解散后队长的 team_id 设为 None，可以加入新团队
 */
export const deleteTeam = async (teamId: number): Promise<void> => {
  await apiClient.delete(`/v1/game/teams/${teamId}`);
};

/**
 * 获取当前用户的团队信息（直接调用后端 API）
 * 新增接口：GET /api/v1/game/teams/me
 * 
 * @returns 用户的团队信息，如果未加入团队则返回 null
 */
export const getMyTeamDirect = async (): Promise<MyTeamInfo | null> => {
  try {
    const response = await apiClient.get("/v1/game/teams/me") as ApiResponse<MyTeamInfo>;

    if (!response.data) {
      return null;
    }

    return response.data;
  } catch (error: unknown) {
    // 40011: 未加入任何团队
    // 40405: 团队不存在
    const err = error as { code?: number };
    if (err.code === 40011 || err.code === 40405) {
      return null;
    }
    console.error("[TeamService] 获取我的团队信息失败:", error);
    return null;
  }
};

/**
 * 获取当前用户的团队信息（从团队列表中筛选 - 兜底方案）
 * 当 /api/v1/game/teams/me 接口不可用时使用
 * @param currentUid - 当前用户 UID
 * @returns 用户的团队信息，如果未加入团队则返回 null
 */
export const getMyTeamFromList = async (currentUid: number): Promise<MyTeamInfo | null> => {
  try {
    const teams = await getAllTeams();

    // 查找当前用户所在的团队
    for (const team of teams) {
      const isMember = team.members?.some(m => m.uid === currentUid);
      if (isMember) {
        // 找到团队的 leader_uid
        const leaderUid = team.leader_uid || team.members?.find(m => m.username === team.leader_name)?.uid;

        return {
          team_id: team.team_id,
          team_name: team.team_name,
          leader_uid: leaderUid || 0,
          leader_name: team.leader_name,
          total_bk_balance: team.total_bk_balance || 0,
          current_valuation: team.current_valuation || 0,
          is_leader: leaderUid === currentUid,
          members: team.members || []
        };
      }
    }

    return null;
  } catch (error) {
    console.error("[TeamService] 从列表获取我的团队信息失败:", error);
    return null;
  }
};

/**
 * 获取当前用户的团队信息
 * 优先使用直接 API，失败时回退到从列表筛选
 * @param currentUid - 当前用户 UID（用于兜底方案）
 * @returns 用户的团队信息，如果未加入团队则返回 null
 */
export const getMyTeam = async (currentUid?: number): Promise<MyTeamInfo | null> => {
  // 优先使用直接 API
  const directResult = await getMyTeamDirect();
  if (directResult !== null) {
    return directResult;
  }

  // 如果直接 API 返回 null 且提供了 uid，尝试从列表筛选
  if (currentUid) {
    return getMyTeamFromList(currentUid);
  }

  return null;
};

/**
 * 根据团队ID获取团队详情
 */
export const getTeamById = async (teamId: number): Promise<TeamListItem | null> => {
  try {
    const teams = await getAllTeams();
    return teams.find(t => t.team_id === teamId) || null;
  } catch (error) {
    console.error("[TeamService] 获取团队详情失败:", error);
    return null;
  }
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

export default {
  getAllTeams,
  createTeam,
  joinTeam,
  mergeAssets,
  kickMember,
  updateTeamInfo,
  deleteTeam,
  getMyTeam,
  getMyTeamDirect,
  getMyTeamFromList,
  getTeamById,
  extractErrorMessage
};

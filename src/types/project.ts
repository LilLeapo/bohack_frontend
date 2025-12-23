/**
 * 项目相关类型定义
 * 
 * 对应后端 API:
 * - GET /api/v1/game/teams/{team_id}/project - 获取团队项目
 * - PUT /api/v1/game/teams/{team_id}/project - 更新团队项目
 * - POST /project - 创建项目
 * - GET /api/public/projects - 获取公开项目列表
 */

// ============= 基础类型 =============

/**
 * 项目信息
 */
export interface Project {
    id: number;
    title: string;
    description: string;
    repoUrl: string;
    demoUrl: string;
    teamId?: number;
    teamName?: string;
    createdAt?: string;
    updatedAt?: string;
}

// ============= API 请求/响应类型 =============

/**
 * 创建项目请求
 */
export interface CreateProjectRequest {
    title: string;
    description: string;
    repoUrl: string;
    demoUrl: string;
}

/**
 * 更新项目请求
 */
export interface UpdateProjectRequest {
    title: string;
    description: string;
    repoUrl: string;
    demoUrl: string;
}

/**
 * 公开项目列表查询参数
 */
export interface PublicProjectsQuery {
    skip: number;
    limit: number;
}

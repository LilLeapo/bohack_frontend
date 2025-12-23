import apiClient from "./client";
import type { ApiResponse } from "../../types/api";
import type {
    Project,
    CreateProjectRequest,
    UpdateProjectRequest,
    PublicProjectsQuery
} from "../../types/project";

// 重新导出类型，保持向后兼容
export type {
    Project,
    CreateProjectRequest,
    UpdateProjectRequest,
    PublicProjectsQuery
};

/**
 * 项目管理 API 服务
 * 
 * 后端接口：
 * 1. GET /api/v1/game/teams/{team_id}/project - 获取团队项目
 * 2. PUT /api/v1/game/teams/{team_id}/project - 更新团队项目
 * 3. POST /project - 创建项目
 * 4. GET /project - 获取我的项目列表
 * 5. GET /api/public/projects - 获取公开项目列表
 */

// ============= API 服务 =============

/**
 * 获取团队项目
 * 需要登录
 */
export const getTeamProject = async (teamId: number): Promise<Project | null> => {
    try {
        // apiClient 的响应拦截器已经返回 response.data，所以这里的 response 就是 { code, message, data }
        const response = await apiClient.get(`/v1/game/teams/${teamId}/project`) as unknown as ApiResponse<Project>;

        console.log("[ProjectService] 获取团队项目响应:", response);

        if (response.code !== 0 || !response.data) {
            console.warn("[ProjectService] 获取团队项目响应异常:", response);
            return null;
        }

        // 将后端字段映射到前端 Project 类型
        const projectData = response.data as unknown as Record<string, unknown>;
        const project: Project = {
            id: (projectData.projectId as number) || (projectData.id as number) || 0,
            title: (projectData.title as string) || "",
            description: (projectData.description as string) || "",
            repoUrl: (projectData.repoUrl as string) || (projectData.repo_url as string) || "",
            demoUrl: (projectData.demoUrl as string) || (projectData.demo_url as string) || "",
            teamId: (projectData.team_id as number) || (projectData.teamId as number),
            createdAt: projectData.createdAt as string,
            updatedAt: projectData.updatedAt as string,
        };

        console.log("[ProjectService] 映射后的项目数据:", project);
        return project;
    } catch (error: unknown) {
        const err = error as { code?: number };
        // 项目不存在时返回 null
        if (err.code === 40404 || err.code === 404) {
            return null;
        }
        console.error("[ProjectService] 获取团队项目失败:", error);
        return null;
    }
};

/**
 * 更新团队项目
 * 团队成员均可更新
 */
export const updateTeamProject = async (
    teamId: number,
    data: UpdateProjectRequest
): Promise<Project> => {
    const response = await apiClient.put(`/v1/game/teams/${teamId}/project`, data) as ApiResponse<Project>;

    if (!response.data) {
        throw new Error("更新项目失败：响应数据为空");
    }

    return response.data;
};

/**
 * 创建项目
 * 只有参赛者可以创建，自动关联到所在团队
 */
export const createProject = async (data: CreateProjectRequest): Promise<Project> => {
    const response = await apiClient.post("/project", data) as ApiResponse<Project>;

    if (!response.data) {
        throw new Error("创建项目失败：响应数据为空");
    }

    return response.data;
};

/**
 * 获取我的项目列表
 */
export const getMyProjects = async (): Promise<Project[]> => {
    try {
        const response = await apiClient.get("/project") as ApiResponse<Project[]>;

        if (!response.data) {
            return [];
        }

        return response.data;
    } catch (error) {
        console.error("[ProjectService] 获取我的项目列表失败:", error);
        return [];
    }
};

/**
 * 获取项目详情
 */
export const getProjectById = async (projectId: number): Promise<Project | null> => {
    try {
        const response = await apiClient.get(`/project/${projectId}`) as ApiResponse<Project>;

        if (!response.data) {
            return null;
        }

        return response.data;
    } catch (error) {
        console.error("[ProjectService] 获取项目详情失败:", error);
        return null;
    }
};

/**
 * 更新项目
 * 只有项目创建者或团队队长可以更新
 */
export const updateProject = async (
    projectId: number,
    data: UpdateProjectRequest
): Promise<Project> => {
    const response = await apiClient.put(`/project/${projectId}`, data) as ApiResponse<Project>;

    if (!response.data) {
        throw new Error("更新项目失败：响应数据为空");
    }

    return response.data;
};

/**
 * 删除项目
 * 只有项目创建者或团队队长可以删除
 */
export const deleteProject = async (projectId: number): Promise<void> => {
    await apiClient.delete(`/project/${projectId}`);
};

/**
 * 获取公开项目列表
 * 无需登录
 */
export const getPublicProjects = async (
    params: PublicProjectsQuery = { skip: 0, limit: 50 }
): Promise<Project[]> => {
    try {
        const response = await apiClient.get("/public/projects", { params }) as ApiResponse<Project[]>;

        if (!response.data) {
            return [];
        }

        return response.data;
    } catch (error) {
        console.error("[ProjectService] 获取公开项目列表失败:", error);
        return [];
    }
};

/**
 * 获取公开项目详情
 * 无需登录
 */
export const getPublicProjectById = async (projectId: number): Promise<Project | null> => {
    try {
        const response = await apiClient.get(`/public/projects/${projectId}`) as ApiResponse<Project>;

        if (!response.data) {
            return null;
        }

        return response.data;
    } catch (error) {
        console.error("[ProjectService] 获取公开项目详情失败:", error);
        return null;
    }
};

// ============= 错误处理工具 =============

/**
 * 统一错误消息提取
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
    getTeamProject,
    updateTeamProject,
    createProject,
    getMyProjects,
    getProjectById,
    updateProject,
    deleteProject,
    getPublicProjects,
    getPublicProjectById,
    extractErrorMessage
};

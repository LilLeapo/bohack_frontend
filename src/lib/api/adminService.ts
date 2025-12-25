import apiClient from "./client";
import type { ApiResponse } from "../../types/api";

/**
 * 管理员 API 服务
 */
export const adminService = {
  /**
   * 验证管理员权限
   * 通过调用管理员接口来验证当前用户是否有管理员权限
   * @returns Promise<boolean> 如果有管理员权限返回 true，否则返回 false
   */
  /**
   * 管理员用户签到
   * POST /admin/users/:uid/check-in
   * @param uid 用户ID
   */
  async checkInUser(uid: number): Promise<ApiResponse<void>> {
    return apiClient.post(`/admin/users/${uid}/check-in`);
  },

  async verifyAdminPermission(): Promise<boolean> {
    console.log("[AdminService] 开始验证管理员权限...");

    try {
      // 调用管理员接口，如果成功说明有权限
      const response: ApiResponse<unknown> = await apiClient.get("/admin/users?page=1&page_size=1");

      console.log("[AdminService] 权限验证响应:", response);

      // 检查业务逻辑状态码
      if (response.code === 0) {
        console.log("[AdminService] 管理员权限验证成功");
        return true;
      } else {
        console.warn("[AdminService] 管理员权限验证失败 - 业务逻辑错误:", {
          code: response.code,
          message: response.message
        });
        return false;
      }
    } catch (error) {
      // HTTP 错误（如 401、403）会被 axios 拦截器捕获并抛出
      console.warn("[AdminService] 管理员权限验证失败 - 请求错误:", error);
      return false;
    }
  }
};

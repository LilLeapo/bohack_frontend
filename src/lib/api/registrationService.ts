import apiClient from "./client";
import type {
  ApiResponse,
  RegistrationRequest,
  Registration
} from "../../types/api";

export const registrationService = {
  // 提交报名
  async submitRegistration(
    data: RegistrationRequest
  ): Promise<ApiResponse<Registration>> {
    return apiClient.post("/registration", data);
  },

  // 获取报名状态
  async getRegistrationStatus(): Promise<ApiResponse<Registration>> {
    return apiClient.get("/registration/status");
  }
};

import apiClient from "./client";
export const registrationService = {
    // 提交报名
    async submitRegistration(data) {
        return apiClient.post("/registration", data);
    },
    // 获取报名状态
    async getRegistrationStatus() {
        return apiClient.get("/registration/status");
    }
};

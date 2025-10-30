import apiClient from "./client";
export const authService = {
    // 发送验证码
    async sendVerificationCode(email) {
        const data = { email };
        return apiClient.post("/auth/send-verification-code", data);
    },
    // 用户注册
    async register(username, email, password, verificationCode) {
        const data = {
            username,
            email,
            password,
            verification_code: verificationCode
        };
        return apiClient.post("/auth/register", data);
    },
    // 用户登录（支持邮箱或用户名）
    async login(identifier, password) {
        // 判断是邮箱还是用户名
        const isEmail = identifier.includes("@");
        const data = {
            password,
            ...(isEmail ? { email: identifier } : { username: identifier })
        };
        return apiClient.post("/auth/login", data);
    },
    // 获取用户信息
    async getProfile() {
        return apiClient.get("/user/profile");
    }
};

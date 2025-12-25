import apiClient from "./client";
import type {
  ApiResponse,
  SendVerificationCodeRequest,
  SendVerificationCodeResponse,
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  AuthTokens,
  User,
  UpdateProfileRequest,
  ForgotPasswordSendCodeRequest,
  ForgotPasswordSendCodeResponse,
  ForgotPasswordResetRequest,
  ForgotPasswordResetResponse
} from "../../types/api";

export const authService = {
  // 发送验证码
  async sendVerificationCode(
    email: string
  ): Promise<ApiResponse<SendVerificationCodeResponse>> {
    const data: SendVerificationCodeRequest = { email };
    return apiClient.post("/auth/send-verification-code", data);
  },

  // 用户注册
  async register(
    username: string,
    email: string,
    password: string,
    verificationCode: string
  ): Promise<ApiResponse<RegisterResponse>> {
    const data: RegisterRequest = {
      username,
      email,
      password,
      verification_code: verificationCode
    };
    return apiClient.post("/auth/register", data);
  },

  // 用户登录（支持邮箱或用户名）
  async login(
    identifier: string,
    password: string
  ): Promise<ApiResponse<AuthTokens>> {
    // 判断是邮箱还是用户名
    const isEmail = identifier.includes("@");
    const data: LoginRequest = {
      password,
      ...(isEmail ? { email: identifier } : { username: identifier })
    };
    return apiClient.post("/auth/login", data);
  },

  // 获取用户信息
  async getProfile(): Promise<ApiResponse<User>> {
    return apiClient.get("/user/profile");
  },

  // 更新用户资料
  async updateProfile(
    data: UpdateProfileRequest
  ): Promise<ApiResponse<User>> {
    return apiClient.put("/user/profile", data);
  },

  async sendForgotPasswordCode(
    email: string
  ): Promise<ApiResponse<ForgotPasswordSendCodeResponse>> {
    const data: ForgotPasswordSendCodeRequest = { email };
    return apiClient.post("/auth/forgot-password/send-code", data);
  },

  async resetPassword(
    email: string,
    verificationCode: string,
    newPassword: string
  ): Promise<ApiResponse<ForgotPasswordResetResponse>> {
    const data: ForgotPasswordResetRequest = {
      email,
      verification_code: verificationCode,
      new_password: newPassword
    };
    return apiClient.post("/auth/forgot-password/reset", data);
  }
};

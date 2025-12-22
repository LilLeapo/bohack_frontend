import { create } from "zustand";
import type { User, AuthTokens } from "../types/api";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  // Actions
  setAuth: (tokens: AuthTokens, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
  getAccessToken: () => string | null;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,

  // 设置认证信息
  setAuth: (tokens: AuthTokens, user: User) => {
    // 存储到 localStorage
    localStorage.setItem("access_token", tokens.access_token);
    localStorage.setItem("refresh_token", tokens.refresh_token);
    localStorage.setItem("user", JSON.stringify(user));

    // 更新 store
    set({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      user,
      isAuthenticated: true
    });
  },

  // 更新用户信息
  setUser: (user: User) => {
    localStorage.setItem("user", JSON.stringify(user));
    set({ user });
  },

  // 登出
  logout: () => {
    // 清除 localStorage
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    // 清除 store
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false
    });
  },

  // 获取 access token
  getAccessToken: () => {
    return get().accessToken || localStorage.getItem("access_token");
  },

  // 初始化认证状态（从 localStorage 恢复）
  initializeAuth: () => {
    const accessToken = localStorage.getItem("access_token");
    const refreshToken = localStorage.getItem("refresh_token");
    const userStr = localStorage.getItem("user");

    console.log("initializeAuth Debug:", {
      hasAccessToken: !!accessToken,
      hasRefreshToken: !!refreshToken,
      hasUserStr: !!userStr,
      userStr
    });

    if (accessToken && userStr) {
      try {
        const user = JSON.parse(userStr) as User;
        console.log("initializeAuth: 解析用户数据成功", user);
        set({
          accessToken,
          refreshToken,
          user,
          isAuthenticated: true
        });
      } catch (error) {
        console.error("Failed to parse user data:", error);
        get().logout();
      }
    } else {
      console.log("initializeAuth: 缺少认证信息，用户未登录");
    }
  }
}));

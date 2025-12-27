import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import type { ApiResponse } from "../../types/api";

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: (typeof import.meta !== 'undefined' && import.meta.env) ? (import.meta.env.VITE_API_BASE_URL || "https://www.bohack.top/api") : "https://www.bohack.top/api",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json"
  }
});

// 请求拦截器 - 自动添加 token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 从 localStorage 获取 token
    const token = localStorage.getItem("access_token");

    console.log("[API Client] 请求配置:", {
      url: config.url,
      method: config.method,
      baseURL: config.baseURL,
      headers: config.headers,
      data: config.data
    });

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("[API Client] 已添加 Authorization 头");
    } else {
      console.warn("[API Client] 未找到 access_token");
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 统一错误处理
apiClient.interceptors.response.use(
  (response) => {
    // 直接返回 data，简化调用
    return response.data;
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    const status = error.response?.status;
    // 401 是未登录用户的预期行为，使用 warn 而非 error
    const logFn = status === 401 ? console.warn : console.error;
    logFn("[API Client] 请求失败:", error);

    // 处理不同的错误状态
    if (error.response) {
      const { data } = error.response;
      logFn("[API Client] 响应错误:", { status, data, headers: error.response.headers });

      switch (status) {
        case 401:
          // 未授权（预期行为：用户未登录）- 使用 warn 而非 error
          console.warn("[API Client] 401 未授权:", { url: error.config?.url });
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");

          // 只有在访问受保护页面时才强制跳转到登录页
          // 对于公开页面（如首页），允许用户继续浏览
          const protectedPaths = ["/dashboard", "/register"];
          const currentPath = window.location.pathname;

          if (protectedPaths.some(path => currentPath.startsWith(path)) &&
            currentPath !== "/login") {
            console.log("[API Client] 访问受保护页面但未授权，跳转到登录页");
            window.location.href = "/login";
          }
          break;
        case 403:
          console.error("[API Client] 403 Forbidden:", data?.message);
          break;
        case 404:
          console.warn("[API Client] 404 Not Found:", error.config?.url);
          break;
        case 500:
          console.error("[API Client] 500 Server Error:", data?.message);
          break;
        default:
          console.error(`[API Client] Error ${status}:`, data?.message);
      }

      // 返回 API 错误消息
      return Promise.reject(data || { message: "请求失败" });
    } else if (error.request) {
      // 请求已发送但没有收到响应
      console.error("[API Client] 网络错误 - 无响应:", error.request);

      // 区分超时和其他网络错误
      if (error.code === 'ECONNABORTED') {
        return Promise.reject({ message: "请求超时，破壁者响应时间较长，请稍后重试" });
      }

      return Promise.reject({ message: "网络错误，请检查网络连接" });
    } else {
      // 其他错误
      console.error("[API Client] 其他错误:", error.message);
      return Promise.reject({ message: error.message || "未知错误" });
    }
  }
);

export default apiClient;
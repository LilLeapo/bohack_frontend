import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, initializeAuth } = useAuthStore();

  // 初始化认证状态（从 localStorage 恢复）
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // 检查是否有 access token
  const hasToken = localStorage.getItem("access_token");

  if (!isAuthenticated && !hasToken) {
    // 未登录则重定向到登录页
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

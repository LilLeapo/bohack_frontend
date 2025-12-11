import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const { isAuthenticated, user, initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const hasToken = localStorage.getItem("access_token");

  // 调试信息
  console.log("AdminRoute Debug:", {
    isAuthenticated,
    hasToken: !!hasToken,
    user,
    userRole: user?.role,
    roleType: typeof user?.role
  });

  if (!isAuthenticated && !hasToken) {
    console.log("AdminRoute: 用户未认证，重定向到登录页");
    return <Navigate to="/login" replace />;
  }

  // 检查用户角色是否为管理员
  // 根据游戏机制文档，后端使用 role 字段来区分用户类型
  const isAdmin = user?.role === 'admin';

  if (!isAdmin) {
    console.log("AdminRoute: 用户不是管理员，重定向到首页", { 
      user: user, 
      userRole: user?.role,
      requiredRole: 'admin'
    });
    return <Navigate to="/" replace />;
  }

  console.log("AdminRoute: 管理员验证通过，允许访问");
  return <>{children}</>;
};

export default AdminRoute;

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";
import { adminService } from "../../lib/api/adminService";

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const { isAuthenticated, initializeAuth } = useAuthStore();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null); // null = 验证中
  const [isLoading, setIsLoading] = useState(true);

  const hasToken = localStorage.getItem("access_token");

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    const verifyAdmin = async () => {
      // 如果没有 token，直接标记为非管理员
      if (!hasToken) {
        console.log("[AdminRoute] 没有 token，跳过管理员验证");
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      console.log("[AdminRoute] 开始验证管理员权限...");
      setIsLoading(true);
      
      try {
        const result = await adminService.verifyAdminPermission();
        console.log("[AdminRoute] 管理员权限验证结果:", result);
        setIsAdmin(result);
      } catch (error) {
        console.error("[AdminRoute] 管理员权限验证异常:", error);
        setIsAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    verifyAdmin();
  }, [hasToken]);

  // 调试信息
  console.log("[AdminRoute] 当前状态:", {
    isAuthenticated,
    hasToken: !!hasToken,
    isAdmin,
    isLoading
  });

  // 正在验证中，显示加载状态
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-600">正在验证权限...</p>
        </div>
      </div>
    );
  }

  // 未认证，重定向到登录页
  if (!isAuthenticated && !hasToken) {
    console.log("[AdminRoute] 用户未认证，重定向到登录页");
    return <Navigate to="/login" replace />;
  }

  // 不是管理员，重定向到首页
  if (!isAdmin) {
    console.log("[AdminRoute] 用户不是管理员，重定向到首页");
    return <Navigate to="/" replace />;
  }

  console.log("[AdminRoute] 管理员验证通过，允许访问");
  return <>{children}</>;
};

export default AdminRoute;

import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, initializeAuth } = useAuthStore();
    // 初始化认证状态（从 localStorage 恢复）
    useEffect(() => {
        initializeAuth();
    }, [initializeAuth]);
    // 检查是否有 access token
    const hasToken = localStorage.getItem("access_token");
    if (!isAuthenticated && !hasToken) {
        // 未登录则重定向到登录页
        return _jsx(Navigate, { to: "/login", replace: true });
    }
    return _jsx(_Fragment, { children: children });
};
export default ProtectedRoute;

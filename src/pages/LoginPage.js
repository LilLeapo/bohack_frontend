import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import Container from "../components/ui/Container";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { authService } from "../lib/api/authService";
import { useAuthStore } from "../stores/authStore";
const loginSchema = z.object({
    identifier: z.string().min(1, "请输入邮箱或用户名"),
    password: z.string().min(6, "密码至少 6 位")
});
const LoginPage = () => {
    const navigate = useNavigate();
    const [apiError, setApiError] = useState("");
    const setAuth = useAuthStore((state) => state.setAuth);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(loginSchema)
    });
    const onSubmit = async (values) => {
        setApiError("");
        try {
            // 调用登录 API
            console.log("开始登录...", values.identifier);
            const response = await authService.login(values.identifier, values.password);
            console.log("登录响应:", response);
            if (response.code === 200 || response.code === 0) {
                // 先存储 token 到 localStorage，这样后续请求才能带上 Authorization 头
                console.log("存储 token...");
                localStorage.setItem("access_token", response.data.access_token);
                localStorage.setItem("refresh_token", response.data.refresh_token);
                // 获取用户信息
                console.log("获取用户信息...");
                const userResponse = await authService.getProfile();
                console.log("用户信息响应:", userResponse);
                if (userResponse.code === 200 || userResponse.code === 0) {
                    // 存储完整的认证信息到 store
                    console.log("存储认证信息到 store...");
                    setAuth(response.data, userResponse.data);
                    console.log("认证信息已存储，准备跳转");
                    // 跳转到报名页面
                    navigate("/register");
                }
                else {
                    setApiError("获取用户信息失败");
                }
            }
            else {
                setApiError(response.message || "登录失败");
            }
        }
        catch (error) {
            console.error("登录错误:", error);
            setApiError(error.message || "登录失败，请检查用户名和密码");
        }
    };
    return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-primary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", className: "max-w-md", children: _jsxs("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle", children: [_jsxs("header", { className: "mb-8 space-y-2 text-center", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head", children: "\u767B\u5F55\u63A7\u5236\u53F0" }), _jsx("p", { className: "text-sm text-text-body", children: "\u4F7F\u7528\u6CE8\u518C\u65F6\u586B\u5199\u7684\u90AE\u7BB1\u6216\u7528\u6237\u540D\u767B\u5F55\uFF0C\u67E5\u770B\u62A5\u540D\u72B6\u6001\u4E0E\u9879\u76EE\u8FDB\u5C55\u3002" })] }), apiError && (_jsx("div", { className: "mb-6 rounded-md border border-error-red/60 bg-error-red/10 p-4 text-sm text-error-red", children: apiError })), _jsxs("form", { className: "space-y-5", onSubmit: handleSubmit(onSubmit), noValidate: true, children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u90AE\u7BB1\u6216\u7528\u6237\u540D" }), _jsx(Input, { type: "text", placeholder: "hello@example.com \u6216 username", ...register("identifier") }), errors.identifier && (_jsx("p", { className: "text-xs text-error-red", children: errors.identifier.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u5BC6\u7801" }), _jsx(Input, { type: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", ...register("password") }), errors.password && (_jsx("p", { className: "text-xs text-error-red", children: errors.password.message }))] }), _jsx(Button, { type: "submit", className: "w-full", isLoading: isSubmitting, children: "\u767B\u5F55" })] }), _jsxs("p", { className: "mt-6 text-center text-sm text-text-muted", children: ["\u6CA1\u6709\u8D26\u53F7\uFF1F", _jsx("a", { href: "/signup", className: "text-accent-purple", children: "\u6CE8\u518C" })] })] }) }) }));
};
export default LoginPage;

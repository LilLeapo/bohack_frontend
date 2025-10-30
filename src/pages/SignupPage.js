import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import Container from "../components/ui/Container";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { authService } from "../lib/api/authService";
const signupSchema = z.object({
    username: z.string().min(2, "用户名至少 2 位"),
    email: z.string().email("请输入有效邮箱"),
    password: z.string().min(6, "密码至少 6 位"),
    confirmPassword: z.string().min(6, "密码至少 6 位"),
    verificationCode: z.string().min(4, "请输入验证码")
}).refine((data) => data.password === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"]
});
const SignupPage = () => {
    const navigate = useNavigate();
    const [countdown, setCountdown] = useState(0);
    const [sendingCode, setSendingCode] = useState(false);
    const [apiError, setApiError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(signupSchema)
    });
    const email = watch("email");
    // 发送验证码
    const handleSendCode = async () => {
        setApiError("");
        // 验证邮箱格式
        if (!email || !email.includes("@")) {
            setApiError("请先输入有效的邮箱地址");
            return;
        }
        setSendingCode(true);
        try {
            const response = await authService.sendVerificationCode(email);
            if (response.code === 200) {
                // 开始倒计时
                setCountdown(60);
                const timer = setInterval(() => {
                    setCountdown((prev) => {
                        if (prev <= 1) {
                            clearInterval(timer);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
                // 开发环境显示验证码
                if (response.data.dev_code) {
                    console.log("开发环境验证码:", response.data.dev_code);
                    setApiError(`开发环境验证码: ${response.data.dev_code}`);
                }
            }
        }
        catch (error) {
            setApiError(error.message || "发送验证码失败");
        }
        finally {
            setSendingCode(false);
        }
    };
    const onSubmit = async (values) => {
        setApiError("");
        setSuccessMessage("");
        try {
            // 调用注册 API
            const response = await authService.register(values.username, values.email, values.password, values.verificationCode);
            if (response.code === 200) {
                setSuccessMessage("注册成功！3 秒后跳转到登录页...");
                // 3 秒后跳转到登录页
                setTimeout(() => {
                    navigate("/login");
                }, 3000);
            }
        }
        catch (error) {
            setApiError(error.message || "注册失败，请重试");
        }
    };
    return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-primary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", className: "max-w-md", children: _jsxs("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle", children: [_jsxs("header", { className: "mb-8 space-y-2 text-center", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head", children: "\u6CE8\u518C\u8D26\u53F7" }), _jsx("p", { className: "text-sm text-text-body", children: "\u521B\u5EFA\u8D26\u53F7\u540E\u5373\u53EF\u62A5\u540D\u53C2\u52A0 BoHack 2025" })] }), successMessage && (_jsx("div", { className: "mb-6 rounded-md border border-success-green/60 bg-success-green/10 p-4 text-sm text-success-green", children: successMessage })), apiError && (_jsx("div", { className: "mb-6 rounded-md border border-error-red/60 bg-error-red/10 p-4 text-sm text-error-red", children: apiError })), _jsxs("form", { className: "space-y-5", onSubmit: handleSubmit(onSubmit), noValidate: true, children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u7528\u6237\u540D" }), _jsx(Input, { type: "text", placeholder: "\u8BF7\u8F93\u5165\u7528\u6237\u540D", ...register("username") }), errors.username && (_jsx("p", { className: "text-xs text-error-red", children: errors.username.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u90AE\u7BB1" }), _jsx(Input, { type: "email", placeholder: "hello@example.com", ...register("email") }), errors.email && (_jsx("p", { className: "text-xs text-error-red", children: errors.email.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u9A8C\u8BC1\u7801" }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Input, { type: "text", placeholder: "\u8BF7\u8F93\u5165\u9A8C\u8BC1\u7801", ...register("verificationCode"), className: "flex-1" }), _jsx(Button, { type: "button", onClick: handleSendCode, disabled: countdown > 0 || sendingCode, className: "w-32 shrink-0", isLoading: sendingCode, children: countdown > 0 ? `${countdown}秒` : "发送验证码" })] }), errors.verificationCode && (_jsx("p", { className: "text-xs text-error-red", children: errors.verificationCode.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u5BC6\u7801" }), _jsx(Input, { type: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", ...register("password") }), errors.password && (_jsx("p", { className: "text-xs text-error-red", children: errors.password.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u786E\u8BA4\u5BC6\u7801" }), _jsx(Input, { type: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", ...register("confirmPassword") }), errors.confirmPassword && (_jsx("p", { className: "text-xs text-error-red", children: errors.confirmPassword.message }))] }), _jsx(Button, { type: "submit", className: "w-full", isLoading: isSubmitting, children: "\u6CE8\u518C" })] }), _jsxs("p", { className: "mt-6 text-center text-sm text-text-muted", children: ["\u5DF2\u6709\u8D26\u53F7\uFF1F", _jsx(Link, { to: "/login", className: "text-accent-purple", children: "\u7ACB\u5373\u767B\u5F55" })] })] }) }) }));
};
export default SignupPage;

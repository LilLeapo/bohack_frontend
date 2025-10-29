import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Container from "../components/ui/Container";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
const loginSchema = z.object({
    email: z.string().email("请输入有效邮箱"),
    password: z.string().min(6, "密码至少 6 位")
});
const LoginPage = () => {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(loginSchema)
    });
    const onSubmit = async (values) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        console.table(values);
    };
    return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-primary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", className: "max-w-md", children: _jsxs("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle", children: [_jsxs("header", { className: "mb-8 space-y-2 text-center", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head", children: "\u767B\u5F55\u63A7\u5236\u53F0" }), _jsx("p", { className: "text-sm text-text-body", children: "\u4F7F\u7528\u6CE8\u518C\u65F6\u586B\u5199\u7684\u90AE\u7BB1\u4E0E\u5BC6\u7801\u767B\u5F55\uFF0C\u67E5\u770B\u62A5\u540D\u72B6\u6001\u4E0E\u9879\u76EE\u8FDB\u5C55\u3002" })] }), _jsxs("form", { className: "space-y-5", onSubmit: handleSubmit(onSubmit), noValidate: true, children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u90AE\u7BB1" }), _jsx(Input, { type: "email", placeholder: "hello@example.com", ...register("email") }), errors.email && (_jsx("p", { className: "text-xs text-error-red", children: errors.email.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u5BC6\u7801" }), _jsx(Input, { type: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", ...register("password") }), errors.password && (_jsx("p", { className: "text-xs text-error-red", children: errors.password.message }))] }), _jsx(Button, { type: "submit", className: "w-full", isLoading: isSubmitting, children: "\u767B\u5F55" })] }), _jsxs("p", { className: "mt-6 text-center text-sm text-text-muted", children: ["\u6CA1\u6709\u8D26\u53F7\uFF1F", _jsx("a", { href: "/register", className: "text-accent-purple", children: "\u7ACB\u5373\u62A5\u540D" })] })] }) }) }));
};
export default LoginPage;

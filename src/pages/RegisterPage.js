import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Container from "../components/ui/Container";
import Input from "../components/ui/Input";
import Textarea from "../components/ui/Textarea";
import Button from "../components/ui/Button";
import { registrationService } from "../lib/api/registrationService";
import { useAuthStore } from "../stores/authStore";
const registrationSchema = z.object({
    fullName: z.string().min(2, "请输入姓名"),
    email: z.string().email("请输入有效邮箱"),
    phone: z.string().min(6, "请输入联系电话"),
    role: z.enum(["engineer", "designer", "pm", "other"], {
        errorMap: () => ({ message: "请选择角色" })
    }),
    experience: z.string().min(1, "请选择经验情况"),
    techStack: z
        .string()
        .min(10, "请简单说明熟悉的技术栈或主要技能（至少 10 个字符）"),
    needTeam: z.enum(["yes", "no"]),
    motivation: z
        .string()
        .min(10, "请描述参赛动机（至少 10 个字符）")
        .max(800, "请限制在 800 字以内"),
    agreeTerms: z.literal(true, {
        errorMap: () => ({ message: "请阅读并同意参赛协议" })
    })
});
const RegisterPage = () => {
    const [submitted, setSubmitted] = useState(false);
    const [apiError, setApiError] = useState("");
    const [existingRegistration, setExistingRegistration] = useState(null);
    const [loading, setLoading] = useState(true);
    const user = useAuthStore((state) => state.user);
    const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue } = useForm({
        resolver: zodResolver(registrationSchema),
        defaultValues: {
            needTeam: "no",
            role: "engineer",
            experience: "1-3"
        }
    });
    // 检查是否已报名
    useEffect(() => {
        const checkRegistrationStatus = async () => {
            try {
                const response = await registrationService.getRegistrationStatus();
                if (response.code === 200 && response.data) {
                    setExistingRegistration(response.data);
                }
            }
            catch (error) {
                // 未报名或其他错误，忽略
                console.log("No existing registration");
            }
            finally {
                setLoading(false);
            }
        };
        checkRegistrationStatus();
    }, []);
    // 自动填充用户邮箱
    useEffect(() => {
        if (user?.email) {
            setValue("email", user.email);
        }
    }, [user, setValue]);
    const onSubmit = async (values) => {
        setApiError("");
        try {
            // 将表单字段映射到 API 格式
            const apiData = {
                teamName: values.fullName, // 使用姓名作为团队名
                leader: values.needTeam === "no", // 不需要队友 = 是队长
                note: `
角色: ${getRoleLabel(values.role)}
经验: ${values.experience}
联系方式: ${values.phone}

技术栈/专长:
${values.techStack}

参赛动机:
${values.motivation}
        `.trim()
            };
            const response = await registrationService.submitRegistration(apiData);
            if (response.code === 200) {
                setSubmitted(true);
                setExistingRegistration(response.data);
                reset();
            }
        }
        catch (error) {
            setApiError(error.message || "报名失败，请重试");
        }
    };
    // 角色标签映射
    const getRoleLabel = (role) => {
        const labels = {
            engineer: "工程师 / 开发者",
            designer: "设计师",
            pm: "产品经理",
            other: "其他"
        };
        return labels[role] || role;
    };
    // 如果正在加载
    if (loading) {
        return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-secondary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", children: _jsx("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 text-center shadow-subtle", children: _jsx("p", { className: "text-text-body", children: "\u52A0\u8F7D\u4E2D..." }) }) }) }));
    }
    // 如果已经报名
    if (existingRegistration && !submitted) {
        return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-secondary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", children: _jsxs("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle", children: [_jsx("header", { className: "mb-8 space-y-3 text-center", children: _jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u62A5\u540D\u72B6\u6001" }) }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "rounded-md border border-success-green/60 bg-success-green/10 p-6", children: [_jsx("h2", { className: "mb-4 text-lg font-semibold text-success-green", children: "\u60A8\u5DF2\u6210\u529F\u62A5\u540D BoHack 2025\uFF01" }), _jsxs("div", { className: "space-y-2 text-sm text-text-body", children: [_jsxs("p", { children: [_jsx("strong", { children: "\u56E2\u961F\u540D\u79F0\uFF1A" }), existingRegistration.teamName] }), _jsxs("p", { children: [_jsx("strong", { children: "\u89D2\u8272\uFF1A" }), existingRegistration.leader ? "队长" : "队员"] }), existingRegistration.status && (_jsxs("p", { children: [_jsx("strong", { children: "\u72B6\u6001\uFF1A" }), existingRegistration.status] }))] })] }), _jsx("p", { className: "text-center text-sm text-text-muted", children: "\u8BF7\u7559\u610F\u90AE\u7BB1\uFF0C\u7EC4\u59D4\u4F1A\u5C06\u4F1A\u5C3D\u5FEB\u4E0E\u4F60\u8054\u7CFB\u3002" })] })] }) }) }));
    }
    return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-secondary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", children: _jsxs("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle", children: [_jsxs("header", { className: "mb-10 space-y-3 text-center", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u62A5\u540D\u53C2\u52A0 BoHack 2025" }), _jsx("p", { className: "text-base text-text-body", children: "\u586B\u5199\u4EE5\u4E0B\u4FE1\u606F\uFF0C\u6211\u4EEC\u4F1A\u5728 3 \u4E2A\u5DE5\u4F5C\u65E5\u5185\u53D1\u9001\u5BA1\u6838\u7ED3\u679C\u548C\u4E0B\u4E00\u6B65\u6307\u5F15\u3002" })] }), submitted && (_jsx("div", { className: "mb-8 rounded-md border border-success-green/60 bg-success-green/10 p-4 text-sm text-success-green", children: "\u62A5\u540D\u4FE1\u606F\u5DF2\u63D0\u4EA4\u6210\u529F\uFF01\u8BF7\u7559\u610F\u90AE\u7BB1\uFF0C\u7EC4\u59D4\u4F1A\u5C06\u4F1A\u5C3D\u5FEB\u4E0E\u4F60\u8054\u7CFB\u3002" })), apiError && (_jsx("div", { className: "mb-8 rounded-md border border-error-red/60 bg-error-red/10 p-4 text-sm text-error-red", children: apiError })), _jsxs("form", { className: "space-y-8", onSubmit: handleSubmit(onSubmit), noValidate: true, children: [_jsxs("section", { className: "space-y-6", children: [_jsx("h2", { className: "text-xl font-semibold text-text-head", children: "\u57FA\u672C\u4FE1\u606F" }), _jsxs("div", { className: "grid gap-6 sm:grid-cols-2", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u59D3\u540D" }), _jsx(Input, { placeholder: "\u4F60\u7684\u59D3\u540D", ...register("fullName") }), errors.fullName && (_jsx("p", { className: "text-xs text-error-red", children: errors.fullName.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u90AE\u7BB1" }), _jsx(Input, { placeholder: "hello@example.com", ...register("email") }), errors.email && (_jsx("p", { className: "text-xs text-error-red", children: errors.email.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u624B\u673A / \u8054\u7CFB\u65B9\u5F0F" }), _jsx(Input, { placeholder: "+86 138 0000 0000", ...register("phone") }), errors.phone && (_jsx("p", { className: "text-xs text-error-red", children: errors.phone.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u53C2\u8D5B\u89D2\u8272" }), _jsxs("select", { className: "h-12 w-full rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body focus:border-accent-purple focus:outline-none focus:ring-0", ...register("role"), children: [_jsx("option", { value: "engineer", children: "\u5DE5\u7A0B\u5E08 / \u5F00\u53D1\u8005" }), _jsx("option", { value: "designer", children: "\u8BBE\u8BA1\u5E08" }), _jsx("option", { value: "pm", children: "\u4EA7\u54C1\u7ECF\u7406" }), _jsx("option", { value: "other", children: "\u5176\u4ED6" })] }), errors.role && (_jsx("p", { className: "text-xs text-error-red", children: errors.role.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u5DE5\u4F5C / \u5B66\u4E60\u7ECF\u9A8C" }), _jsxs("select", { className: "h-12 w-full rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body focus:border-accent-purple focus:outline-none focus:ring-0", ...register("experience"), children: [_jsx("option", { value: "0-1", children: "0-1 \u5E74" }), _jsx("option", { value: "1-3", children: "1-3 \u5E74" }), _jsx("option", { value: "3-5", children: "3-5 \u5E74" }), _jsx("option", { value: "5+", children: "5 \u5E74\u4EE5\u4E0A" })] }), errors.experience && (_jsx("p", { className: "text-xs text-error-red", children: errors.experience.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u662F\u5426\u9700\u8981\u7EC4\u961F" }), _jsxs("div", { className: "flex gap-4 rounded-md border border-border-main bg-bg-surface px-4 py-3 text-sm", children: [_jsxs("label", { className: "flex items-center gap-2", children: [_jsx("input", { type: "radio", value: "yes", ...register("needTeam"), className: "h-4 w-4 border-border-main bg-bg-surface text-accent-purple focus:ring-accent-purple" }), "\u9700\u8981\u961F\u53CB"] }), _jsxs("label", { className: "flex items-center gap-2", children: [_jsx("input", { type: "radio", value: "no", ...register("needTeam"), className: "h-4 w-4 border-border-main bg-bg-surface text-accent-purple focus:ring-accent-purple" }), "\u5DF2\u6709\u56E2\u961F"] })] }), errors.needTeam && (_jsx("p", { className: "text-xs text-error-red", children: errors.needTeam.message }))] })] })] }), _jsxs("section", { className: "space-y-6", children: [_jsx("h2", { className: "text-xl font-semibold text-text-head", children: "\u53C2\u8D5B\u4FE1\u606F" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u6280\u672F\u6808 / \u4E13\u957F" }), _jsx(Textarea, { rows: 4, placeholder: "\u8BF7\u4ECB\u7ECD\u4F60\u719F\u6089\u7684\u6280\u672F\u3001\u5DE5\u5177\u6216\u4F5C\u54C1\u94FE\u63A5", ...register("techStack") }), errors.techStack && (_jsx("p", { className: "text-xs text-error-red", children: errors.techStack.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u53C2\u8D5B\u52A8\u673A / \u671F\u5F85" }), _jsx(Textarea, { rows: 5, placeholder: "\u4F60\u5E0C\u671B\u5728 BoHack \u5B8C\u6210\u4EC0\u4E48\uFF1F\u4EFB\u4F55\u503C\u5F97\u5206\u4EAB\u7684\u6545\u4E8B\u90FD\u6B22\u8FCE\u5728\u6B64\u5199\u4E0B\u3002", ...register("motivation") }), errors.motivation && (_jsx("p", { className: "text-xs text-error-red", children: errors.motivation.message }))] })] })] }), _jsxs("div", { className: "flex items-start gap-3 rounded-md border border-border-main bg-bg-surface px-4 py-3 text-sm", children: [_jsx("input", { type: "checkbox", className: "mt-1 h-4 w-4 border-border-main bg-bg-surface text-accent-purple focus:ring-accent-purple", ...register("agreeTerms") }), _jsxs("p", { children: ["\u6211\u5DF2\u9605\u8BFB\u5E76\u540C\u610F", _jsx("a", { href: "#", className: "text-accent-purple", children: "\u300ABoHack \u53C2\u8D5B\u6761\u6B3E\u300B" }), "\uFF0C\u627F\u8BFA\u9075\u5B88\u6D3B\u52A8\u89C4\u5219\u4E0E\u884C\u4E3A\u51C6\u5219\u3002"] })] }), errors.agreeTerms && (_jsx("p", { className: "text-xs text-error-red", children: errors.agreeTerms.message })), _jsx("div", { className: "flex justify-end", children: _jsx(Button, { type: "submit", size: "lg", isLoading: isSubmitting, children: "\u63D0\u4EA4\u62A5\u540D" }) })] })] }) }) }));
};
export default RegisterPage;

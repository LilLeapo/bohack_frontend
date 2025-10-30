import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Container from "../components/ui/Container";
import Input from "../components/ui/Input";
import Textarea from "../components/ui/Textarea";
import Button from "../components/ui/Button";
import StepIndicator from "../components/ui/StepIndicator";
import FileUpload from "../components/ui/FileUpload";
import { registrationService } from "../lib/api/registrationService";
import { uploadService } from "../lib/api/uploadService";
import { useAuthStore } from "../stores/authStore";
import { registrationFormSchema, question1Options, question2Options, } from "../schemas/registrationSchema";
import { Plus, Trash2 } from "lucide-react";
const RegisterPage = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [submitted, setSubmitted] = useState(false);
    const [apiError, setApiError] = useState("");
    const [existingRegistration, setExistingRegistration] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [uploadedFileName, setUploadedFileName] = useState("");
    const user = useAuthStore((state) => state.user);
    const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch, trigger, control, } = useForm({
        resolver: zodResolver(registrationFormSchema),
        defaultValues: {
            gender: "male",
            pastActivities: [],
            question1: { question: "", answer: "" },
            question2: { question: "", answer: "" },
        },
        mode: "onChange",
    });
    const { fields, append, remove } = useFieldArray({
        control,
        name: "pastActivities",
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
    // 文件上传处理
    const handleFileSelect = async (file) => {
        setUploadingFile(true);
        setApiError("");
        try {
            const response = await uploadService.uploadFile(file);
            if (response.code === 200) {
                setValue("resumeUrl", response.data.url);
                setUploadedFileName(file.name);
            }
        }
        catch (error) {
            setApiError(error.message || "文件上传失败");
        }
        finally {
            setUploadingFile(false);
        }
    };
    const handleFileRemove = () => {
        setValue("resumeUrl", undefined);
        setUploadedFileName("");
    };
    // 步骤验证和导航
    const handleNextStep = async () => {
        let fieldsToValidate = [];
        if (currentStep === 1) {
            fieldsToValidate = [
                "nickname",
                "fullName",
                "gender",
                "birthDate",
                "school",
                "phone",
                "email",
                "hearAbout",
            ];
        }
        else if (currentStep === 2) {
            fieldsToValidate = ["technicalSkills"];
        }
        const isValid = await trigger(fieldsToValidate);
        if (isValid) {
            setCurrentStep(currentStep + 1);
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };
    const handlePrevStep = () => {
        setCurrentStep(currentStep - 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
    // 表单提交
    const onSubmit = async (values) => {
        setApiError("");
        if (!user?.userId) {
            setApiError("用户信息不完整，请重新登录");
            return;
        }
        try {
            // 构建 JSON note 结构
            const note = {
                basicInfo: {
                    nickname: values.nickname,
                    fullName: values.fullName,
                    gender: values.gender,
                    birthDate: values.birthDate,
                    school: values.school,
                    phone: values.phone,
                    email: values.email,
                    resumeUrl: values.resumeUrl,
                    hearAbout: values.hearAbout,
                },
                skills: {
                    technicalSkills: values.technicalSkills,
                    pastActivities: values.pastActivities,
                    portfolioLinks: values.portfolioLinks,
                },
                reflections: {
                    question1: values.question1,
                    question2: values.question2,
                    question3: values.question3,
                },
            };
            // 映射到 API 格式 - 需要 uid, description
            const apiData = {
                uid: user.userId,
                description: JSON.stringify(note),
            };
            console.log("提交报名数据:", apiData);
            console.log("用户ID:", user.userId, "类型:", typeof user.userId);
            console.log("description长度:", apiData.description.length);
            const response = await registrationService.submitRegistration(apiData);
            console.log("报名响应:", response);
            if (response.code === 200 || response.code === 0) {
                setSubmitted(true);
                setExistingRegistration(response.data);
                reset();
                setCurrentStep(1);
            }
        }
        catch (error) {
            console.error("报名错误:", error);
            // 显示详细的验证错误
            if (error.data && Array.isArray(error.data) && error.data.length > 0) {
                const errorMessages = error.data.map((err) => err.msg || err.message || JSON.stringify(err)).join(", ");
                console.error("详细错误:", error.data);
                setApiError(`参数校验失败: ${errorMessages}`);
            }
            else {
                setApiError(error.message || "报名失败，请重试");
            }
        }
    };
    // 如果正在加载
    if (loading) {
        return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-secondary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", children: _jsx("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 text-center shadow-subtle", children: _jsx("p", { className: "text-text-body", children: "\u52A0\u8F7D\u4E2D..." }) }) }) }));
    }
    // 如果已经报名
    if (existingRegistration && !submitted) {
        return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-secondary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", children: _jsxs("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle", children: [_jsx("header", { className: "mb-8 space-y-3 text-center", children: _jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u62A5\u540D\u72B6\u6001" }) }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "rounded-md border border-success-green/60 bg-success-green/10 p-6", children: [_jsx("h2", { className: "mb-4 text-lg font-semibold text-success-green", children: "\u60A8\u5DF2\u6210\u529F\u62A5\u540D BoHack 2025\uFF01" }), _jsxs("div", { className: "space-y-2 text-sm text-text-body", children: [_jsxs("p", { children: [_jsx("strong", { children: "\u56E2\u961F\u540D\u79F0\uFF1A" }), existingRegistration.teamName] }), _jsxs("p", { children: [_jsx("strong", { children: "\u89D2\u8272\uFF1A" }), existingRegistration.leader ? "队长" : "队员"] }), existingRegistration.status && (_jsxs("p", { children: [_jsx("strong", { children: "\u72B6\u6001\uFF1A" }), existingRegistration.status] }))] })] }), _jsx("p", { className: "text-center text-sm text-text-muted", children: "\u8BF7\u7559\u610F\u90AE\u7BB1\uFF0C\u7EC4\u59D4\u4F1A\u5C06\u4F1A\u5C3D\u5FEB\u4E0E\u4F60\u8054\u7CFB\u3002" })] })] }) }) }));
    }
    return (_jsx("div", { "data-scroll-section": true, className: "bg-bg-secondary py-16 sm:py-20 lg:py-24", children: _jsx(Container, { size: "narrow", children: _jsxs("div", { className: "rounded-md border border-border-main bg-bg-surface p-10 shadow-subtle", children: [_jsxs("header", { className: "mb-10 space-y-3 text-center", children: [_jsx("h1", { className: "text-3xl font-semibold text-text-head sm:text-4xl", children: "\u62A5\u540D\u53C2\u52A0 BoHack 2025" }), _jsx("p", { className: "text-base text-text-body", children: "\u586B\u5199\u4EE5\u4E0B\u4FE1\u606F\uFF0C\u6211\u4EEC\u4F1A\u5728 3 \u4E2A\u5DE5\u4F5C\u65E5\u5185\u53D1\u9001\u5BA1\u6838\u7ED3\u679C\u548C\u4E0B\u4E00\u6B65\u6307\u5F15\u3002" })] }), _jsx(StepIndicator, { currentStep: currentStep, totalSteps: 3, steps: ["基本信息", "技能经历", "思考问题"] }), apiError && (_jsx("div", { className: "mb-8 rounded-md border border-error-red/60 bg-error-red/10 p-4 text-sm text-error-red", children: apiError })), _jsxs("form", { onSubmit: handleSubmit(onSubmit), noValidate: true, children: [currentStep === 1 && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid gap-6 sm:grid-cols-2", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u6635\u79F0 ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsx(Input, { placeholder: "\u4F60\u7684\u6635\u79F0", ...register("nickname") }), errors.nickname && (_jsx("p", { className: "text-xs text-error-red", children: errors.nickname.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u771F\u5B9E\u59D3\u540D ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsx(Input, { placeholder: "\u4F60\u7684\u771F\u5B9E\u59D3\u540D", ...register("fullName") }), errors.fullName && (_jsx("p", { className: "text-xs text-error-red", children: errors.fullName.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u6027\u522B ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsxs("select", { className: "h-12 w-full rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body focus:border-accent-purple focus:outline-none focus:ring-0", ...register("gender"), children: [_jsx("option", { value: "male", children: "\u7537" }), _jsx("option", { value: "female", children: "\u5973" }), _jsx("option", { value: "other", children: "\u5176\u4ED6" })] }), errors.gender && (_jsx("p", { className: "text-xs text-error-red", children: errors.gender.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u51FA\u751F\u65E5\u671F ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsx(Input, { type: "date", ...register("birthDate") }), errors.birthDate && (_jsx("p", { className: "text-xs text-error-red", children: errors.birthDate.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u5B66\u6821 ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsx(Input, { placeholder: "\u4F60\u7684\u5B66\u6821\u540D\u79F0", ...register("school") }), errors.school && (_jsx("p", { className: "text-xs text-error-red", children: errors.school.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u624B\u673A\u53F7 ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsx(Input, { placeholder: "138 0000 0000", ...register("phone") }), errors.phone && (_jsx("p", { className: "text-xs text-error-red", children: errors.phone.message }))] }), _jsxs("div", { className: "space-y-2 sm:col-span-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u90AE\u7BB1 ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsx(Input, { placeholder: "hello@example.com", ...register("email") }), errors.email && (_jsx("p", { className: "text-xs text-error-red", children: errors.email.message }))] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u7B80\u5386\u4E0A\u4F20\uFF08\u53EF\u9009\uFF09" }), _jsx(FileUpload, { onFileSelect: handleFileSelect, onFileRemove: handleFileRemove, uploadedFileName: uploadedFileName, isUploading: uploadingFile })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u5982\u4F55\u4E86\u89E3\u5230\u672C\u6B21\u6D3B\u52A8 ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsx(Textarea, { rows: 3, placeholder: "\u8BF7\u544A\u8BC9\u6211\u4EEC\u60A8\u662F\u5982\u4F55\u4E86\u89E3\u5230\u672C\u6B21\u6D3B\u52A8\u7684", ...register("hearAbout") }), errors.hearAbout && (_jsx("p", { className: "text-xs text-error-red", children: errors.hearAbout.message }))] }), _jsx("div", { className: "flex justify-end", children: _jsx(Button, { type: "button", onClick: handleNextStep, children: "\u4E0B\u4E00\u6B65" }) })] })), currentStep === 2 && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u6280\u672F\u6280\u80FD ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsx(Textarea, { rows: 4, placeholder: "\u8BF7\u63CF\u8FF0\u60A8\u7684\u6280\u672F\u6280\u80FD\uFF0C\u4F8B\u5982\uFF1A\u7F16\u7A0B\u8BED\u8A00\u3001\u6846\u67B6\u3001\u5DE5\u5177\u7B49", ...register("technicalSkills") }), errors.technicalSkills && (_jsx("p", { className: "text-xs text-error-red", children: errors.technicalSkills.message }))] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u8FC7\u5F80\u6D3B\u52A8/\u9879\u76EE\u7ECF\u5386\uFF08\u53EF\u9009\uFF09" }), _jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: () => append({ name: "", description: "" }), children: [_jsx(Plus, { className: "mr-1 h-4 w-4" }), "\u6DFB\u52A0"] })] }), fields.map((field, index) => (_jsxs("div", { className: "space-y-3 rounded-lg border border-border-main bg-bg-primary p-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h4", { className: "text-sm font-medium text-text-head", children: ["\u6D3B\u52A8/\u9879\u76EE ", index + 1] }), _jsx("button", { type: "button", onClick: () => remove(index), className: "text-error-red hover:text-error-red/80", children: _jsx(Trash2, { className: "h-4 w-4" }) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Input, { placeholder: "\u6D3B\u52A8/\u9879\u76EE\u540D\u79F0", ...register(`pastActivities.${index}.name`) }), errors.pastActivities?.[index]?.name && (_jsx("p", { className: "text-xs text-error-red", children: errors.pastActivities[index]?.name?.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Textarea, { rows: 3, placeholder: "\u63CF\u8FF0", ...register(`pastActivities.${index}.description`) }), errors.pastActivities?.[index]?.description && (_jsx("p", { className: "text-xs text-error-red", children: errors.pastActivities[index]?.description?.message }))] })] }, field.id)))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u4F5C\u54C1\u96C6\u94FE\u63A5\uFF08\u53EF\u9009\uFF09" }), _jsx(Textarea, { rows: 3, placeholder: "\u8BF7\u63D0\u4F9B\u60A8\u7684\u4F5C\u54C1\u96C6\u3001GitHub\u3001\u4E2A\u4EBA\u7F51\u7AD9\u7B49\u94FE\u63A5", ...register("portfolioLinks") })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx(Button, { type: "button", variant: "outline", onClick: handlePrevStep, children: "\u4E0A\u4E00\u6B65" }), _jsx(Button, { type: "button", onClick: handleNextStep, children: "\u4E0B\u4E00\u6B65" })] })] })), currentStep === 3 && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "space-y-4", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u601D\u8003\u95EE\u9898 1 ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsxs("select", { className: "h-12 w-full rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body focus:border-accent-purple focus:outline-none focus:ring-0", ...register("question1.question"), children: [_jsx("option", { value: "", children: "\u8BF7\u9009\u62E9\u4E00\u4E2A\u95EE\u9898" }), question1Options.map((q) => (_jsx("option", { value: q, children: q }, q)))] }), errors.question1?.question && (_jsx("p", { className: "text-xs text-error-red", children: errors.question1.question.message })), _jsx(Textarea, { rows: 5, placeholder: "\u8BF7\u8F93\u5165\u60A8\u7684\u56DE\u7B54", ...register("question1.answer") }), errors.question1?.answer && (_jsx("p", { className: "text-xs text-error-red", children: errors.question1.answer.message }))] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("label", { className: "text-sm font-medium text-text-head", children: ["\u601D\u8003\u95EE\u9898 2 ", _jsx("span", { className: "text-error-red", children: "*" })] }), _jsxs("select", { className: "h-12 w-full rounded-md border border-border-main bg-bg-surface px-4 text-sm text-text-body focus:border-accent-purple focus:outline-none focus:ring-0", ...register("question2.question"), children: [_jsx("option", { value: "", children: "\u8BF7\u9009\u62E9\u4E00\u4E2A\u95EE\u9898" }), question2Options.map((q) => (_jsx("option", { value: q, children: q }, q)))] }), errors.question2?.question && (_jsx("p", { className: "text-xs text-error-red", children: errors.question2.question.message })), _jsx(Textarea, { rows: 5, placeholder: "\u8BF7\u8F93\u5165\u60A8\u7684\u56DE\u7B54", ...register("question2.answer") }), errors.question2?.answer && (_jsx("p", { className: "text-xs text-error-red", children: errors.question2.answer.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-text-head", children: "\u63A8\u8350\u670B\u53CB\uFF08\u53EF\u9009\uFF09" }), _jsx(Textarea, { rows: 3, placeholder: "\u5982\u679C\u60A8\u60F3\u63A8\u8350\u670B\u53CB\u53C2\u52A0\uFF0C\u8BF7\u5728\u6B64\u586B\u5199", ...register("question3") })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx(Button, { type: "button", variant: "outline", onClick: handlePrevStep, children: "\u4E0A\u4E00\u6B65" }), _jsx(Button, { type: "submit", isLoading: isSubmitting, children: "\u63D0\u4EA4\u62A5\u540D" })] })] }))] })] }) }) }));
};
export default RegisterPage;

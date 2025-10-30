import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "../hooks/useToast";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import { styled } from '@mui/material/styles';
import { Plus, Trash2 } from "lucide-react";
import AppTheme from "../theme/AppTheme";
import { registrationService } from "../lib/api/registrationService";
import { uploadService } from "../lib/api/uploadService";
import { useAuthStore } from "../stores/authStore";
import { registrationFormSchema, question1Options, question2Options, } from "../schemas/registrationSchema";
const Card = styled(MuiCard)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    alignSelf: 'center',
    width: '100%',
    padding: theme.spacing(4),
    gap: theme.spacing(2),
    margin: 'auto',
    maxWidth: '800px',
    boxShadow: 'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
}));
const Container = styled(Stack)(() => ({
    minHeight: '100vh',
    padding: '2rem',
    backgroundImage: 'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
    backgroundRepeat: 'no-repeat',
}));
const RegisterPage = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [currentStep, setCurrentStep] = useState(0);
    const [apiError, setApiError] = useState("");
    const [existingRegistration, setExistingRegistration] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [uploadedFileName, setUploadedFileName] = useState("");
    const user = useAuthStore((state) => state.user);
    const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, trigger, control, } = useForm({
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
    useEffect(() => {
        const checkRegistrationStatus = async () => {
            try {
                const response = await registrationService.getRegistrationStatus();
                console.log("[RegisterPage] 报名状态响应:", response);
                if ((response.code === 200 || response.code === 0) && response.data && response.data.status === "pending") {
                    console.log("[RegisterPage] 用户已报名:", response.data);
                    setExistingRegistration(response.data);
                }
                else {
                    console.log("[RegisterPage] 用户未报名");
                }
            }
            catch (error) {
                console.log("[RegisterPage] 获取报名状态失败:", error);
            }
            finally {
                setLoading(false);
            }
        };
        checkRegistrationStatus();
    }, []);
    useEffect(() => {
        if (user?.email) {
            setValue("email", user.email);
        }
    }, [user, setValue]);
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
    const handleNextStep = async () => {
        let fieldsToValidate = [];
        if (currentStep === 0) {
            fieldsToValidate = ["nickname", "fullName", "gender", "birthDate", "school", "phone", "email", "hearAbout"];
        }
        else if (currentStep === 1) {
            fieldsToValidate = ["technicalSkills"];
        }
        const isValid = await trigger(fieldsToValidate);
        if (isValid)
            setCurrentStep(currentStep + 1);
    };
    const onSubmit = async (values) => {
        setApiError("");
        console.log("[RegisterPage] 开始提交报名");
        console.log("[RegisterPage] 表单数据:", values);
        try {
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
            console.log("[RegisterPage] 报名信息:", note);
            const requestData = { description: JSON.stringify(note) };
            console.log("[RegisterPage] 请求数据:", requestData);
            const response = await registrationService.submitRegistration(requestData);
            console.log("[RegisterPage] API 响应:", response);
            if (response.code === 200 || response.code === 0) {
                console.log("[RegisterPage] 报名成功");
                showToast("报名成功！", "success");
                setTimeout(() => {
                    navigate("/");
                }, 3000);
            }
        }
        catch (error) {
            console.error("[RegisterPage] 报名失败:", error);
            setApiError(error.message || "报名失败，请重试");
        }
    };
    if (loading) {
        return (_jsx(AppTheme, { children: _jsx(Container, { justifyContent: "center", alignItems: "center", children: _jsx(Typography, { color: "white", children: "\u52A0\u8F7D\u4E2D..." }) }) }));
    }
    if (existingRegistration) {
        return (_jsx(AppTheme, { children: _jsx(Container, { justifyContent: "center", alignItems: "center", children: _jsxs(Card, { children: [_jsx(Typography, { variant: "h4", textAlign: "center", children: "\u62A5\u540D\u72B6\u6001" }), _jsxs(Alert, { severity: "success", children: [_jsx(Typography, { variant: "h6", children: "\u60A8\u5DF2\u6210\u529F\u62A5\u540D BoHack 2025\uFF01" }), _jsx(Typography, { variant: "body2", children: "\u8BF7\u8010\u5FC3\u7B49\u5F85\u901A\u77E5" })] })] }) }) }));
    }
    return (_jsx(AppTheme, { children: _jsx(Container, { children: _jsxs(Card, { children: [_jsx(Typography, { variant: "h4", textAlign: "center", children: "\u62A5\u540D\u53C2\u52A0 BoHack 2025" }), _jsx(Typography, { variant: "body2", textAlign: "center", color: "text.secondary", children: "\u586B\u5199\u4EE5\u4E0B\u4FE1\u606F\uFF0C\u6211\u4EEC\u4F1A\u5728 3 \u4E2A\u5DE5\u4F5C\u65E5\u5185\u53D1\u9001\u5BA1\u6838\u7ED3\u679C\u548C\u4E0B\u4E00\u6B65\u6307\u5F15\u3002" }), _jsxs(Stepper, { activeStep: currentStep, sx: { my: 3 }, children: [_jsx(Step, { children: _jsx(StepLabel, { children: "\u57FA\u672C\u4FE1\u606F" }) }), _jsx(Step, { children: _jsx(StepLabel, { children: "\u6280\u80FD\u7ECF\u5386" }) }), _jsx(Step, { children: _jsx(StepLabel, { children: "\u601D\u8003\u95EE\u9898" }) })] }), apiError && _jsx(Alert, { severity: "error", children: apiError }), _jsxs(Box, { component: "form", onSubmit: handleSubmit(onSubmit), noValidate: true, children: [currentStep === 0 && (_jsxs(Stack, { spacing: 3, children: [_jsxs(Box, { display: "grid", gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, children: [_jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u6635\u79F0 *" }), _jsx(TextField, { ...register("nickname"), error: !!errors.nickname, helperText: errors.nickname?.message })] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u771F\u5B9E\u59D3\u540D *" }), _jsx(TextField, { ...register("fullName"), error: !!errors.fullName, helperText: errors.fullName?.message })] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u6027\u522B *" }), _jsxs(Select, { ...register("gender"), defaultValue: "male", children: [_jsx(MenuItem, { value: "male", children: "\u7537" }), _jsx(MenuItem, { value: "female", children: "\u5973" }), _jsx(MenuItem, { value: "other", children: "\u5176\u4ED6" })] })] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u51FA\u751F\u65E5\u671F *" }), _jsx(TextField, { type: "date", ...register("birthDate"), error: !!errors.birthDate, helperText: errors.birthDate?.message })] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u5B66\u6821 *" }), _jsx(TextField, { ...register("school"), error: !!errors.school, helperText: errors.school?.message })] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u624B\u673A\u53F7 *" }), _jsx(TextField, { ...register("phone"), error: !!errors.phone, helperText: errors.phone?.message })] }), _jsxs(FormControl, { fullWidth: true, sx: { gridColumn: { sm: 'span 2' } }, children: [_jsx(FormLabel, { children: "\u90AE\u7BB1 *" }), _jsx(TextField, { ...register("email"), error: !!errors.email, helperText: errors.email?.message })] })] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u5982\u4F55\u4E86\u89E3\u5230\u672C\u6B21\u6D3B\u52A8 *" }), _jsx(TextField, { multiline: true, minRows: 5, ...register("hearAbout"), error: !!errors.hearAbout, helperText: errors.hearAbout?.message })] }), _jsx(Box, { display: "flex", justifyContent: "flex-end", children: _jsx(Button, { variant: "contained", onClick: handleNextStep, children: "\u4E0B\u4E00\u6B65" }) })] })), currentStep === 1 && (_jsxs(Stack, { spacing: 3, children: [_jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u6280\u672F\u6280\u80FD *" }), _jsx(TextField, { multiline: true, rows: 4, ...register("technicalSkills"), error: !!errors.technicalSkills, helperText: errors.technicalSkills?.message })] }), _jsxs(Box, { children: [_jsxs(Box, { display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, children: [_jsx(Typography, { variant: "body2", children: "\u8FC7\u5F80\u6D3B\u52A8/\u9879\u76EE\u7ECF\u5386\uFF08\u53EF\u9009\uFF09" }), _jsx(Button, { size: "small", startIcon: _jsx(Plus, { size: 16 }), onClick: () => append({ name: "", description: "" }), children: "\u6DFB\u52A0" })] }), fields.map((field, index) => (_jsxs(Box, { sx: { p: 2, mb: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }, children: [_jsxs(Box, { display: "flex", justifyContent: "space-between", mb: 1, children: [_jsxs(Typography, { variant: "body2", children: ["\u6D3B\u52A8/\u9879\u76EE ", index + 1] }), _jsx(IconButton, { size: "small", onClick: () => remove(index), children: _jsx(Trash2, { size: 16 }) })] }), _jsxs(Stack, { spacing: 2, children: [_jsx(TextField, { size: "small", placeholder: "\u6D3B\u52A8/\u9879\u76EE\u540D\u79F0", ...register(`pastActivities.${index}.name`) }), _jsx(TextField, { size: "small", placeholder: "\u63CF\u8FF0", multiline: true, rows: 2, ...register(`pastActivities.${index}.description`) })] })] }, field.id)))] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u4F5C\u54C1\u96C6\u94FE\u63A5\uFF08\u53EF\u9009\uFF09" }), _jsx(TextField, { multiline: true, rows: 3, ...register("portfolioLinks") })] }), _jsxs(Box, { display: "flex", justifyContent: "space-between", children: [_jsx(Button, { variant: "outlined", onClick: () => setCurrentStep(0), children: "\u4E0A\u4E00\u6B65" }), _jsx(Button, { variant: "contained", onClick: handleNextStep, children: "\u4E0B\u4E00\u6B65" })] })] })), currentStep === 2 && (_jsxs(Stack, { spacing: 3, children: [_jsxs(Box, { children: [_jsx(FormLabel, { children: "\u601D\u8003\u95EE\u9898 1 *" }), _jsxs(Select, { ...register("question1.question"), defaultValue: "", fullWidth: true, sx: { mb: 2 }, children: [_jsx(MenuItem, { value: "", children: "\u8BF7\u9009\u62E9\u4E00\u4E2A\u95EE\u9898" }), question1Options.map((q) => _jsx(MenuItem, { value: q, children: q }, q))] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u60A8\u7684\u56DE\u7B54" }), _jsx(TextField, { multiline: true, rows: 5, ...register("question1.answer"), error: !!errors.question1?.answer, helperText: errors.question1?.answer?.message })] })] }), _jsxs(Box, { children: [_jsx(FormLabel, { children: "\u601D\u8003\u95EE\u9898 2 *" }), _jsxs(Select, { ...register("question2.question"), defaultValue: "", fullWidth: true, sx: { mb: 2 }, children: [_jsx(MenuItem, { value: "", children: "\u8BF7\u9009\u62E9\u4E00\u4E2A\u95EE\u9898" }), question2Options.map((q) => _jsx(MenuItem, { value: q, children: q }, q))] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u60A8\u7684\u56DE\u7B54" }), _jsx(TextField, { multiline: true, rows: 5, ...register("question2.answer"), error: !!errors.question2?.answer, helperText: errors.question2?.answer?.message })] })] }), _jsxs(FormControl, { fullWidth: true, children: [_jsx(FormLabel, { children: "\u63A8\u8350\u670B\u53CB\uFF08\u53EF\u9009\uFF09" }), _jsx(TextField, { multiline: true, rows: 3, ...register("question3") })] }), _jsxs(Box, { display: "flex", justifyContent: "space-between", children: [_jsx(Button, { variant: "outlined", onClick: () => setCurrentStep(1), children: "\u4E0A\u4E00\u6B65" }), _jsx(Button, { variant: "contained", type: "submit", disabled: isSubmitting, children: isSubmitting ? '提交中...' : '提交报名' })] })] }))] })] }) }) }));
};
export default RegisterPage;

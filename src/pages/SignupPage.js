import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import { styled } from '@mui/material/styles';
import AppTheme from "../theme/AppTheme";
import { BoHackIcon } from "../components/auth/BoHackIcon";
import { authService } from "../lib/api/authService";
import { useToast } from "../hooks/useToast";
const Card = styled(MuiCard)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    alignSelf: 'center',
    width: '100%',
    padding: theme.spacing(4),
    gap: theme.spacing(2),
    margin: 'auto',
    boxShadow: 'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
    [theme.breakpoints.up('sm')]: {
        maxWidth: '450px',
    },
}));
const SignUpContainer = styled(Stack)(({ theme }) => ({
    height: '100vh',
    minHeight: '100vh',
    overflow: 'hidden',
    padding: theme.spacing(2),
    [theme.breakpoints.up('sm')]: {
        padding: theme.spacing(4),
    },
    '&::before': {
        content: '""',
        display: 'block',
        position: 'absolute',
        zIndex: -1,
        inset: 0,
        backgroundImage: 'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
        backgroundRepeat: 'no-repeat',
    },
}));
export default function SignupPage() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [emailError, setEmailError] = useState(false);
    const [emailErrorMessage, setEmailErrorMessage] = useState('');
    const [passwordError, setPasswordError] = useState(false);
    const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
    const [nameError, setNameError] = useState(false);
    const [nameErrorMessage, setNameErrorMessage] = useState('');
    const [confirmPasswordError, setConfirmPasswordError] = useState(false);
    const [confirmPasswordErrorMessage, setConfirmPasswordErrorMessage] = useState('');
    const [codeError, setCodeError] = useState(false);
    const [codeErrorMessage, setCodeErrorMessage] = useState('');
    const [countdown, setCountdown] = useState(0);
    const [sendingCode, setSendingCode] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const handleSendCode = async () => {
        const email = document.getElementById('email').value;
        if (!email || !/\S+@\S+\.\S+/.test(email)) {
            setEmailError(true);
            setEmailErrorMessage('请输入有效的邮箱地址');
            return;
        }
        setSendingCode(true);
        try {
            const response = await authService.sendVerificationCode(email);
            if (response.code === 200 || response.code === 0) {
                setCountdown(300);
                const timer = setInterval(() => {
                    setCountdown((prev) => {
                        if (prev <= 1) {
                            clearInterval(timer);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
                if (response.data.dev_code) {
                    setCodeErrorMessage(`开发环境验证码: ${response.data.dev_code}`);
                    setCodeError(true);
                }
            }
        }
        catch (error) {
            setEmailError(true);
            setEmailErrorMessage(error.message || "发送验证码失败");
        }
        finally {
            setSendingCode(false);
        }
    };
    const validateInputs = () => {
        const email = document.getElementById('email');
        const password = document.getElementById('password');
        const name = document.getElementById('name');
        const confirmPassword = document.getElementById('confirmPassword');
        const code = document.getElementById('code');
        let isValid = true;
        if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
            setEmailError(true);
            setEmailErrorMessage('请输入有效的邮箱地址');
            isValid = false;
        }
        else {
            setEmailError(false);
            setEmailErrorMessage('');
        }
        if (!password.value || password.value.length < 6) {
            setPasswordError(true);
            setPasswordErrorMessage('密码至少 6 位');
            isValid = false;
        }
        else {
            setPasswordError(false);
            setPasswordErrorMessage('');
        }
        if (!name.value || name.value.length < 2) {
            setNameError(true);
            setNameErrorMessage('用户名至少 2 位');
            isValid = false;
        }
        else {
            setNameError(false);
            setNameErrorMessage('');
        }
        if (!confirmPassword.value || confirmPassword.value !== password.value) {
            setConfirmPasswordError(true);
            setConfirmPasswordErrorMessage('两次输入的密码不一致');
            isValid = false;
        }
        else {
            setConfirmPasswordError(false);
            setConfirmPasswordErrorMessage('');
        }
        if (!code.value || code.value.length < 4) {
            setCodeError(true);
            setCodeErrorMessage('请输入验证码');
            isValid = false;
        }
        else {
            setCodeError(false);
            setCodeErrorMessage('');
        }
        return isValid;
    };
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!validateInputs())
            return;
        setIsSubmitting(true);
        const data = new FormData(event.currentTarget);
        try {
            console.log("[SignupPage] 开始注册");
            const response = await authService.register(data.get('name'), data.get('email'), data.get('password'), data.get('code'));
            console.log("[SignupPage] 注册响应:", response);
            if (response.code === 200 || response.code === 0) {
                console.log("[SignupPage] 注册成功");
                showToast("注册成功！", "success");
                setTimeout(() => {
                    navigate("/");
                }, 3000);
            }
            else {
                console.log("[SignupPage] 注册失败，code:", response.code);
            }
        }
        catch (error) {
            console.error("[SignupPage] 注册异常:", error);
            setEmailError(true);
            setEmailErrorMessage(error.message || "注册失败，请重试");
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (_jsxs(AppTheme, { children: [_jsx(CssBaseline, { enableColorScheme: true }), _jsx(SignUpContainer, { direction: "column", justifyContent: "space-between", children: _jsxs(Card, { variant: "outlined", children: [_jsx(BoHackIcon, {}), _jsx(Typography, { component: "h1", variant: "h4", sx: { width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }, children: "\u6CE8\u518C" }), _jsxs(Box, { component: "form", onSubmit: handleSubmit, sx: { display: 'flex', flexDirection: 'column', gap: 2 }, children: [_jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "name", children: "\u7528\u6237\u540D" }), _jsx(TextField, { autoComplete: "username", name: "name", required: true, fullWidth: true, id: "name", placeholder: "\u8BF7\u8F93\u5165\u7528\u6237\u540D", error: nameError, helperText: nameErrorMessage, color: nameError ? 'error' : 'primary' })] }), _jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "email", children: "\u90AE\u7BB1" }), _jsx(TextField, { required: true, fullWidth: true, id: "email", placeholder: "your@email.com", name: "email", autoComplete: "email", variant: "outlined", error: emailError, helperText: emailErrorMessage, color: emailError ? 'error' : 'primary' })] }), _jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "code", children: "\u9A8C\u8BC1\u7801" }), _jsxs(Box, { sx: { display: 'flex', gap: 1 }, children: [_jsx(TextField, { required: true, id: "code", name: "code", placeholder: "\u8BF7\u8F93\u5165\u9A8C\u8BC1\u7801", variant: "outlined", error: codeError, helperText: codeErrorMessage, color: codeError ? 'error' : 'primary', sx: { flex: 1 } }), _jsx(Button, { variant: "outlined", onClick: handleSendCode, disabled: countdown > 0 || sendingCode, sx: { minWidth: '120px' }, children: sendingCode ? '发送中...' : countdown > 0 ? `已发送 (${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, '0')})` : '发送验证码' })] })] }), _jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "password", children: "\u5BC6\u7801" }), _jsx(TextField, { required: true, fullWidth: true, name: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", type: "password", id: "password", autoComplete: "new-password", variant: "outlined", error: passwordError, helperText: passwordErrorMessage, color: passwordError ? 'error' : 'primary' })] }), _jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "confirmPassword", children: "\u786E\u8BA4\u5BC6\u7801" }), _jsx(TextField, { required: true, fullWidth: true, name: "confirmPassword", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", type: "password", id: "confirmPassword", autoComplete: "new-password", variant: "outlined", error: confirmPasswordError, helperText: confirmPasswordErrorMessage, color: confirmPasswordError ? 'error' : 'primary' })] }), _jsx(Button, { type: "submit", fullWidth: true, variant: "contained", disabled: isSubmitting, children: isSubmitting ? '注册中...' : '注册' })] }), _jsxs(Typography, { sx: { textAlign: 'center' }, children: ["\u5DF2\u6709\u8D26\u53F7\uFF1F", ' ', _jsx(Link, { href: "/login", variant: "body2", sx: { alignSelf: 'center' }, children: "\u767B\u5F55" })] })] }) })] }));
}

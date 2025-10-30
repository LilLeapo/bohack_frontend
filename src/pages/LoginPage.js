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
import ForgotPasswordDialog from "../components/auth/ForgotPasswordDialog";
import { authService } from "../lib/api/authService";
import { useAuthStore } from "../stores/authStore";
const Card = styled(MuiCard)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    alignSelf: 'center',
    width: '100%',
    padding: theme.spacing(4),
    gap: theme.spacing(2),
    margin: 'auto',
    [theme.breakpoints.up('sm')]: {
        maxWidth: '450px',
    },
    boxShadow: 'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
}));
const SignInContainer = styled(Stack)(({ theme }) => ({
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
export default function LoginPage() {
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const [identifierError, setIdentifierError] = useState(false);
    const [identifierErrorMessage, setIdentifierErrorMessage] = useState('');
    const [passwordError, setPasswordError] = useState(false);
    const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const handleClickOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const validateInputs = () => {
        const identifier = document.getElementById('identifier');
        const password = document.getElementById('password');
        let isValid = true;
        if (!identifier.value || identifier.value.length < 1) {
            setIdentifierError(true);
            setIdentifierErrorMessage('请输入邮箱或用户名');
            isValid = false;
        }
        else {
            setIdentifierError(false);
            setIdentifierErrorMessage('');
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
        return isValid;
    };
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!validateInputs())
            return;
        setIsSubmitting(true);
        const data = new FormData(event.currentTarget);
        const identifier = data.get('identifier');
        const password = data.get('password');
        try {
            const response = await authService.login(identifier, password);
            if (response.code === 200 || response.code === 0) {
                localStorage.setItem("access_token", response.data.access_token);
                localStorage.setItem("refresh_token", response.data.refresh_token);
                const userResponse = await authService.getProfile();
                if (userResponse.code === 200 || userResponse.code === 0) {
                    setAuth(response.data, userResponse.data);
                    navigate("/register");
                }
                else {
                    setIdentifierErrorMessage("获取用户信息失败");
                    setIdentifierError(true);
                }
            }
            else {
                setIdentifierErrorMessage(response.message || "登录失败");
                setIdentifierError(true);
            }
        }
        catch (error) {
            setIdentifierErrorMessage(error.message || "登录失败，请检查用户名和密码");
            setIdentifierError(true);
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (_jsxs(AppTheme, { children: [_jsx(CssBaseline, { enableColorScheme: true }), _jsx(SignInContainer, { direction: "column", justifyContent: "space-between", children: _jsxs(Card, { variant: "outlined", children: [_jsx(BoHackIcon, {}), _jsx(Typography, { component: "h1", variant: "h4", sx: { width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }, children: "\u767B\u5F55" }), _jsxs(Box, { component: "form", onSubmit: handleSubmit, noValidate: true, sx: { display: 'flex', flexDirection: 'column', width: '100%', gap: 2 }, children: [_jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "identifier", children: "\u90AE\u7BB1\u6216\u7528\u6237\u540D" }), _jsx(TextField, { error: identifierError, helperText: identifierErrorMessage, id: "identifier", type: "text", name: "identifier", placeholder: "hello@example.com \u6216 username", autoComplete: "email", autoFocus: true, required: true, fullWidth: true, variant: "outlined", color: identifierError ? 'error' : 'primary' })] }), _jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "password", children: "\u5BC6\u7801" }), _jsx(TextField, { error: passwordError, helperText: passwordErrorMessage, name: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", type: "password", id: "password", autoComplete: "current-password", required: true, fullWidth: true, variant: "outlined", color: passwordError ? 'error' : 'primary' })] }), _jsx(ForgotPasswordDialog, { open: open, handleClose: handleClose }), _jsx(Button, { type: "submit", fullWidth: true, variant: "contained", disabled: isSubmitting, children: isSubmitting ? '登录中...' : '登录' }), _jsx(Link, { component: "button", type: "button", onClick: handleClickOpen, variant: "body2", sx: { alignSelf: 'center' }, children: "\u5FD8\u8BB0\u5BC6\u7801\uFF1F" })] }), _jsxs(Typography, { sx: { textAlign: 'center' }, children: ["\u6CA1\u6709\u8D26\u53F7\uFF1F", ' ', _jsx(Link, { href: "/signup", variant: "body2", sx: { alignSelf: 'center' }, children: "\u6CE8\u518C" })] })] }) })] }));
}

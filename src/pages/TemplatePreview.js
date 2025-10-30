import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { styled, ThemeProvider, createTheme } from '@mui/material/styles';
import { useState } from 'react';
const theme = createTheme({
    palette: {
        primary: { main: '#4876EF' },
    },
});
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
        width: '450px',
    },
}));
const SignUpContainer = styled(Stack)(({ theme }) => ({
    height: '100vh',
    minHeight: '100%',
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
        backgroundImage: 'radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(0, 0%, 100%))',
        backgroundRepeat: 'no-repeat',
    },
}));
export default function TemplatePreview() {
    const [emailError, setEmailError] = useState(false);
    const [emailErrorMessage, setEmailErrorMessage] = useState('');
    const [passwordError, setPasswordError] = useState(false);
    const [passwordErrorMessage, setPasswordErrorMessage] = useState('');
    const [nameError, setNameError] = useState(false);
    const [nameErrorMessage, setNameErrorMessage] = useState('');
    const validateInputs = () => {
        const email = document.getElementById('email');
        const password = document.getElementById('password');
        const name = document.getElementById('name');
        let isValid = true;
        if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
            setEmailError(true);
            setEmailErrorMessage('Please enter a valid email address.');
            isValid = false;
        }
        else {
            setEmailError(false);
            setEmailErrorMessage('');
        }
        if (!password.value || password.value.length < 6) {
            setPasswordError(true);
            setPasswordErrorMessage('Password must be at least 6 characters long.');
            isValid = false;
        }
        else {
            setPasswordError(false);
            setPasswordErrorMessage('');
        }
        if (!name.value || name.value.length < 1) {
            setNameError(true);
            setNameErrorMessage('Name is required.');
            isValid = false;
        }
        else {
            setNameError(false);
            setNameErrorMessage('');
        }
        return isValid;
    };
    const handleSubmit = (event) => {
        event.preventDefault();
        if (validateInputs()) {
            const data = new FormData(event.currentTarget);
            console.log({
                name: data.get('name'),
                email: data.get('email'),
                password: data.get('password'),
            });
        }
    };
    return (_jsxs(ThemeProvider, { theme: theme, children: [_jsx(CssBaseline, { enableColorScheme: true }), _jsx(SignUpContainer, { direction: "column", justifyContent: "space-between", children: _jsxs(Card, { variant: "outlined", children: [_jsx(Typography, { component: "h1", variant: "h4", sx: { width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }, children: "Sign up" }), _jsxs(Box, { component: "form", onSubmit: handleSubmit, sx: { display: 'flex', flexDirection: 'column', gap: 2 }, children: [_jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "name", children: "Full name" }), _jsx(TextField, { autoComplete: "name", name: "name", required: true, fullWidth: true, id: "name", placeholder: "Jon Snow", error: nameError, helperText: nameErrorMessage, color: nameError ? 'error' : 'primary' })] }), _jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "email", children: "Email" }), _jsx(TextField, { required: true, fullWidth: true, id: "email", placeholder: "your@email.com", name: "email", autoComplete: "email", variant: "outlined", error: emailError, helperText: emailErrorMessage, color: emailError ? 'error' : 'primary' })] }), _jsxs(FormControl, { children: [_jsx(FormLabel, { htmlFor: "password", children: "Password" }), _jsx(TextField, { required: true, fullWidth: true, name: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", type: "password", id: "password", autoComplete: "new-password", variant: "outlined", error: passwordError, helperText: passwordErrorMessage, color: passwordError ? 'error' : 'primary' })] }), _jsx(Button, { type: "submit", fullWidth: true, variant: "contained", onClick: validateInputs, children: "Sign up" })] }), _jsxs(Typography, { sx: { textAlign: 'center' }, children: ["Already have an account?", ' ', _jsx(Link, { href: "/login", variant: "body2", sx: { alignSelf: 'center' }, children: "Sign in" })] })] }) })] }));
}

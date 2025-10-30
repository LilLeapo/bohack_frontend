import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
export default function ForgotPasswordDialog({ open, handleClose }) {
    const [email, setEmail] = useState('');
    const handleSubmit = (event) => {
        event.preventDefault();
        // TODO: 实现忘记密码 API 调用
        console.log('重置密码邮箱:', email);
        handleClose();
    };
    return (_jsxs(Dialog, { open: open, onClose: handleClose, PaperProps: {
            component: 'form',
            onSubmit: handleSubmit,
            sx: { backgroundImage: 'none' },
        }, children: [_jsx(DialogTitle, { children: "\u91CD\u7F6E\u5BC6\u7801" }), _jsxs(DialogContent, { sx: { display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }, children: [_jsx(DialogContentText, { children: "\u8BF7\u8F93\u5165\u60A8\u7684\u8D26\u53F7\u90AE\u7BB1\u5730\u5740\uFF0C\u6211\u4EEC\u5C06\u5411\u60A8\u53D1\u9001\u91CD\u7F6E\u5BC6\u7801\u7684\u94FE\u63A5\u3002" }), _jsx(TextField, { autoFocus: true, required: true, margin: "dense", id: "email", name: "email", label: "\u90AE\u7BB1\u5730\u5740", placeholder: "your@email.com", type: "email", fullWidth: true, variant: "outlined", value: email, onChange: (e) => setEmail(e.target.value) })] }), _jsxs(DialogActions, { sx: { pb: 3, px: 3 }, children: [_jsx(Button, { onClick: handleClose, children: "\u53D6\u6D88" }), _jsx(Button, { variant: "contained", type: "submit", children: "\u7EE7\u7EED" })] })] }));
}

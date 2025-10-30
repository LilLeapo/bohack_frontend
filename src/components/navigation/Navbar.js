import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Drawer from '@mui/material/Drawer';
import MenuIcon from '@mui/icons-material/Menu';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useAuthStore } from "../../stores/authStore";
import { registrationService } from "../../lib/api/registrationService";
const navItems = [
    { label: "首页", path: "/" },
    { label: "活动日程", path: "/schedule" },
    { label: "新闻公告", path: "/news" },
    { label: "赞助伙伴", path: "/sponsors" },
    { label: "FAQ", path: "/faq" },
    { label: "联系我们", path: "/contact" }
];
const StyledToolbar = styled(Toolbar)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
    borderRadius: `calc(${theme.shape.borderRadius}px + 8px)`,
    backdropFilter: 'blur(24px)',
    border: '1px solid',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
    padding: '8px 12px',
}));
const Navbar = () => {
    const [open, setOpen] = useState(false);
    const [hasRegistered, setHasRegistered] = useState(false);
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();
    useEffect(() => {
        const checkRegistration = async () => {
            if (user) {
                try {
                    const response = await registrationService.getRegistrationStatus();
                    console.log("[Navbar] 报名状态响应:", response);
                    const registered = !!((response.code === 200 || response.code === 0) && response.data && response.data.status === "pending");
                    console.log("[Navbar] 用户是否已报名:", registered);
                    setHasRegistered(registered);
                }
                catch (error) {
                    console.log("[Navbar] 获取报名状态失败:", error);
                    setHasRegistered(false);
                }
            }
            else {
                console.log("[Navbar] 用户未登录");
                setHasRegistered(false);
            }
        };
        checkRegistration();
    }, [user]);
    const handleLogout = () => {
        logout();
        navigate("/");
    };
    const toggleDrawer = (newOpen) => () => {
        setOpen(newOpen);
    };
    return (_jsx(AppBar, { position: "fixed", enableColorOnDark: true, sx: {
            boxShadow: 0,
            bgcolor: 'transparent',
            backgroundImage: 'none',
            mt: 'calc(var(--template-frame-height, 0px) + 28px)',
        }, children: _jsx(Container, { maxWidth: "lg", children: _jsxs(StyledToolbar, { variant: "dense", disableGutters: true, children: [_jsxs(RouterLink, { to: "/", style: { display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }, children: [_jsx(Box, { sx: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '8px', bgcolor: 'white', color: 'black', fontWeight: 'bold', fontSize: '14px' }, children: "BH" }), _jsx(Box, { sx: { fontSize: '18px', fontWeight: 600, color: 'white' }, children: "BoHack" })] }), _jsx(Box, { sx: { flexGrow: 1, display: { xs: 'none', md: 'flex' }, justifyContent: 'center', gap: 3 }, children: navItems.map((item) => (_jsx(Button, { component: RouterLink, to: item.path, variant: "text", size: "small", sx: { color: 'white' }, children: item.label }, item.path))) }), _jsx(Box, { sx: { display: { xs: 'none', md: 'flex' }, gap: 1, alignItems: 'center' }, children: user ? (_jsxs(_Fragment, { children: [_jsx(Box, { sx: { color: 'white', fontSize: '14px' }, children: user.username }), _jsx(Button, { onClick: handleLogout, variant: "text", size: "small", sx: { color: 'white' }, children: "\u6CE8\u9500" }), !hasRegistered && (_jsx(Button, { component: RouterLink, to: "/register", variant: "contained", size: "small", sx: { bgcolor: 'white', color: 'black', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' } }, children: "\u7ACB\u5373\u62A5\u540D" }))] })) : (_jsxs(_Fragment, { children: [_jsx(Button, { component: RouterLink, to: "/login", variant: "text", size: "small", sx: { color: 'white' }, children: "\u767B\u5F55" }), _jsx(Button, { component: RouterLink, to: "/register", variant: "contained", size: "small", sx: { bgcolor: 'white', color: 'black', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' } }, children: "\u7ACB\u5373\u62A5\u540D" })] })) }), _jsxs(Box, { sx: { display: { xs: 'flex', md: 'none' }, gap: 1 }, children: [_jsx(IconButton, { "aria-label": "Menu button", onClick: toggleDrawer(true), sx: { color: 'white' }, children: _jsx(MenuIcon, {}) }), _jsx(Drawer, { anchor: "top", open: open, onClose: toggleDrawer(false), PaperProps: {
                                    sx: {
                                        top: 'var(--template-frame-height, 0px)',
                                        bgcolor: 'rgba(0, 0, 0, 0.95)',
                                    },
                                }, children: _jsxs(Box, { sx: { p: 2 }, children: [_jsx(Box, { sx: {
                                                display: 'flex',
                                                justifyContent: 'flex-end',
                                            }, children: _jsx(IconButton, { onClick: toggleDrawer(false), sx: { color: 'white' }, children: _jsx(CloseRoundedIcon, {}) }) }), navItems.map((item) => (_jsx(MenuItem, { component: RouterLink, to: item.path, onClick: toggleDrawer(false), sx: { color: 'white' }, children: item.label }, item.path))), _jsx(Divider, { sx: { my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' } }), _jsx(MenuItem, { children: _jsx(Button, { component: RouterLink, to: "/register", variant: "contained", fullWidth: true, sx: { bgcolor: 'white', color: 'black', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' } }, children: "\u7ACB\u5373\u62A5\u540D" }) }), _jsx(MenuItem, { children: _jsx(Button, { component: RouterLink, to: "/login", variant: "outlined", fullWidth: true, sx: { color: 'white', borderColor: 'white' }, children: "\u767B\u5F55" }) })] }) })] })] }) }) }));
};
export default Navbar;

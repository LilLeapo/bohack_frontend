import { useState, useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { styled, alpha } from '@mui/material/styles';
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
  { label: "新闻公告", path: "/news" },
  { label: "活动日程", path: "/schedule" }, 
  { label: "常见问题", path: "/faq" },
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
        } catch (error: any) {
          console.log("[Navbar] 获取报名状态失败:", error);
          // 如果是 401 错误，说明 token 已过期，静默清除认证状态
          // 但不强制跳转，让用户继续浏览公开页面
          if (error?.status === 401 || error?.message?.includes("401")) {
            console.log("[Navbar] Token 已过期，清除认证状态");
            logout();
          }
          setHasRegistered(false);
        }
      } else {
        console.log("[Navbar] 用户未登录");
        setHasRegistered(false);
      }
    };
    checkRegistration();
  }, [user, logout]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen);
  };

  return (
    <AppBar
      position="fixed"
      enableColorOnDark
      sx={{
        boxShadow: 0,
        bgcolor: 'transparent',
        backgroundImage: 'none',
        mt: 'calc(var(--template-frame-height, 0px) + 28px)',
      }}
    >
      <Container maxWidth="lg">
        <StyledToolbar variant="dense" disableGutters>
          <RouterLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '8px', bgcolor: 'black', overflow: 'hidden' }}>
              <img 
                src="/reverse.svg" 
                alt="BoHack Logo" 
                style={{ width: '45px', height: '45px', objectFit: 'contain' }}
              />
            </Box>
            <Box sx={{ fontSize: '18px', fontWeight: 600, color: 'white' }}>
              BoHack
            </Box>
          </RouterLink>

          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, justifyContent: 'center', gap: 3 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={RouterLink}
                to={item.path}
                variant="text"
                size="medium"
                sx={{ 
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: 500
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2, alignItems: 'center' }}>
            {user ? (
              <>
                <Box sx={{ 
                  color: 'white', 
                  fontSize: '16px',
                  fontWeight: 500
                }}>
                  {user.username}
                  <span style={{ opacity: 0.7, fontSize: '14px', marginLeft: '4px' }}>({"uid:" + user.uid})</span>
                </Box>
                <Button onClick={handleLogout} variant="text" size="medium" sx={{ color: 'white', fontSize: '16px', fontWeight: 500 }}>
                  退出登录
                </Button>
                {!hasRegistered && (
                  <Button component={RouterLink} to="/register" variant="contained" size="medium" sx={{ 
                    bgcolor: 'white', 
                    color: 'black', 
                    fontSize: '16px',
                    fontWeight: 500,
                    '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' } 
                  }}>
                    立即报名
                  </Button>
                )}
              </>
            ) : (
              <Button component={RouterLink} to="/login" variant="text" size="medium" sx={{ color: 'white', fontSize: '16px', fontWeight: 500 }}>
                登录
              </Button>
            )}
          </Box>
          <Box sx={{ display: { xs: 'flex', md: 'none' }, gap: 1 }}>
            <IconButton aria-label="Menu button" onClick={toggleDrawer(true)} sx={{ color: 'white' }}>
              <MenuIcon />
            </IconButton>
            <Drawer
              anchor="top"
              open={open}
              onClose={toggleDrawer(false)}
              PaperProps={{
                sx: {
                  top: 'var(--template-frame-height, 0px)',
                  bgcolor: 'rgba(0, 0, 0, 0.95)',
                },
              }}
            >
              <Box sx={{ p: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                  }}
                >
                  <IconButton onClick={toggleDrawer(false)} sx={{ color: 'white' }}>
                    <CloseRoundedIcon />
                  </IconButton>
                </Box>

                {navItems.map((item) => (
                  <MenuItem key={item.path} component={RouterLink} to={item.path} onClick={toggleDrawer(false)} sx={{ color: 'white', fontSize: '16px', py: 1.5 }}>
                    {item.label}
                  </MenuItem>
                ))}
                <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                {user ? (
                  <>
                    <MenuItem sx={{ color: 'white', fontSize: '14px', justifyContent: 'center', py: 2 }}>
                      {user.username}
                      <span style={{ opacity: 0.7, marginLeft: '8px' }}>({"uid:" + user.uid})</span>
                    </MenuItem>
                    <MenuItem>
                      <Button onClick={handleLogout} variant="outlined" fullWidth sx={{ color: 'white', borderColor: 'white' }}>
                        退出登录
                      </Button>
                    </MenuItem>
                    {!hasRegistered && (
                      <MenuItem>
                        <Button component={RouterLink} to="/register" variant="contained" fullWidth sx={{ bgcolor: 'white', color: 'black', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' } }}>
                          立即报名
                        </Button>
                      </MenuItem>
                    )}
                  </>
                ) : (
                  <MenuItem>
                    <Button component={RouterLink} to="/login" variant="outlined" fullWidth sx={{ color: 'white', borderColor: 'white' }}>
                      登录
                    </Button>
                  </MenuItem>
                )}
              </Box>
            </Drawer>
          </Box>
        </StyledToolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
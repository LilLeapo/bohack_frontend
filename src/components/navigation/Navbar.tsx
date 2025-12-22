import { useState } from "react";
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
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import { useAuthStore } from "../../stores/authStore";

const navItems = [
  { label: "首页", path: "/" },
  { label: "排行榜", path: "/rankings" },
  { label: "投资面板", path: "/investment" },
  { label: "新闻公告", path: "/news" },
  { label: "活动日程", path: "/schedule" },
  { label: "常见问题", path: "/faq" },
  { label: "联系我们", path: "/contact" },
  { label: "展板", path: "/live" },
  { label: "💰钱包", path: "/wallet", requireAuth: true },
  { label: "👥团队", path: "/team", requireAuth: true }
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
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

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
            {navItems
              .filter((item) => !('requireAuth' in item) || (item.requireAuth && user))
              .map((item) => (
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

          {/* Desktop: Right side */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2, alignItems: 'center' }}>
            {user ? (
              <>
                <Box sx={{ color: 'white', fontSize: '16px', fontWeight: 500 }}>
                  {user.username}
                </Box>
                <Button onClick={handleLogout} variant="text" size="small" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>
                  退出
                </Button>
                <IconButton
                  component={RouterLink}
                  to="/profile"
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: 'rgba(255,255,255,0.1)',
                    border: '2px solid rgba(255,255,255,0.2)',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.2)',
                      border: '2px solid rgba(255,255,255,0.4)'
                    }
                  }}
                >
                  <AccountCircleIcon sx={{ color: 'white', fontSize: 24 }} />
                </IconButton>
              </>
            ) : (
              <Button component={RouterLink} to="/login" variant="text" size="medium" sx={{ color: 'white', fontSize: '16px', fontWeight: 500 }}>
                登录
              </Button>
            )}
          </Box>

          {/* Mobile: Hamburger menu */}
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
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton onClick={toggleDrawer(false)} sx={{ color: 'white' }}>
                    <CloseRoundedIcon />
                  </IconButton>
                </Box>

                {navItems
                  .filter((item) => !('requireAuth' in item) || (item.requireAuth && user))
                  .map((item) => (
                    <MenuItem key={item.path} component={RouterLink} to={item.path} onClick={toggleDrawer(false)} sx={{ color: 'white', fontSize: '16px', py: 1.5 }}>
                      {item.label}
                    </MenuItem>
                  ))}
                <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                {user ? (
                  <>
                    <MenuItem sx={{ color: 'white', fontSize: '14px', justifyContent: 'center', py: 2 }}>
                      {user.username}
                    </MenuItem>
                    <MenuItem component={RouterLink} to="/profile" onClick={toggleDrawer(false)} sx={{ justifyContent: 'center', py: 2 }}>
                      <IconButton sx={{ bgcolor: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.2)' }}>
                        <AccountCircleIcon sx={{ color: 'white', fontSize: 28 }} />
                      </IconButton>
                    </MenuItem>
                    <MenuItem>
                      <Button onClick={handleLogout} variant="outlined" fullWidth sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
                        退出登录
                      </Button>
                    </MenuItem>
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
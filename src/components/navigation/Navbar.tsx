import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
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

const navItems = [
  { label: "首页", path: "/" },
  { label: "活动日程", path: "/schedule" },
  { label: "新闻公告", path: "/news" },
  { label: "评委团队", path: "/judges" },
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
          <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', px: 0 }}>
            <RouterLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '8px', bgcolor: 'white', color: 'black', fontWeight: 'bold', fontSize: '14px' }}>
                BH
              </Box>
              <Box sx={{ fontSize: '18px', fontWeight: 600, color: 'white' }}>
                BoHack
              </Box>
            </RouterLink>
            <Box sx={{ display: { xs: 'none', md: 'flex' }, ml: 2 }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  component={RouterLink}
                  to={item.path}
                  variant="text"
                  size="small"
                  sx={{ color: 'white' }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          </Box>
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              gap: 1,
              alignItems: 'center',
            }}
          >
            <Button component={RouterLink} to="/login" variant="text" size="small" sx={{ color: 'white' }}>
              登录
            </Button>
            <Button component={RouterLink} to="/register" variant="contained" size="small" sx={{ bgcolor: 'white', color: 'black', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' } }}>
              立即报名
            </Button>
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
                  <MenuItem key={item.path} component={RouterLink} to={item.path} onClick={toggleDrawer(false)} sx={{ color: 'white' }}>
                    {item.label}
                  </MenuItem>
                ))}
                <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                <MenuItem>
                  <Button component={RouterLink} to="/register" variant="contained" fullWidth sx={{ bgcolor: 'white', color: 'black', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.9)' } }}>
                    立即报名
                  </Button>
                </MenuItem>
                <MenuItem>
                  <Button component={RouterLink} to="/login" variant="outlined" fullWidth sx={{ color: 'white', borderColor: 'white' }}>
                    登录
                  </Button>
                </MenuItem>
              </Box>
            </Drawer>
          </Box>
        </StyledToolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;

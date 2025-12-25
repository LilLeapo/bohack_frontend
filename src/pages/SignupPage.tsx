import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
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
  const baseUrl = import.meta.env.BASE_URL;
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
    const email = (document.getElementById('email') as HTMLInputElement).value;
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
    } catch (error: any) {
      setEmailError(true);
      setEmailErrorMessage(error.message || "发送验证码失败");
    } finally {
      setSendingCode(false);
    }
  };

  const validateInputs = () => {
    const email = document.getElementById('email') as HTMLInputElement;
    const password = document.getElementById('password') as HTMLInputElement;
    const name = document.getElementById('name') as HTMLInputElement;
    const confirmPassword = document.getElementById('confirmPassword') as HTMLInputElement;
    const code = document.getElementById('code') as HTMLInputElement;
    let isValid = true;

    if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
      setEmailError(true);
      setEmailErrorMessage('请输入有效的邮箱地址');
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage('');
    }

    if (!password.value || password.value.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage('密码至少 6 位');
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage('');
    }

    if (!name.value || name.value.length < 2) {
      setNameError(true);
      setNameErrorMessage('用户名至少 2 位');
      isValid = false;
    } else {
      setNameError(false);
      setNameErrorMessage('');
    }

    if (!confirmPassword.value || confirmPassword.value !== password.value) {
      setConfirmPasswordError(true);
      setConfirmPasswordErrorMessage('两次输入的密码不一致');
      isValid = false;
    } else {
      setConfirmPasswordError(false);
      setConfirmPasswordErrorMessage('');
    }

    if (!code.value || code.value.length < 4) {
      setCodeError(true);
      setCodeErrorMessage('请输入验证码');
      isValid = false;
    } else {
      setCodeError(false);
      setCodeErrorMessage('');
    }

    return isValid;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateInputs()) return;

    setIsSubmitting(true);
    const data = new FormData(event.currentTarget);
    try {
      console.log("[SignupPage] 开始注册");
      const response = await authService.register(
        data.get('name') as string,
        data.get('email') as string,
        data.get('password') as string,
        data.get('code') as string
      );
      console.log("[SignupPage] 注册响应:", response);
      if (response.code === 200 || response.code === 0) {
        console.log("[SignupPage] 注册成功");
        showToast("注册成功！", "success");
        setTimeout(() => {
          navigate("/");
        }, 3000);
      } else {
        console.log("[SignupPage] 注册失败，code:", response.code);
      }
    } catch (error: any) {
      console.error("[SignupPage] 注册异常:", error);
      
      // 清除所有错误状态
      setEmailError(false);
      setPasswordError(false);
      setNameError(false);
      setCodeError(false);
      setEmailErrorMessage('');
      setPasswordErrorMessage('');
      setNameErrorMessage('');
      setCodeErrorMessage('');

      const errorMsg = error.message || "注册失败，请重试";
      
      // 根据错误消息内容判断错误类型
      if (errorMsg.toLowerCase().includes('验证码')) {
        setCodeError(true);
        setCodeErrorMessage(errorMsg);
      } else if (errorMsg.toLowerCase().includes('密码')) {
        setPasswordError(true);
        setPasswordErrorMessage(errorMsg);
      } else if (errorMsg.toLowerCase().includes('用户名')) {
        setNameError(true);
        setNameErrorMessage(errorMsg);
      } else if (errorMsg.toLowerCase().includes('邮箱')) {
        setEmailError(true);
        setEmailErrorMessage(errorMsg);
      } else {
        // 如果无法确定具体字段的错误，显示一个通用提示
        showToast(errorMsg, "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppTheme>
      <CssBaseline enableColorScheme />
      <SignUpContainer direction="column" justifyContent="space-between">
        <Card variant="outlined">
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <img 
              src={`${baseUrl}reverse.svg`}
              alt="BoHack Logo" 
              style={{ width: '120px', height: '40px', objectFit: 'contain' }}
            />
          </Box>
          <Typography component="h1" variant="h4" sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }}>
            注册
          </Typography>
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControl>
              <FormLabel htmlFor="name" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>用户名</FormLabel>
              <TextField
                autoComplete="username"
                name="name"
                required
                fullWidth
                id="name"
                placeholder="请输入用户名"
                error={nameError}
                helperText={nameErrorMessage}
                color={nameError ? 'error' : 'primary'}
                onChange={() => {
                  if (nameError) {
                    setNameError(false);
                    setNameErrorMessage('');
                  }
                }}
              />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor="email" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>邮箱</FormLabel>
              <TextField
                required
                fullWidth
                id="email"
                placeholder="your@email.com"
                name="email"
                autoComplete="email"
                variant="outlined"
                error={emailError}
                helperText={emailErrorMessage}
                color={emailError ? 'error' : 'primary'}
                onChange={() => {
                  if (emailError) {
                    setEmailError(false);
                    setEmailErrorMessage('');
                  }
                }}
              />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor="code" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>验证码</FormLabel>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  required
                  id="code"
                  name="code"
                  placeholder="请输入验证码"
                  autoComplete="one-time-code"
                  variant="outlined"
                  error={codeError}
                  helperText={codeErrorMessage}
                  color={codeError ? 'error' : 'primary'}
                  sx={{ flex: 1 }}
                  onChange={() => {
                    if (codeError) {
                      setCodeError(false);
                      setCodeErrorMessage('');
                    }
                  }}
                />
                <Button variant="outlined" onClick={handleSendCode} disabled={countdown > 0 || sendingCode} sx={{ minWidth: '120px' }}>
                  {sendingCode ? '发送中...' : countdown > 0 ? `已发送 (${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, '0')})` : '发送验证码'}
                </Button>
              </Box>
            </FormControl>
            <FormControl>
              <FormLabel htmlFor="password" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>密码</FormLabel>
              <TextField
                required
                fullWidth
                name="password"
                placeholder="••••••"
                type="password"
                id="password"
                autoComplete="new-password"
                variant="outlined"
                error={passwordError}
                helperText={passwordErrorMessage}
                color={passwordError ? 'error' : 'primary'}
                onChange={() => {
                  if (passwordError) {
                    setPasswordError(false);
                    setPasswordErrorMessage('');
                  }
                }}
              />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor="confirmPassword" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>确认密码</FormLabel>
              <TextField
                required
                fullWidth
                name="confirmPassword"
                placeholder="••••••"
                type="password"
                id="confirmPassword"
                autoComplete="new-password"
                variant="outlined"
                error={confirmPasswordError}
                helperText={confirmPasswordErrorMessage}
                color={confirmPasswordError ? 'error' : 'primary'}
                onChange={() => {
                  if (confirmPasswordError) {
                    setConfirmPasswordError(false);
                    setConfirmPasswordErrorMessage('');
                  }
                }}
              />
            </FormControl>
            <Button type="submit" fullWidth variant="contained" disabled={isSubmitting}>
              {isSubmitting ? '注册中...' : '注册'}
            </Button>
          </Box>
          <Typography sx={{ textAlign: 'center' }}>
            已有账号？{' '}
            <Link component={RouterLink} to="/login" variant="body2" sx={{ alignSelf: 'center' }}>
              登录
            </Link>
          </Typography>
        </Card>
      </SignUpContainer>
    </AppTheme>
  );
}
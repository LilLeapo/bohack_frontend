import { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import { authService } from '../../lib/api/authService';
import apiClient from '../../lib/api/client';
import type { ApiResponse, User } from '../../types/api';

interface ForgotPasswordDialogProps {
  open: boolean;
  handleClose: () => void;
}

export default function ForgotPasswordDialog({ open, handleClose }: ForgotPasswordDialogProps) {
  // 单页弹窗，无需 step
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [codeSent, setCodeSent] = useState(false); // 是否已发送验证码

  // 重置所有状态
  const resetForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setVerificationCode('');
    setError('');
    setSuccess('');
    setCountdown(0);
    setCodeSent(false);
  };

  // 发送验证码
  const handleSendCode = async () => {
    if (!email) {
      setError('请输入邮箱地址');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('请输入有效的邮箱地址');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await authService.sendForgotPasswordCode(email);
      if (response.code === 200 || response.code === 0) {
        setSuccess('验证码已发送到您的邮箱');
        setCodeSent(true);
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setError(response.message || '发送验证码失败');
      }
    } catch (err: any) {
      const errorMessage = err?.message || '发送验证码失败，请稍后重试';
      setError(errorMessage);
      console.error('[ForgotPassword] 发送验证码失败:', err);
    } finally {
      setLoading(false);
    }
  };



  // 重置密码
  const handleResetPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    // 验证表单
    if (!email || !verificationCode || !password) {
      setError('请填写所有必填项');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('请输入有效的邮箱地址');
      return;
    }
    if (verificationCode.length !== 6) {
      setError('验证码应为6位数字');
      return;
    }
    if (password.length < 6) {
      setError('密码长度至少为 6 位');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    setLoading(true);
    try {
      const response = await authService.resetPassword(
        email,
        verificationCode,
        password
      );
      if (response.code === 200 || response.code === 0) {
        setSuccess('密码重置成功！请使用新密码登录');
        setTimeout(() => {
          handleClose();
          resetForm();
        }, 2000);
      } else {
        setError(response.message || '密码重置失败');
      }
    } catch (err: any) {
      const errorMessage = err?.message || '密码重置失败，请检查验证码是否正确';
      setError(errorMessage);
      console.error('[ForgotPassword] 重置密码失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDialogClose = () => {
    handleClose();
    setTimeout(resetForm, 300); 
  };

  return (
    <Dialog
      open={open}
      onClose={handleDialogClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { backgroundImage: 'none' },
      }}
    >
      <DialogTitle>重置密码</DialogTitle>
      <form onSubmit={handleResetPassword}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <DialogContentText>
            请输入您的账号邮箱地址、验证码和新密码。
          </DialogContentText>
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}
          <FormControl>
            <FormLabel htmlFor="email" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold', mb: 1 }}>邮箱地址</FormLabel>
            <TextField
              id="email"
              autoFocus
              required
              placeholder="your@email.com"
              type="email"
              fullWidth
              variant="outlined"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </FormControl>
          <FormControl>
            <FormLabel htmlFor="verification-code" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold', mb: 1 }}>验证码</FormLabel>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'stretch' }}>
              <TextField
                id="verification-code"
                required
                placeholder="请输入6位验证码"
                variant="outlined"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                disabled={loading}
                inputProps={{ maxLength: 6 }}
                sx={{ flex: 1 }}
              />
              <Button
                variant="outlined"
                onClick={handleSendCode}
                disabled={loading || countdown > 0 || !email}
                sx={{ minWidth: '120px' }}
              >
                {countdown > 0 ? `${countdown}s` : '发送验证码'}
              </Button>
            </Box>
          </FormControl>
          <FormControl>
            <FormLabel htmlFor="new-password" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold', mb: 1 }}>新密码</FormLabel>
            <TextField
              id="new-password"
              required
              placeholder="至少6位"
              type="password"
              fullWidth
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </FormControl>
          <FormControl>
            <FormLabel htmlFor="confirm-password" sx={{ color: 'white', fontSize: '16px', fontWeight: 'bold', mb: 1 }}>确认新密码</FormLabel>
            <TextField
              id="confirm-password"
              required
              placeholder="再次输入新密码"
              type="password"
              fullWidth
              variant="outlined"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
            />
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ pb: 3, px: 3 }}>
          <Button onClick={handleDialogClose} disabled={loading}>
            取消
          </Button>
          <Button
            variant="contained"
            type="submit"
            disabled={loading}
            sx={{ color: 'black' }}
          >
            {loading ? <CircularProgress size={24} /> : '重置密码'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

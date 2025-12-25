import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../lib/api/authService';
import { registrationService } from '../../lib/api/registrationService';
import { uploadService } from '../../lib/api/uploadService';
import { redPacketService } from '../../lib/api/redPacketService';
import type { User } from '../../types/api';

const DashboardProfilePage = () => {
  const navigate = useNavigate();
  const [qrHovered, setQrHovered] = useState(false);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Registration status: 'none' | 'pending' | 'approved' | null (loading)
  const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);
  const [qrTimestamp, setQrTimestamp] = useState<number>(Date.now());
  const [showMap, setShowMap] = useState(false);

  // Avatar upload states
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Red packet states
  const [hasActiveRedPacket, setHasActiveRedPacket] = useState(false);
  const [isClaimingRedPacket, setIsClaimingRedPacket] = useState(false);
  const [redPacketMessage, setRedPacketMessage] = useState<string | null>(null);
  const [redPacketMessageType, setRedPacketMessageType] = useState<'success' | 'error'>('success');




  // Generate QR code content with uid and 10-minute interval timestamp
  const qrCodeContent = useMemo(() => {
    if (!profile?.uid) return 'BoHack_Guest';
    // Round to 10-minute intervals
    const interval = 10 * 60 * 1000; // 10 minutes in ms
    const roundedTime = Math.floor(qrTimestamp / interval) * interval;
    return `BoHack_${profile.uid}_${roundedTime}`;
  }, [profile?.uid, qrTimestamp]);

  // Update QR timestamp every 10 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      setQrTimestamp(Date.now());
    }, 10 * 60 * 1000); // 10 minutes

    return () => clearInterval(interval);
  }, []);

  // Check for active red packets (polling every 30 seconds)
  useEffect(() => {
    const checkRedPacket = async () => {
      try {
        const response = await redPacketService.checkRedPacket();
        if (response.code === 0 && response.data) {
          // Show button only if there's an active red packet AND user hasn't claimed it
          setHasActiveRedPacket(response.data.has_active && !response.data.user_claimed);
        } else {
          setHasActiveRedPacket(false);
        }
      } catch (error) {
        console.error('[DashboardProfilePage] 检查红包失败:', error);
        setHasActiveRedPacket(false);
      }
    };

    // Check immediately on mount
    checkRedPacket();

    // Then poll every 30 seconds
    const interval = setInterval(checkRedPacket, 30 * 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch profile
        const profileResponse = await authService.getProfile();
        if (profileResponse.code === 0 && profileResponse.data) {
          setProfile(profileResponse.data);
        } else {
          setError(profileResponse.message || '获取用户信息失败');
        }

        // Fetch registration status
        try {
          const regResponse = await registrationService.getRegistrationStatus();
          if (regResponse.code === 0 || regResponse.code === 200) {
            // Map status from API: pending -> 已报名待审核, approved -> 审核通过，恭喜您成为参赛者, rejected -> 审核未通过，欢迎您以体验者身份参加
            const status = regResponse.data?.status;
            if (status === 'approved') {
              setRegistrationStatus('approved');
            } else if (status === 'pending') {
              setRegistrationStatus('pending');
            } else if (status === 'rejected') {
              setRegistrationStatus('rejected');
            } else {
              setRegistrationStatus('none');
            }
          } else {
            setRegistrationStatus('none');
          }
        } catch {
          setRegistrationStatus('none');
        }
      } catch (err: any) {
        console.error('[DashboardProfilePage] 获取数据失败:', err);
        setError(err.message || '获取用户信息失败');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle avatar file selection
  const handleAvatarFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('仅支持 JPG、PNG、GIF、WEBP 格式的图片');
      return;
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      setUploadError('图片大小不能超过 10MB');
      return;
    }

    // Clear previous errors
    setUploadError(null);
    setUploadSuccess(null);

    // Set selected file and create preview URL
    setSelectedAvatarFile(file);
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreviewUrl(previewUrl);

    // Trigger upload immediately
    handleAvatarUpload(file);
  };

  // Handle avatar upload
  const handleAvatarUpload = async (file: File) => {
    setIsUploadingAvatar(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      // Upload to R2
      const uploadResult = await uploadService.uploadToR2(file, 'avatar');

      if (uploadResult.code !== 0 || !uploadResult.data?.url) {
        throw new Error('图片上传失败');
      }

      const avatarUrl = uploadResult.data.url;

      // Update user profile
      const updateResult = await authService.updateProfile({ avatarUrl });

      if (updateResult.code !== 0 || !updateResult.data) {
        throw new Error('更新个人资料失败');
      }

      // Update local profile state
      setProfile(updateResult.data);
      setUploadSuccess('头像更新成功！');

      // Clear preview and selected file after successful upload
      setTimeout(() => {
        setAvatarPreviewUrl(null);
        setSelectedAvatarFile(null);
        setUploadSuccess(null);
      }, 3000);

    } catch (err: any) {
      console.error('[DashboardProfilePage] 头像上传失败:', err);
      setUploadError(err.message || '头像上传失败，请重试');
      // Clear preview on error
      setAvatarPreviewUrl(null);
      setSelectedAvatarFile(null);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Handle red packet claim
  const handleClaimRedPacket = async () => {
    setIsClaimingRedPacket(true);
    setRedPacketMessage(null);

    try {
      const response = await redPacketService.claimRedPacket();

      if (response.code === 0 && response.data) {
        if (response.data.success) {
          // Success - show message and refresh profile
          setRedPacketMessage(response.data.message);
          setRedPacketMessageType('success');
          setHasActiveRedPacket(false); // Hide button immediately

          // Refresh profile to update balance
          const profileResponse = await authService.getProfile();
          if (profileResponse.code === 0 && profileResponse.data) {
            setProfile(profileResponse.data);
          }
        } else {
          // Failed to claim
          setRedPacketMessage(response.data.message);
          setRedPacketMessageType('error');
        }
      } else {
        setRedPacketMessage('领取失败，请重试');
        setRedPacketMessageType('error');
      }

      // Auto-dismiss message after 5 seconds
      setTimeout(() => {
        setRedPacketMessage(null);
      }, 5000);

      // Re-check red packet status after claiming
      setTimeout(async () => {
        try {
          const checkResponse = await redPacketService.checkRedPacket();
          if (checkResponse.code === 0 && checkResponse.data) {
            setHasActiveRedPacket(checkResponse.data.has_active && !checkResponse.data.user_claimed);
          }
        } catch (error) {
          console.error('[DashboardProfilePage] 重新检查红包状态失败:', error);
        }
      }, 1000);

    } catch (err: any) {
      console.error('[DashboardProfilePage] 领取红包失败:', err);
      setRedPacketMessage(err.message || '领取失败，请重试');
      setRedPacketMessageType('error');
      setTimeout(() => {
        setRedPacketMessage(null);
      }, 5000);
    } finally {
      setIsClaimingRedPacket(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#030305] text-gray-300 font-sans flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">加载中...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-[#030305] text-gray-300 font-sans flex items-center justify-center">
        <div className="text-center glass-premium rounded-2xl p-8 border border-red-500/30">
          <svg className="w-12 h-12 text-red-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-red-400 mb-2">获取用户信息失败</p>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030305] text-gray-300 font-sans relative overflow-hidden selection:bg-white/10">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIj48ZmlsdGVyIGlkPSJnaSI+PGZlVHVyYnVsZW5jZSB0eXBlPSJmcmFjdGFsTm9pc2UiIGJhc2VGcmVxdWVuY3k9IjAuNjUiIG51bU9jdGF2ZXM9IjMiIHN0aXRjaFRpbGVzPSJzdGl0Y2giLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjZykiIG9wYWNpdHk9IjAuMDMiLz48L3N2Zz4=')] pointer-events-none z-50 mix-blend-overlay opacity-40"></div>
      <div className="fixed inset-0 bg-[radial-gradient(100%_50%_at_50%_0%,rgba(56,189,248,0.08)_0%,rgba(0,0,0,0)_100%)] pointer-events-none z-0"></div>
      <div className="fixed -top-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none z-0"></div>
      <div className="fixed -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-7xl">

        {/* Header */}
        <header className="mb-8 md:mb-12">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3 opacity-70">
              <div className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </div>
              <span className="text-[10px] font-mono tracking-[0.2em] uppercase">System Live</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/dashboard/scan')}
                className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-xs text-gray-300"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
                <span>Scan</span>
              </button>
              <button
                onClick={() => navigate('/')}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-xs text-gray-300"
              >
                返回到主页
              </button>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-light tracking-tight text-white mb-3">
            个人中心 <span className="font-medium bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent">Profile</span>
          </h1>
          <p className="text-sm md:text-base text-gray-400 max-w-2xl">
            管理你的参赛信息、团队协作与赛事进展
          </p>
        </header>

        {/* Main Grid - Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">

          {/* Left Column - ID Card & Stats (Mobile Full Width, Desktop 5 cols) */}
          <div className="lg:col-span-5 space-y-6">

            {/* Contestant ID Card */}
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/20 to-purple-500/20 blur-3xl rounded-full opacity-50 group-hover:opacity-75 transition-opacity duration-700"></div>

              <div className="glass-premium rounded-3xl p-6 md:p-8 relative overflow-hidden border border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1),0_1px_2px_0_rgba(0,0,0,0.4)] transition-all duration-300 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_4px_12px_0_rgba(0,0,0,0.5)]">

                {/* Hologram Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-30 pointer-events-none"></div>

                {/* Lanyard Slot */}
                <div className="w-16 h-2 mx-auto mb-6 rounded-full bg-[#1a1a20] shadow-[inset_0_1px_3px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.1)]"></div>

                {/* Badge */}
                <div className="text-center mb-6 relative z-10">
                  <div className="inline-block px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-[10px] font-mono tracking-[0.2em] mb-6 shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                    OFFICIAL CONTESTANT
                  </div>

                  {/* Avatar */}
                  <div className="relative w-28 h-28 mx-auto mb-4">
                    <input
                      type="file"
                      id="avatar-upload"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={handleAvatarFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="avatar-upload"
                      className="block w-28 h-28 rounded-full p-1 border-2 border-white/10 bg-white/5 relative cursor-pointer group/avatar transition-all hover:border-blue-500/50"
                    >
                      <img
                        src={avatarPreviewUrl || profile?.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${profile?.username || 'User'}`}
                        className="w-full h-full rounded-full bg-[#1a1a1a]"
                        alt="Avatar"
                      />

                      {/* Upload overlay */}
                      {!isUploadingAvatar && (
                        <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
                          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                      )}

                      {/* Loading spinner */}
                      {isUploadingAvatar && (
                        <div className="absolute inset-0 rounded-full bg-black/70 flex items-center justify-center">
                          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}

                      <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-2 border-[#030305] rounded-full"></div>
                    </label>
                  </div>


                  <h2 className="text-2xl md:text-3xl font-medium text-white tracking-tight">{profile?.username || '用户'}</h2>
                  <p className="text-xs text-gray-500 font-mono mt-1">ID: #{profile?.uid || '----'}</p>
                  {profile?.bio && (
                    <p className="text-sm text-gray-400 mt-2 max-w-xs mx-auto">{profile.bio}</p>
                  )}
                </div>



                {/* QR Code - Dynamic with uid and 10-min interval */}
                <div
                  className="bg-white/5 rounded-2xl border border-white/5 p-6 mb-6 relative overflow-hidden cursor-pointer transition-all duration-300 hover:bg-white/10"
                  onMouseEnter={() => setQrHovered(true)}
                  onMouseLeave={() => setQrHovered(false)}
                >
                  <div className="w-48 h-48 bg-white p-3 rounded-xl mx-auto relative">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodeContent)}`}
                      className="w-full h-full mix-blend-multiply opacity-90"
                      alt="QR Code"
                    />
                    {/* Scanning Line Animation */}
                    {qrHovered && (
                      <div className="absolute top-0 left-0 w-full h-0.5 bg-blue-500 shadow-[0_0_8px_#3B82F6] animate-scan-line"></div>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-500 font-mono mt-4 text-center tracking-widest uppercase">
                    Scan for Check-in & Pay
                  </p>
                </div>

                <div className="border-t border-white/10 pt-4 space-y-3 relative z-10">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-500 uppercase font-mono">Email</span>
                    <span className="text-sm text-white font-medium">{profile?.email || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-500 uppercase font-mono">Phone</span>
                    <span className="text-sm text-gray-300 font-mono">{profile?.phone || '未设置'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-500 uppercase font-mono">Status</span>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                      <span className="text-sm text-white font-mono">ACTIVE</span>
                    </div>
                  </div>
                  {profile?.createdAt && (
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-gray-500 uppercase font-mono">Joined</span>
                      <span className="text-sm text-gray-400 font-mono">
                        {new Date(profile.createdAt).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                  )}
                </div>




              </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Breaker */}
              <button
                onClick={() => navigate('/breaker')}
                className="glass-premium p-4 rounded-xl border border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all duration-300 group flex flex-col items-center gap-3 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative z-10">
                  <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-white relative z-10">破壁者</span>
              </button>

              {/* Scan Pay */}
              <button
                onClick={() => navigate('/dashboard/scan')}
                className="glass-premium p-4 rounded-xl border border-white/10 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all duration-300 group flex flex-col items-center gap-3 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative z-10">
                  <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-white relative z-10">扫一扫</span>
              </button>

              {/* Display */}
              <button
                onClick={() => navigate('/live')}
                className="glass-premium p-4 rounded-xl border border-white/10 hover:border-green-500/50 hover:bg-green-500/10 transition-all duration-300 group flex flex-col items-center gap-3 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative z-10">
                  <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h2a2 2 0 002-2z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-white relative z-10">展板</span>
              </button>

              {/* Wallet */}
              <button
                onClick={() => navigate('/wallet')}
                className="glass-premium p-4 rounded-xl border border-white/10 hover:border-yellow-500/50 hover:bg-yellow-500/10 transition-all duration-300 group flex flex-col items-center gap-3 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative z-10">
                  <svg className="w-5 h-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-white relative z-10">钱包</span>
              </button>

              {/* Team */}
              <button
                onClick={() => navigate('/team')}
                className="glass-premium p-4 rounded-xl border border-white/10 hover:border-red-500/50 hover:bg-red-500/10 transition-all duration-300 group flex flex-col items-center gap-3 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative z-10">
                  <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-white relative z-10">团队</span>
              </button>

              {/* Investment Panel */}
              <button
                onClick={() => navigate('/investment')}
                className="glass-premium p-4 rounded-xl border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all duration-300 group flex flex-col items-center gap-3 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative z-10">
                  <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-white relative z-10">投资面板</span>
              </button>

              {/* Red Packet - Conditionally rendered */}
              {hasActiveRedPacket && (
                <button
                  onClick={handleClaimRedPacket}
                  disabled={isClaimingRedPacket}
                  className="glass-premium p-4 rounded-xl border border-white/10 hover:border-red-500/50 hover:bg-red-500/10 transition-all duration-300 group flex flex-col items-center gap-3 relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative z-10">
                    {isClaimingRedPacket ? (
                      <div className="w-5 h-5 border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm font-medium text-white relative z-10">领红包</span>
                </button>
              )}

              {/* Tarot
              <button
                onClick={() => navigate('/tarot')}
                className="glass-premium p-4 rounded-xl border border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all duration-300 group flex flex-col items-center gap-3 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 relative z-10">
                  <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 3.214L13 21l-2.286-6.857L5 12l5.714-3.214L13 3z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-white relative z-10">塔罗牌</span>
              </button>
              */}
            </div>

            {/* Stats Cards - Hidden until event starts
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-premium rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all duration-300 group">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-3">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-sm text-gray-400 mb-1">参赛时长</div>
                <div className="text-2xl font-mono text-white">14h 32m</div>
              </div>

              <div className="glass-premium rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all duration-300 group">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
                <div className="text-sm text-gray-400 mb-1">完成任务</div>
                <div className="text-2xl font-mono text-white">3/5</div>
              </div>

              <div className="glass-premium rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all duration-300 group">
                <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 mb-3">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div className="text-sm text-gray-400 mb-1">团队成员</div>
                <div className="text-2xl font-mono text-white">4</div>
              </div>

              <div className="glass-premium rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all duration-300 group">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-3">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div className="text-sm text-gray-400 mb-1">排名</div>
                <div className="text-2xl font-mono text-white">#12</div>
              </div>
            </div>
            */}
          </div>

          {/* Right Column - Details (Mobile Full Width, Desktop 7 cols) */}
          <div className="lg:col-span-7 space-y-6">

            {/* Current Phase */}
            <div className="glass-premium rounded-2xl p-6 border border-white/10 relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500"></div>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="text-[10px] text-gray-500 font-mono uppercase mb-2">Current Phase</div>
                  <div className={`text-2xl md:text-3xl font-mono ${registrationStatus === 'approved' ? 'text-green-400' :
                    registrationStatus === 'pending' ? 'text-blue-400 animate-pulse' :
                      registrationStatus === 'rejected' ? 'text-red-400' :
                        'text-yellow-400'
                    }`}>
                    {registrationStatus === null ? 'LOADING...' :
                      registrationStatus === 'approved' ? '审核通过，恭喜您成为参赛者' :
                        registrationStatus === 'pending' ? '已报名待审核' :
                          registrationStatus === 'rejected' ? '审核未通过，欢迎您以体验者身份参加' :
                            '未报名'}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-gray-600"></div>
                    <span className="text-xs text-gray-500">Kick-off</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-gray-600"></div>
                    <span className="text-xs text-gray-500">Development</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-gray-600 border border-white/10"></div>
                    <span className="text-xs text-gray-500">Submission</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Resource Card - 现场资源 */}
            <div className="glass-premium rounded-2xl p-6 border border-white/10">
              <h3 className="text-sm font-medium text-white mb-4">现场资源</h3>
              <div className="space-y-3">
                <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                  <div className="text-[10px] text-gray-500 font-mono uppercase mb-2">Wi-Fi SSID</div>
                  <div className="text-sm text-white font-mono">BOHACK</div>
                </div>
                <div
                  className="bg-black/30 p-4 rounded-xl border border-white/5"
                >
                  <div className="text-[10px] text-gray-500 font-mono uppercase mb-2">Password</div>
                  <div className="text-sm text-white font-mono">bohack2025</div>
                </div>
                <button
                  onClick={() => setShowMap(true)}
                  className="w-full bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 p-4 rounded-xl border border-blue-500/30 transition-all duration-300 flex items-center justify-center gap-2 group"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  <span className="text-sm font-medium">查看导览图</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .glass-premium {
          background: rgba(15, 15, 20, 0.5);
          backdrop-filter: blur(24px) saturate(110%);
          -webkit-backdrop-filter: blur(24px) saturate(110%);
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .animate-pulse-slow {
          animation: pulse-slow 8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes scan-line {
          0% { transform: translateY(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(11rem); opacity: 0; }
        }

        .animate-scan-line {
          animation: scan-line 2.5s ease-in-out infinite;
        }

        @keyframes slide-down {
          0% { transform: translate(-50%, -100%); opacity: 0; }
          10% { transform: translate(-50%, 0); opacity: 1; }
          90% { transform: translate(-50%, 0); opacity: 1; }
          100% { transform: translate(-50%, 0); opacity: 1; }
        }

        .animate-slide-down {
          animation: slide-down 0.3s ease-out forwards;
        }
      `}</style>

      {/* Red Packet Toast Message */}
      {redPacketMessage && (
        <div className="fixed top-8 left-1/2 transform -translate-x-1/2 z-[60] animate-slide-down">
          <div className={`glass-premium px-6 py-4 rounded-xl border ${redPacketMessageType === 'success'
              ? 'border-green-500/50 bg-green-500/10'
              : 'border-red-500/50 bg-red-500/10'
            } shadow-2xl flex items-center gap-3 max-w-md`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${redPacketMessageType === 'success'
                ? 'bg-green-500/20'
                : 'bg-red-500/20'
              }`}>
              {redPacketMessageType === 'success' ? (
                <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            <p className={`text-sm font-medium ${redPacketMessageType === 'success'
                ? 'text-green-300'
                : 'text-red-300'
              }`}>
              {redPacketMessage}
            </p>
          </div>
        </div>
      )}

      {/* Map Modal */}
      {showMap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setShowMap(false)}>
          <div className="relative w-full max-w-4xl bg-[#1a1a20] rounded-2xl border border-white/10 overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
              <h3 className="text-xl font-medium text-white">场地导览图</h3>
              <button
                onClick={() => setShowMap(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 md:p-10 flex items-center justify-center bg-[#0a0a0f] min-h-[400px]">
              {/* Placeholder for map image - replace src with actual map image when available */}
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/30">
                  <svg className="w-10 h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                </div>
                <p className="text-gray-400 text-lg mb-2">Map Coming Soon</p>
                <p className="text-gray-600 text-sm">导览图即将上线，敬请期待</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardProfilePage;

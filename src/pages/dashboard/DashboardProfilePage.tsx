import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../lib/api/authService';
import { registrationService } from '../../lib/api/registrationService';
import { useAuthStore } from '../../stores/authStore';
import type { User } from '../../types/api';

const DashboardProfilePage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [qrHovered, setQrHovered] = useState(false);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Registration status: 'none' | 'pending' | 'approved' | null (loading)
  const [registrationStatus, setRegistrationStatus] = useState<string | null>(null);
  const [qrTimestamp, setQrTimestamp] = useState<number>(Date.now());

  // Toast helper for placeholder actions
  const showWaitingToast = () => {
    alert('请等待活动开始');
  };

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
                onClick={() => navigate('/dashboard')}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-xs text-gray-300"
              >
                Back to Dashboard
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
                  <div className="w-28 h-28 mx-auto rounded-full p-1 border-2 border-white/10 bg-white/5 relative mb-4">
                    <img
                      src={profile?.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${profile?.username || 'User'}`}
                      className="w-full h-full rounded-full bg-[#1a1a1a]"
                      alt="Avatar"
                    />
                    <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-2 border-[#030305] rounded-full"></div>
                  </div>

                  <h2 className="text-2xl md:text-3xl font-medium text-white tracking-tight">{profile?.username || '用户'}</h2>
                  <p className="text-xs text-gray-500 font-mono mt-1">ID: #{profile?.uid || '----'}</p>
                  {profile?.bio && (
                    <p className="text-sm text-gray-400 mt-2 max-w-xs mx-auto">{profile.bio}</p>
                  )}
                </div>

                {/* Wallet Balance Card */}
                <div className="glass-premium rounded-2xl p-6 border border-white/10 relative overflow-hidden group mb-6">
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="relative z-10 flex justify-between items-center">
                        <div>
                            <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest mb-1">Wallet Balance</p>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-mono font-medium text-white">
                                    {profile?.bk_balance !== undefined ? profile.bk_balance : '--'}
                                </span>
                                <span className="text-sm text-yellow-500 font-bold">BK</span>
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500">
                             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                             </svg>
                        </div>
                    </div>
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

                {/* Payment Button */}
                <button
                  onClick={showWaitingToast}
                  className="w-full mt-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-white transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 group"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                  <span>扫描二维码支付</span>
                </button>

                {/* Admin Buttons - Visible to all users, but access controlled by AdminRoute */}
                <div className="mt-4 space-y-3">
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                  <div className="text-center">
                    <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-1 rounded border ${
                      user?.role === 'admin' 
                        ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' 
                        : 'text-gray-500 bg-gray-500/10 border-gray-500/20'
                    }`}>
                      {user?.role === 'admin' ? '管理员权限' : '需要管理员权限'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => navigate('/live')}
                      className="py-3 px-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 hover:from-blue-500/20 hover:to-purple-500/20 border border-blue-500/30 hover:border-blue-500/50 rounded-xl text-sm text-blue-400 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 group"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h2a2 2 0 002-2z" />
                      </svg>
                      <span>展板</span>
                    </button>
                    <button
                      onClick={() => navigate('/tarot')}
                      className="py-3 px-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 hover:from-purple-500/20 hover:to-pink-500/20 border border-purple-500/30 hover:border-purple-500/50 rounded-xl text-sm text-purple-400 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 group"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>塔罗牌</span>
                    </button>
                  </div>
                </div>
              </div>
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

            {/* Project Information */}
            <div className="glass-premium rounded-2xl p-6 border border-white/10">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  项目信息
                </h3>
                <span className="text-[10px] bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded border border-yellow-500/20">DRAFT</span>
              </div>

              <div className="space-y-4">
                <div className="group">
                  <label className="block text-[10px] text-gray-500 font-mono uppercase mb-2 group-focus-within:text-blue-400 transition-colors">Project Name</label>
                  <input
                    type="text"
                    defaultValue="Neural Link V1"
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 font-mono uppercase mb-2">Tagline</label>
                  <input
                    type="text"
                    defaultValue="Connecting minds through code."
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 font-mono uppercase mb-2">Repository URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      defaultValue="github.com/neo/neural-link"
                      className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-400 font-mono focus:outline-none focus:border-blue-500/50 transition-colors"
                    />
                    <button className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition text-white">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                    </button>
                  </div>
                </div>

                <button className="w-full mt-4 py-3 bg-blue-500/10 border border-blue-500/50 text-blue-400 rounded-xl text-sm font-medium hover:bg-blue-500/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 group">
                  <span>部署并提交</span>
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Team & Resources - Mobile Stack, Desktop Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Active Squad - Show only self */}
              <div className="glass-premium rounded-2xl p-6 border border-white/10">
                <h3 className="text-sm font-medium text-white mb-4">团队成员</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3">
                      <img
                        src={profile?.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${profile?.username || 'User'}`}
                        className="w-10 h-10 rounded-full bg-black"
                        alt=""
                      />
                      <div>
                        <div className="text-sm text-gray-200">{profile?.username || '用户'} <span className="text-xs text-gray-600">(You)</span></div>
                      </div>
                    </div>
                    <span className="text-[10px] text-green-400 font-mono">MEMBER</span>
                  </div>

                  <button
                    onClick={showWaitingToast}
                    className="flex items-center justify-center gap-3 w-full p-3 rounded-xl hover:bg-white/5 border border-white/10 hover:border-white/20 transition group"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-gray-400 border border-white/10 group-hover:border-white/20">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                    <div className="text-sm text-gray-400 group-hover:text-gray-200 transition">邀请队友</div>
                  </button>
                </div>
              </div>

              {/* Field Resources */}
              <div className="glass-premium rounded-2xl p-6 border border-white/10">
                <h3 className="text-sm font-medium text-white mb-4">现场资源</h3>
                <div className="space-y-3">
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] text-gray-500 font-mono uppercase mb-2">Wi-Fi SSID</div>
                    <div className="text-sm text-white font-mono">BoHack_Secure</div>
                  </div>
                  <div
                    className="bg-black/30 p-4 rounded-xl border border-white/5 cursor-pointer hover:bg-white/5 transition"
                    onClick={showWaitingToast}
                  >
                    <div className="text-[10px] text-gray-500 font-mono uppercase mb-2">Password</div>
                    <div className="text-sm text-blue-400 font-mono hover:underline">Click2Reveal</div>
                  </div>
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] text-gray-500 font-mono uppercase mb-2">Support Desk</div>
                    <div className="text-sm text-white font-mono">Booth #3 - Main Hall</div>
                  </div>
                  <button
                    onClick={showWaitingToast}
                    className="w-full bg-white/5 p-4 rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/20 transition flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    <span className="text-sm text-gray-400">查看导视图</span>
                  </button>
                </div>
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
      `}</style>
    </div>
  );
};

export default DashboardProfilePage;

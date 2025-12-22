import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

// ========== SVG Icons ==========
const LiveIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <path d="M8 21h8" />
    <path d="M12 17v4" />
    <circle cx="12" cy="10" r="2" />
  </svg>
);

const WalletIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4h-4z" />
  </svg>
);

const TeamIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const UserIcon = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="5" />
    <path d="M20 21a8 8 0 0 0-16 0" />
  </svg>
);

// ========== Profile Page Component ==========
const Profile = () => {
  const user = useAuthStore((state) => state.user);

  const menuItems = [
    {
      icon: <LiveIcon />,
      title: '活动展板',
      description: '查看实时活动状态、排行榜和日程',
      path: '/live',
      color: 'cyan',
    },
    {
      icon: <WalletIcon />,
      title: '我的钱包',
      description: '管理余额、转账和交易记录',
      path: '/wallet',
      color: 'blue',
    },
    {
      icon: <TeamIcon />,
      title: '我的团队',
      description: '查看团队信息、成员和邀请码',
      path: '/team',
      color: 'purple',
    },
  ];

  const getColorClasses = (color) => {
    const colors = {
      cyan: {
        iconBg: 'rgba(6, 182, 212, 0.1)',
        iconBorder: 'rgba(6, 182, 212, 0.2)',
        iconColor: '#22d3ee',
        hoverBorder: 'rgba(6, 182, 212, 0.3)',
      },
      blue: {
        iconBg: 'rgba(59, 130, 246, 0.1)',
        iconBorder: 'rgba(59, 130, 246, 0.2)',
        iconColor: '#60a5fa',
        hoverBorder: 'rgba(59, 130, 246, 0.3)',
      },
      purple: {
        iconBg: 'rgba(168, 85, 247, 0.1)',
        iconBorder: 'rgba(168, 85, 247, 0.2)',
        iconColor: '#a78bfa',
        hoverBorder: 'rgba(168, 85, 247, 0.3)',
      },
    };
    return colors[color] || colors.blue;
  };

  return (
    <div style={styles.page}>
      {/* Background Effects */}
      <div style={styles.noiseOverlay} />
      <div style={styles.gradientOverlay} />
      <div style={{ ...styles.glow, ...styles.glowPurple }} />
      <div style={{ ...styles.glow, ...styles.glowBlue }} />

      {/* Main Content */}
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerStatus}>
            <div style={styles.statusDot}>
              <span style={styles.statusPing} />
              <span style={styles.statusCore} />
            </div>
            <span style={styles.statusText}>PERSONAL CENTER</span>
          </div>
          <h1 style={styles.title}>
            个人<span style={styles.titleAccent}>中心</span>
          </h1>
          <p style={styles.subtitle}>管理您的账户和活动参与</p>
        </div>

        {/* User Info Card */}
        <div style={styles.userCard}>
          <div style={styles.userCardContent}>
            <div style={styles.avatarContainer}>
              <UserIcon />
            </div>
            <div style={styles.userInfo}>
              <div style={styles.userName}>{user?.username || '未登录'}</div>
              <div style={styles.userUid}>UID: {user?.uid || '—'}</div>
            </div>
          </div>
        </div>

        {/* Menu Grid */}
        <div style={styles.menuGrid}>
          {menuItems.map((item) => {
            const colorClasses = getColorClasses(item.color);
            return (
              <Link
                key={item.path}
                to={item.path}
                style={styles.menuCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = colorClasses.hoverBorder;
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={styles.menuCardContent}>
                  <div
                    style={{
                      ...styles.iconContainer,
                      background: colorClasses.iconBg,
                      border: `1px solid ${colorClasses.iconBorder}`,
                      color: colorClasses.iconColor,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div style={styles.menuTextContainer}>
                    <h3 style={styles.menuTitle}>{item.title}</h3>
                    <p style={styles.menuDesc}>{item.description}</p>
                  </div>
                  <div style={styles.arrowIcon}>
                    <ArrowRightIcon />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <span style={styles.footerText}>BoHack 2024</span>
        </div>
      </div>
    </div>
  );
};

// ========== Styles ==========
const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#030305',
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Microsoft YaHei", "PingFang SC", sans-serif',
    color: '#d1d5db',
    position: 'relative',
    overflowX: 'hidden',
  },
  noiseOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundImage: `url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIj48ZmlsdGVyIGlkPSJnaSI+PGZlVHVyYnVsZW5jZSB0eXBlPSJmcmFjdGFsTm9pc2UiIGJhc2VGcmVxdWVuY3k9IjAuNjUiIG51bU9jdGF2ZXM9IjMiIHN0aXRjaFRpbGVzPSJzdGl0Y2giLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjZykiIG9wYWNpdHk9IjAuMDMiLz48L3N2Zz4=")`,
    pointerEvents: 'none',
    zIndex: 50,
    mixBlendMode: 'overlay',
    opacity: 0.4,
  },
  gradientOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(100% 50% at 50% 0%, rgba(56, 189, 248, 0.05) 0%, rgba(0, 0, 0, 0) 100%)',
    pointerEvents: 'none',
    zIndex: 0,
  },
  glow: {
    position: 'fixed',
    width: '384px',
    height: '384px',
    borderRadius: '9999px',
    filter: 'blur(120px)',
    pointerEvents: 'none',
    zIndex: 0,
    animation: 'pulse-slow 6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
  },
  glowPurple: {
    top: '-160px',
    right: '-160px',
    background: 'rgba(168, 85, 247, 0.1)',
  },
  glowBlue: {
    top: '50%',
    left: '-160px',
    background: 'rgba(59, 130, 246, 0.1)',
  },
  container: {
    position: 'relative',
    zIndex: 10,
    maxWidth: '800px',
    margin: '0 auto',
    padding: '3rem 1rem',
  },
  header: {
    marginBottom: '2rem',
  },
  headerStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
    opacity: 0.7,
  },
  statusDot: {
    position: 'relative',
    display: 'flex',
    height: '8px',
    width: '8px',
  },
  statusPing: {
    position: 'absolute',
    display: 'inline-flex',
    height: '100%',
    width: '100%',
    borderRadius: '9999px',
    background: '#4ade80',
    opacity: 0.75,
    animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite',
  },
  statusCore: {
    position: 'relative',
    display: 'inline-flex',
    borderRadius: '9999px',
    height: '8px',
    width: '8px',
    background: '#22c55e',
  },
  statusText: {
    fontSize: '10px',
    fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
  },
  title: {
    fontSize: '2.25rem',
    fontWeight: 300,
    letterSpacing: '-0.025em',
    color: 'white',
    marginBottom: '0.5rem',
  },
  titleAccent: {
    fontWeight: 500,
    background: 'linear-gradient(to bottom right, white, #6b7280)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  },
  subtitle: {
    fontSize: '1rem',
    color: '#6b7280',
  },
  userCard: {
    background: 'rgba(15, 15, 20, 0.6)',
    backdropFilter: 'blur(24px) saturate(110%)',
    WebkitBackdropFilter: 'blur(24px) saturate(110%)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
    borderRadius: '1.5rem',
    padding: '1.5rem',
    marginBottom: '1.5rem',
  },
  userCardContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  avatarContainer: {
    width: '80px',
    height: '80px',
    borderRadius: '1rem',
    background: 'rgba(59, 130, 246, 0.1)',
    border: '1px solid rgba(59, 130, 246, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#60a5fa',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: '1.5rem',
    fontWeight: 500,
    color: 'white',
    marginBottom: '0.25rem',
  },
  userUid: {
    fontSize: '0.875rem',
    color: '#6b7280',
    fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
  },
  menuGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  menuCard: {
    display: 'block',
    background: 'rgba(15, 15, 20, 0.6)',
    backdropFilter: 'blur(24px) saturate(110%)',
    WebkitBackdropFilter: 'blur(24px) saturate(110%)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
    borderRadius: '1rem',
    padding: '1.25rem',
    textDecoration: 'none',
    transition: 'all 0.3s ease',
  },
  menuCardContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  iconContainer: {
    width: '3rem',
    height: '3rem',
    borderRadius: '0.75rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: '1.125rem',
    fontWeight: 500,
    color: 'white',
    marginBottom: '0.25rem',
  },
  menuDesc: {
    fontSize: '0.875rem',
    color: '#6b7280',
    margin: 0,
  },
  arrowIcon: {
    color: '#6b7280',
    flexShrink: 0,
  },
  footer: {
    marginTop: '3rem',
    textAlign: 'center',
  },
  footerText: {
    fontSize: '0.75rem',
    color: '#4b5563',
    fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
    letterSpacing: '0.1em',
  },
};

export default Profile;
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { getTarotConfig } from "../lib/api/tarotService";
import { 
  transferUserToTeam, 
  transferTeamToUser, 
  mergeAssetsToTeam,
  extractErrorMessage 
} from "../lib/api/walletService";
import { getTeamsList, getTeamMembers } from "../lib/api/teamService";
import type { TeamListItem, TeamMember } from "../types/team";

// 页面状态接口
interface WalletState {
  userBalance: number;
  teamBalance: number | null;
  teamId: number | null;
  teamName: string | null;
  leaderUid: number | null;
  isLeader: boolean;
  members: TeamMember[];
}

const WalletPage = () => {
  const { user, isAuthenticated } = useAuthStore();
  
  // 钱包状态
  const [walletState, setWalletState] = useState<WalletState>({
    userBalance: 0,
    teamBalance: null,
    teamId: null,
    teamName: null,
    leaderUid: null,
    isLeader: false,
    members: []
  });
  
  // UI 状态
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // 转账表单状态
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedMemberUid, setSelectedMemberUid] = useState<number | null>(null);
  const [isTransferring, setIsTransferring] = useState(false);
  
  // 高级操作状态
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [mergeConfirmText, setMergeConfirmText] = useState("");
  const [isMerging, setIsMerging] = useState(false);

  // 清除消息
  const clearMessages = () => {
    setError(null);
    setSuccessMessage(null);
  };

  // 显示错误消息
  const showError = (message: string) => {
    setError(message);
    setSuccessMessage(null);
    setTimeout(() => setError(null), 5000);
  };

  // 显示成功消息
  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setError(null);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // 加载钱包数据
  const loadWalletData = useCallback(async () => {
    if (!isAuthenticated || !user) return;

    try {
      setLoading(true);
      clearMessages();

      // 1. 获取用户余额（通过塔罗配置接口）
      let userBalance = 0;
      try {
        const tarotConfig = await getTarotConfig();
        userBalance = tarotConfig.userBalance ?? 0;
      } catch (e) {
        console.warn("[WalletPage] 获取用户余额失败:", e);
      }

      // 2. 尝试获取团队信息
      let teamInfo: TeamListItem | null = null;
      let members: TeamMember[] = [];

      try {
        // 从团队列表中查找用户所在的团队
        // 注意：这是临时方案，理想情况是后端提供 /teams/me 接口
        const teamsResponse = await getTeamsList({ pageSize: 100 });
        
        // 假设用户信息中有 team_id 字段（需要后端支持）
        const userWithTeam = user as unknown as { team_id?: number };
        if (userWithTeam.team_id) {
          teamInfo = teamsResponse.teams.find(t => t.teamId === userWithTeam.team_id) || null;
        }

        // 如果找到了团队，获取成员列表
        if (teamInfo) {
          members = await getTeamMembers(teamInfo.teamId);
        }
      } catch (e) {
        console.warn("[WalletPage] 获取团队信息失败:", e);
      }

      // 更新状态
      setWalletState({
        userBalance,
        teamBalance: teamInfo?.totalBkBalance ?? null,
        teamId: teamInfo?.teamId ?? null,
        teamName: teamInfo?.teamName ?? null,
        leaderUid: teamInfo ? (teamInfo as unknown as { leaderUid?: number }).leaderUid ?? null : null,
        isLeader: teamInfo ? (teamInfo as unknown as { leaderUid?: number }).leaderUid === user.uid : false,
        members
      });

    } catch (err) {
      console.error("[WalletPage] 加载钱包数据失败:", err);
      showError("加载数据失败，请刷新页面重试");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // 初始加载
  useEffect(() => {
    loadWalletData();
  }, [loadWalletData]);

  // 用户 -> 团队 转账
  const handleDepositToTeam = async () => {
    if (!user || !walletState.teamId) return;
    
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount <= 0) {
      showError("请输入有效的转账金额");
      return;
    }
    if (amount > walletState.userBalance) {
      showError("余额不足");
      return;
    }

    try {
      setIsTransferring(true);
      clearMessages();

      const result = await transferUserToTeam(amount, user.uid);
      
      // 更新状态
      setWalletState(prev => ({
        ...prev,
        userBalance: result.user_balance,
        teamBalance: result.team_balance
      }));

      setDepositAmount("");
      showSuccess(`成功向团队转入 ${amount} BK`);
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setIsTransferring(false);
    }
  };

  // 团队 -> 用户 转账（队长专用）
  const handleWithdrawToUser = async () => {
    if (!walletState.isLeader || !walletState.teamId || !selectedMemberUid) {
      showError("请选择接收成员");
      return;
    }

    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      showError("请输入有效的转账金额");
      return;
    }
    if (walletState.teamBalance !== null && amount > walletState.teamBalance) {
      showError("团队余额不足");
      return;
    }

    try {
      setIsTransferring(true);
      clearMessages();

      const result = await transferTeamToUser(amount, selectedMemberUid, walletState.teamId);
      
      // 更新状态
      setWalletState(prev => ({
        ...prev,
        teamBalance: result.team_balance
      }));

      // 如果转给自己，也更新用户余额
      if (selectedMemberUid === user?.uid) {
        setWalletState(prev => ({
          ...prev,
          userBalance: result.user_balance
        }));
      }

      setWithdrawAmount("");
      setSelectedMemberUid(null);
      
      const memberName = walletState.members.find(m => m.uid === selectedMemberUid)?.username || selectedMemberUid;
      showSuccess(`成功向 ${memberName} 转出 ${amount} BK`);
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setIsTransferring(false);
    }
  };

  // 合并资产（危险操作）
  const handleMergeAssets = async () => {
    if (!walletState.isLeader) {
      showError("只有队长可以执行此操作");
      return;
    }
    if (mergeConfirmText !== walletState.teamName) {
      showError(`请输入团队名称 "${walletState.teamName}" 以确认操作`);
      return;
    }

    try {
      setIsMerging(true);
      clearMessages();

      const result = await mergeAssetsToTeam();
      
      setWalletState(prev => ({
        ...prev,
        userBalance: 0,  // 自己的余额也会被合并
        teamBalance: result.team_balance
      }));

      setMergeConfirmText("");
      setShowAdvanced(false);
      showSuccess(`成功合并 ${result.merged_count} 位成员的资产，共计 ${result.merged_amount} BK`);
      
      // 重新加载数据
      await loadWalletData();
    } catch (err) {
      showError(extractErrorMessage(err));
    } finally {
      setIsMerging(false);
    }
  };

  // 未登录提示
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#030305] text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl mb-4">请先登录</h2>
          <Link to="/login" className="text-blue-400 hover:underline">前往登录</Link>
        </div>
      </div>
    );
  }

  // 加载中
  if (loading) {
    return (
      <div className="min-h-screen bg-[#030305] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030305] text-white p-6">
      {/* 背景效果 */}
      <div className="fixed inset-0 bg-[radial-gradient(100%_50%_at_50%_0%,rgba(0,240,255,0.08)_0%,rgba(0,0,0,0)_100%)] pointer-events-none z-0"></div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* 页头 */}
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  量子钱包
                </span>
              </h1>
              <p className="text-gray-400">管理您的个人与团队资产</p>
            </div>
            <Link 
              to="/profile" 
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition"
            >
              返回个人中心
            </Link>
          </div>
        </header>

        {/* 消息提示 */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400">
            {successMessage}
          </div>
        )}

        {/* 余额展示 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* 个人钱包 */}
          <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-400">我的 BK 余额</p>
                <p className="text-xs text-gray-500">个人钱包</p>
              </div>
            </div>
            <div className="text-4xl font-bold text-cyan-400 font-mono">
              {walletState.userBalance.toLocaleString()}
              <span className="text-lg text-gray-400 ml-2">BK</span>
            </div>
          </div>

          {/* 团队钱包 */}
          <div className={`border rounded-2xl p-6 ${
            walletState.teamId 
              ? "bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30" 
              : "bg-gray-900/50 border-gray-700/30"
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                walletState.teamId ? "bg-purple-500/20" : "bg-gray-700/50"
              }`}>
                <svg className={`w-6 h-6 ${walletState.teamId ? "text-purple-400" : "text-gray-500"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-400">
                  {walletState.teamName ? walletState.teamName : "团队 BK 余额"}
                </p>
                <p className="text-xs text-gray-500">
                  {walletState.isLeader ? "👑 队长" : walletState.teamId ? "团队成员" : "未加入团队"}
                </p>
              </div>
            </div>
            {walletState.teamId ? (
              <div className="text-4xl font-bold text-purple-400 font-mono">
                {(walletState.teamBalance ?? 0).toLocaleString()}
                <span className="text-lg text-gray-400 ml-2">BK</span>
              </div>
            ) : (
              <div className="text-lg text-gray-500">
                加入团队后可查看团队余额
              </div>
            )}
          </div>
        </div>

        {/* 转账操作区 */}
        {walletState.teamId && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* 向团队转账 */}
            <div className="bg-gray-900/50 border border-gray-700/50 rounded-2xl p-6">
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                <span className="text-cyan-400">→</span>
                向团队转账
              </h3>
              <p className="text-sm text-gray-400 mb-4">将个人 BK 转入团队资金池</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-2">转账金额</label>
                  <input
                    type="number"
                    min="1"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="输入金额"
                    className="w-full bg-black/30 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <button
                  onClick={handleDepositToTeam}
                  disabled={isTransferring || !depositAmount}
                  className="w-full py-3 bg-cyan-500/10 border border-cyan-500/50 text-cyan-400 rounded-lg hover:bg-cyan-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isTransferring ? "转账中..." : "确认转账"}
                </button>
              </div>
            </div>

            {/* 队长发放 */}
            {walletState.isLeader && (
              <div className="bg-gray-900/50 border border-gray-700/50 rounded-2xl p-6">
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <span className="text-purple-400">←</span>
                  发放给成员
                  <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded">队长专属</span>
                </h3>
                <p className="text-sm text-gray-400 mb-4">从团队资金池向成员发放 BK</p>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-2">选择成员</label>
                    <select
                      value={selectedMemberUid ?? ""}
                      onChange={(e) => setSelectedMemberUid(e.target.value ? parseInt(e.target.value) : null)}
                      className="w-full bg-black/30 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                    >
                      <option value="">请选择成员</option>
                      {walletState.members.map((member) => (
                        <option key={member.uid} value={member.uid}>
                          {member.username} {member.uid === user?.uid ? "(我)" : ""} {member.role === 'leader' ? "👑" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-2">发放金额</label>
                    <input
                      type="number"
                      min="1"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder="输入金额"
                      className="w-full bg-black/30 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                    />
                  </div>
                  <button
                    onClick={handleWithdrawToUser}
                    disabled={isTransferring || !withdrawAmount || !selectedMemberUid}
                    className="w-full py-3 bg-purple-500/10 border border-purple-500/50 text-purple-400 rounded-lg hover:bg-purple-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isTransferring ? "发放中..." : "确认发放"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 成员列表 */}
        {walletState.teamId && walletState.members.length > 0 && (
          <div className="bg-gray-900/50 border border-gray-700/50 rounded-2xl p-6 mb-8">
            <h3 className="text-lg font-medium mb-4">团队成员</h3>
            <div className="space-y-3">
              {walletState.members.map((member) => (
                <div 
                  key={member.uid}
                  className="flex items-center justify-between p-3 bg-black/30 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${member.username}`}
                      alt={member.username}
                      className="w-10 h-10 rounded-full bg-gray-800"
                    />
                    <div>
                      <p className="text-white">
                        {member.username}
                        {member.uid === user?.uid && <span className="text-xs text-gray-500 ml-2">(我)</span>}
                      </p>
                      <p className="text-xs text-gray-500">
                        {member.role === 'leader' ? "👑 队长" : "成员"}
                      </p>
                    </div>
                  </div>
                  {walletState.isLeader && member.bkBalance !== undefined && (
                    <div className="text-sm text-gray-400 font-mono">
                      {member.bkBalance} BK
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 高级操作（危险） */}
        {walletState.isLeader && (
          <div className="border border-red-500/30 rounded-2xl overflow-hidden">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full p-4 bg-red-500/5 text-left flex items-center justify-between hover:bg-red-500/10 transition"
            >
              <div className="flex items-center gap-2">
                <span className="text-red-400">⚠️</span>
                <span className="text-red-400">高级操作</span>
              </div>
              <span className="text-gray-400">{showAdvanced ? "▲" : "▼"}</span>
            </button>
            
            {showAdvanced && (
              <div className="p-6 bg-red-500/5">
                <div className="border border-red-500/30 rounded-xl p-6 bg-black/30">
                  <h4 className="text-lg font-medium text-red-400 mb-2">合并所有成员资产</h4>
                  <p className="text-sm text-gray-400 mb-4">
                    此操作将清零所有团队成员的个人 BK 余额，并将全部金额转入团队钱包。
                  </p>
                  <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-4">
                    <p className="text-red-400 text-sm font-medium">⚠️ 警告：此操作不可逆！</p>
                    <p className="text-red-400/70 text-xs mt-1">
                      所有成员的个人余额将被永久清零，请确保所有成员已知悉并同意。
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-2">
                        输入团队名称 "{walletState.teamName}" 以确认
                      </label>
                      <input
                        type="text"
                        value={mergeConfirmText}
                        onChange={(e) => setMergeConfirmText(e.target.value)}
                        placeholder="输入团队名称确认"
                        className="w-full bg-black/30 border border-red-500/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-500/50"
                      />
                    </div>
                    <button
                      onClick={handleMergeAssets}
                      disabled={isMerging || mergeConfirmText !== walletState.teamName}
                      className="w-full py-3 bg-red-500/10 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isMerging ? "合并中..." : "确认合并资产"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 未加入团队提示 */}
        {!walletState.teamId && (
          <div className="bg-gray-900/50 border border-gray-700/50 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-white mb-2">您尚未加入团队</h3>
            <p className="text-gray-400 mb-6">加入或创建团队后，可以进行团队资金管理</p>
            <Link 
              to="/profile"
              className="inline-block px-6 py-3 bg-cyan-500/10 border border-cyan-500/50 text-cyan-400 rounded-lg hover:bg-cyan-500/20 transition"
            >
              前往个人中心
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletPage;

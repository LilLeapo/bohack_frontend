import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "../stores/authStore";
import { getTarotConfig } from "../lib/api/tarotService";
import {
  userToTeamTransfer,
  teamToUserTransfer,
  p2pTransfer,
  getTransferHistory,
  generateClientTxnId,
  extractErrorMessage,
  getTransactionTypeText,
  type Transaction,
} from "../lib/api/transferService";
import {
  getMyTeam,
  type MyTeamInfo,
  type TeamMember,
} from "../lib/api/teamService";
import apiClient from "../lib/api/client";
import type { ApiResponse, User } from "../types/api";

// ========== 样式常量 ==========
const cardStyle = "bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl";
const inputStyle = "w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all";
const buttonPrimaryStyle = "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-medium px-6 py-3 rounded-lg transition-all transform hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100";
const buttonSecondaryStyle = "bg-slate-700/50 hover:bg-slate-600/50 text-white font-medium px-6 py-3 rounded-lg border border-white/10 transition-all";

// ========== 钱包页面组件 ==========
const WalletPage = () => {
  const { user, isAuthenticated } = useAuthStore();
  
  // 状态
  const [userBalance, setUserBalance] = useState<number>(0);
  const [myTeam, setMyTeam] = useState<MyTeamInfo | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // 转账表单状态
  const [transferAmount, setTransferAmount] = useState<string>("");
  const [transferMemo, setTransferMemo] = useState<string>("");
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isTransferring, setIsTransferring] = useState(false);
  const [activeTab, setActiveTab] = useState<"p2p" | "deposit" | "withdraw" | "history">("p2p");
  
  // P2P 转账状态
  const [p2pTargetUid, setP2pTargetUid] = useState<string>("");
  const [p2pTargetUser, setP2pTargetUser] = useState<{ uid: number; username: string } | null>(null);
  const [isSearchingUser, setIsSearchingUser] = useState(false);
  
  // 加载数据
  const loadData = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // 并行加载数据
      const [configRes, teamInfo, historyRes] = await Promise.all([
        getTarotConfig().catch(() => null),
        getMyTeam(user.uid).catch(() => null),
        getTransferHistory({ scope: "user", page: 1, size: 20 }).catch(() => null),
      ]);
      
      if (configRes) {
        setUserBalance(configRes.userBalance || 0);
      }
      
      setMyTeam(teamInfo);
      setTransactions(historyRes?.list || []);
    } catch (err) {
      console.error("[WalletPage] 加载数据失败:", err);
      setError("加载数据失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  useEffect(() => {
    loadData();
  }, [loadData]);
  
  // 用户→团队转账
  const handleDepositToTeam = async () => {
    if (!user || !myTeam || !transferAmount) return;
    
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      setError("请输入有效的转账金额");
      return;
    }
    if (amount > userBalance) {
      setError("余额不足");
      return;
    }
    
    setIsTransferring(true);
    setError(null);
    setSuccess(null);
    
    try {
      const result = await userToTeamTransfer({
        team_id: myTeam.team_id,
        amount,
        client_txn_id: generateClientTxnId("team_deposit", user.uid),
        memo: transferMemo || "向团队转账",
      });
      
      setUserBalance(result.user_balance);
      setMyTeam(prev => prev ? { ...prev, total_bk_balance: result.team_balance } : null);
      setSuccess(`成功向团队转账 ${amount} BK`);
      setTransferAmount("");
      setTransferMemo("");
      
      // 刷新流水
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsTransferring(false);
    }
  };
  
  // 团队→用户转账（队长操作）
  const handleWithdrawToMember = async () => {
    if (!user || !myTeam || !selectedMember || !transferAmount) return;
    
    if (!myTeam.is_leader) {
      setError("只有队长才能从团队转账给成员");
      return;
    }
    
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      setError("请输入有效的转账金额");
      return;
    }
    if (amount > myTeam.total_bk_balance) {
      setError("团队余额不足");
      return;
    }
    
    setIsTransferring(true);
    setError(null);
    setSuccess(null);
    
    try {
      const result = await teamToUserTransfer({
        team_id: myTeam.team_id,
        to_uid: selectedMember.uid,
        amount,
        client_txn_id: generateClientTxnId("team_withdraw", myTeam.team_id),
        memo: transferMemo || "团队发放",
      });
      
      setMyTeam(prev => prev ? { ...prev, total_bk_balance: result.team_balance } : null);
      setSuccess(`成功向 ${selectedMember.username} 发放 ${amount} BK`);
      setTransferAmount("");
      setTransferMemo("");
      setSelectedMember(null);
      
      // 刷新流水
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsTransferring(false);
    }
  };
  
  // 解析二维码内容获取 UID
  const parseQrCode = (qrContent: string): number | null => {
    // 格式: BoHack_{uid}_{timestamp}
    const match = qrContent.match(/^BoHack_(\d+)_\d+$/);
    if (match) {
      return parseInt(match[1], 10);
    }
    // 也支持直接输入 UID
    const directUid = parseInt(qrContent, 10);
    if (!isNaN(directUid) && directUid > 0) {
      return directUid;
    }
    return null;
  };
  
  // 查找用户信息
  const searchUser = async (uid: number) => {
    setIsSearchingUser(true);
    setError(null);
    setP2pTargetUser(null);
    
    try {
      const response = await apiClient.get(`/user/info/${uid}`) as ApiResponse<{ uid: number; username: string; avatarUrl?: string }>;
      if (response.code === 0 && response.data) {
        setP2pTargetUser({
          uid: response.data.uid,
          username: response.data.username,
        });
      } else {
        setError("未找到该用户");
      }
    } catch (err) {
      setError("查找用户失败");
    } finally {
      setIsSearchingUser(false);
    }
  };
  
  // 处理输入 UID 或扫码内容
  const handleP2pTargetInput = async (value: string) => {
    setP2pTargetUid(value);
    setP2pTargetUser(null);
    
    if (!value.trim()) return;
    
    const uid = parseQrCode(value.trim());
    if (uid && uid !== user?.uid) {
      await searchUser(uid);
    } else if (uid === user?.uid) {
      setError("不能给自己转账");
    }
  };
  
  // P2P 转账
  const handleP2pTransfer = async () => {
    if (!user || !p2pTargetUser || !transferAmount) return;
    
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      setError("请输入有效的转账金额");
      return;
    }
    if (amount > userBalance) {
      setError("余额不足");
      return;
    }
    
    setIsTransferring(true);
    setError(null);
    setSuccess(null);
    
    try {
      const result = await p2pTransfer({
        to_uid: p2pTargetUser.uid,
        amount,
        client_txn_id: generateClientTxnId("p2p", user.uid),
        memo: transferMemo || `转账给 ${p2pTargetUser.username}`,
      });
      
      setUserBalance(result.current_balance);
      setSuccess(`成功向 ${p2pTargetUser.username} 转账 ${amount} BK`);
      setTransferAmount("");
      setTransferMemo("");
      setP2pTargetUid("");
      setP2pTargetUser(null);
      
      // 刷新流水
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsTransferring(false);
    }
  };
  
  // 未登录提示
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className={`${cardStyle} p-8 text-center max-w-md`}>
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-4">请先登录</h2>
          <p className="text-slate-400 mb-6">登录后即可查看您的钱包信息</p>
          <Link
            to="/login"
            className={buttonPrimaryStyle}
          >
            前往登录
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
      </div>
      
      {/* 导航 */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5">
        <Link to="/" className="text-2xl font-bold text-white flex items-center gap-2">
          <span className="text-cyan-400">💎</span> BK钱包
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/team" className={buttonSecondaryStyle}>
            团队管理
          </Link>
          <Link to="/live" className={buttonSecondaryStyle}>
            活动看板
          </Link>
        </div>
      </nav>
      
      {/* 主内容 */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 py-8">
        {/* 消息提示 */}
        <AnimatePresence>
          {(error || success) && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`mb-6 p-4 rounded-lg ${error ? "bg-red-500/20 border border-red-500/50 text-red-300" : "bg-green-500/20 border border-green-500/50 text-green-300"}`}
            >
              {error || success}
              <button
                onClick={() => { setError(null); setSuccess(null); }}
                className="float-right text-white/60 hover:text-white"
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* 余额卡片 */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* 用户钱包 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`${cardStyle} p-6`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-slate-400 text-sm font-medium">我的BK余额</span>
                  <span className="text-2xl">💰</span>
                </div>
                <div className="text-4xl font-bold text-white mb-2">
                  {userBalance.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}
                  <span className="text-lg text-cyan-400 ml-2">BK</span>
                </div>
                <p className="text-slate-500 text-sm">个人资产，用于塔罗、红包、P2P转账</p>
              </motion.div>
              
              {/* 团队钱包 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`${cardStyle} p-6`}
              >
                {myTeam ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-slate-400 text-sm font-medium">
                        {myTeam.team_name}
                        {myTeam.is_leader && <span className="ml-2 text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded">队长</span>}
                      </span>
                      <span className="text-2xl">🏢</span>
                    </div>
                    <div className="text-4xl font-bold text-white mb-2">
                      {myTeam.total_bk_balance.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}
                      <span className="text-lg text-blue-400 ml-2">BK</span>
                    </div>
                    <p className="text-slate-500 text-sm">团队资产，用于购买广告、团队投资</p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-slate-400 text-sm font-medium">团队钱包</span>
                      <span className="text-2xl">🏢</span>
                    </div>
                    <div className="text-2xl font-bold text-slate-500 mb-2">未加入团队</div>
                    <Link to="/team" className="text-cyan-400 text-sm hover:underline">
                      → 前往创建或加入团队
                    </Link>
                  </>
                )}
              </motion.div>
            </div>
            
            {/* 转账操作区 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className={`${cardStyle} p-6 mb-8`}
            >
              {/* 标签页 */}
              <div className="flex flex-wrap gap-2 mb-6 border-b border-white/10 pb-4">
                <button
                  onClick={() => setActiveTab("p2p")}
                  className={`px-4 py-2 rounded-lg transition-all ${activeTab === "p2p" ? "bg-cyan-500/20 text-cyan-400" : "text-slate-400 hover:text-white"}`}
                >
                  🔗 转账给他人
                </button>
                {myTeam && (
                  <button
                    onClick={() => setActiveTab("deposit")}
                    className={`px-4 py-2 rounded-lg transition-all ${activeTab === "deposit" ? "bg-cyan-500/20 text-cyan-400" : "text-slate-400 hover:text-white"}`}
                  >
                    💸 充值到团队
                  </button>
                )}
                {myTeam?.is_leader && (
                  <button
                    onClick={() => setActiveTab("withdraw")}
                    className={`px-4 py-2 rounded-lg transition-all ${activeTab === "withdraw" ? "bg-cyan-500/20 text-cyan-400" : "text-slate-400 hover:text-white"}`}
                  >
                    🎁 发放给成员
                  </button>
                )}
                <button
                  onClick={() => setActiveTab("history")}
                  className={`px-4 py-2 rounded-lg transition-all ${activeTab === "history" ? "bg-cyan-500/20 text-cyan-400" : "text-slate-400 hover:text-white"}`}
                >
                  📜 交易记录
                </button>
              </div>
                
                <AnimatePresence mode="wait">
                  {/* P2P 转账 */}
                  {activeTab === "p2p" && (
                    <motion.div
                      key="p2p"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="space-y-4"
                    >
                      <h3 className="text-lg font-semibold text-white mb-4">转账给他人</h3>
                      <p className="text-slate-400 text-sm mb-4">输入对方的 UID 或扫描二维码内容进行转账</p>
                      
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">收款方</label>
                        <div className="relative">
                          <input
                            type="text"
                            value={p2pTargetUid}
                            onChange={(e) => handleP2pTargetInput(e.target.value)}
                            placeholder="输入 UID 或粘贴二维码内容"
                            className={inputStyle}
                          />
                          {isSearchingUser && (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                              <div className="w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                          )}
                        </div>
                        {p2pTargetUser && (
                          <div className="mt-2 p-3 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-lg">
                              {p2pTargetUser.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-white font-medium">{p2pTargetUser.username}</p>
                              <p className="text-xs text-slate-400">UID: {p2pTargetUser.uid}</p>
                            </div>
                            <span className="ml-auto text-green-400 text-sm">✓ 已确认</span>
                          </div>
                        )}
                        <p className="text-xs text-slate-500 mt-1">
                          💡 提示：让对方出示个人中心的二维码，复制二维码内容粘贴到这里
                        </p>
                      </div>
                      
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">转账金额</label>
                        <div className="relative">
                          <input
                            type="number"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                            placeholder="输入金额"
                            className={inputStyle}
                            min="0"
                            step="0.01"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">BK</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">当前可用: {userBalance.toFixed(2)} BK</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">备注（可选）</label>
                        <input
                          type="text"
                          value={transferMemo}
                          onChange={(e) => setTransferMemo(e.target.value)}
                          placeholder="转账说明"
                          className={inputStyle}
                        />
                      </div>
                      
                      <button
                        onClick={handleP2pTransfer}
                        disabled={isTransferring || !transferAmount || !p2pTargetUser}
                        className={`${buttonPrimaryStyle} w-full`}
                      >
                        {isTransferring ? "转账中..." : `确认转账${p2pTargetUser ? ` 给 ${p2pTargetUser.username}` : ""}`}
                      </button>
                    </motion.div>
                  )}
                  
                  {/* 向团队转账 */}
                  {activeTab === "deposit" && myTeam && (
                    <motion.div
                      key="deposit"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="space-y-4"
                    >
                      <h3 className="text-lg font-semibold text-white mb-4">向团队转账</h3>
                      <p className="text-slate-400 text-sm mb-4">将个人 BK 转入团队资金池</p>
                      
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">转账金额</label>
                        <div className="relative">
                          <input
                            type="number"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                            placeholder="输入金额"
                            className={inputStyle}
                            min="0"
                            step="0.01"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">BK</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">当前可用: {userBalance.toFixed(2)} BK</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">备注（可选）</label>
                        <input
                          type="text"
                          value={transferMemo}
                          onChange={(e) => setTransferMemo(e.target.value)}
                          placeholder="给团队充值"
                          className={inputStyle}
                        />
                      </div>
                      
                      <button
                        onClick={handleDepositToTeam}
                        disabled={isTransferring || !transferAmount}
                        className={`${buttonPrimaryStyle} w-full`}
                      >
                        {isTransferring ? "转账中..." : "确认转账"}
                      </button>
                    </motion.div>
                  )}
                  
                  {/* 发放给成员（队长） */}
                  {activeTab === "withdraw" && myTeam?.is_leader && (
                    <motion.div
                      key="withdraw"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="space-y-4"
                    >
                      <h3 className="text-lg font-semibold text-white mb-4">发放给成员</h3>
                      <p className="text-slate-400 text-sm mb-4">从团队资金池发放 BK 给团队成员</p>
                      
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">选择成员</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {myTeam.members.map((member) => (
                            <button
                              key={member.uid}
                              onClick={() => setSelectedMember(member)}
                              className={`p-3 rounded-lg border transition-all ${
                                selectedMember?.uid === member.uid
                                  ? "border-cyan-500 bg-cyan-500/10"
                                  : "border-white/10 hover:border-white/30"
                              }`}
                            >
                              <div className="text-white font-medium truncate">{member.username}</div>
                              <div className="text-xs text-slate-500">{member.bk_balance.toFixed(2)} BK</div>
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">发放金额</label>
                        <div className="relative">
                          <input
                            type="number"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                            placeholder="输入金额"
                            className={inputStyle}
                            min="0"
                            step="0.01"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">BK</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">团队可用: {myTeam.total_bk_balance.toFixed(2)} BK</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">备注（可选）</label>
                        <input
                          type="text"
                          value={transferMemo}
                          onChange={(e) => setTransferMemo(e.target.value)}
                          placeholder="报销/奖励"
                          className={inputStyle}
                        />
                      </div>
                      
                      <button
                        onClick={handleWithdrawToMember}
                        disabled={isTransferring || !transferAmount || !selectedMember}
                        className={`${buttonPrimaryStyle} w-full`}
                      >
                        {isTransferring ? "发放中..." : `确认发放${selectedMember ? ` 给 ${selectedMember.username}` : ""}`}
                      </button>
                    </motion.div>
                  )}
                  
                  {/* 交易记录 */}
                  {activeTab === "history" && (
                    <motion.div
                      key="history"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                    >
                      <h3 className="text-lg font-semibold text-white mb-4">交易记录</h3>
                      
                      {transactions.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                          暂无交易记录
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                          {transactions.map((tx) => (
                            <div
                              key={tx.txn_id}
                              className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg border border-white/5"
                            >
                              <div>
                                <div className="text-white font-medium">
                                  {getTransactionTypeText(tx.type)}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {tx.description || "-"}
                                </div>
                                <div className="text-xs text-slate-600 mt-1">
                                  {new Date(tx.created_at).toLocaleString("zh-CN")}
                                </div>
                              </div>
                              <div className={`text-lg font-bold ${tx.to_uid === user?.uid ? "text-green-400" : "text-red-400"}`}>
                                {tx.to_uid === user?.uid ? "+" : "-"}{tx.amount.toFixed(2)} BK
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
            </motion.div>
            
            {/* 快捷入口 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              <Link
                to="/tarot"
                className={`${cardStyle} p-6 text-center hover:border-purple-500/50 transition-all group`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">🎴</div>
                <div className="text-white font-medium">塔罗抽卡</div>
                <div className="text-xs text-slate-500 mt-1">消耗 10 BK</div>
              </Link>
              
              <Link
                to="/live"
                className={`${cardStyle} p-6 text-center hover:border-cyan-500/50 transition-all group`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">📺</div>
                <div className="text-white font-medium">活动看板</div>
                <div className="text-xs text-slate-500 mt-1">实时排行榜</div>
              </Link>
              
              <Link
                to="/team"
                className={`${cardStyle} p-6 text-center hover:border-blue-500/50 transition-all group`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">👥</div>
                <div className="text-white font-medium">团队管理</div>
                <div className="text-xs text-slate-500 mt-1">创建或加入</div>
              </Link>
              
              <Link
                to="/profile"
                className={`${cardStyle} p-6 text-center hover:border-green-500/50 transition-all group`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">👤</div>
                <div className="text-white font-medium">个人中心</div>
                <div className="text-xs text-slate-500 mt-1">查看资料</div>
              </Link>
            </motion.div>
          </>
        )}
      </main>
    </div>
  );
};

export default WalletPage;


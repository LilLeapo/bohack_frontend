import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "../stores/authStore";
import {
  getAllTeams,
  createTeam,
  joinTeam,
  mergeAssets,
  getMyTeam,
  extractErrorMessage,
  type TeamListItem,
  type MyTeamInfo,
} from "../lib/api/teamService";

// ========== 样式常量 ==========
const cardStyle = "bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl";
const inputStyle = "w-full bg-slate-800/50 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all";
const buttonPrimaryStyle = "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-medium px-6 py-3 rounded-lg transition-all transform hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100";
const buttonSecondaryStyle = "bg-slate-700/50 hover:bg-slate-600/50 text-white font-medium px-6 py-3 rounded-lg border border-white/10 transition-all";
const buttonDangerStyle = "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-medium px-6 py-3 rounded-lg transition-all";

// ========== 团队页面组件 ==========
const TeamPage = () => {
  const { user, isAuthenticated } = useAuthStore();
  
  // 状态
  const [teams, setTeams] = useState<TeamListItem[]>([]);
  const [myTeam, setMyTeam] = useState<MyTeamInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // 创建团队表单
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  
  // 加入团队
  const [isJoining, setIsJoining] = useState<number | null>(null);
  
  // 合并资产确认
  const [showMergeConfirm, setShowMergeConfirm] = useState(false);
  const [mergeConfirmText, setMergeConfirmText] = useState("");
  const [isMerging, setIsMerging] = useState(false);
  
  // 加载数据
  const loadData = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [allTeams, teamInfo] = await Promise.all([
        getAllTeams().catch(() => []),
        getMyTeam(user.uid).catch(() => null),
      ]);
      
      setTeams(allTeams);
      setMyTeam(teamInfo);
    } catch (err) {
      console.error("[TeamPage] 加载数据失败:", err);
      setError("加载数据失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  useEffect(() => {
    loadData();
  }, [loadData]);
  
  // 创建团队
  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) {
      setError("请输入团队名称");
      return;
    }
    
    setIsCreating(true);
    setError(null);
    
    try {
      const result = await createTeam({ team_name: newTeamName.trim() });
      setSuccess(`团队 "${result.team_name}" 创建成功！请点击加入团队完成绑定。`);
      setNewTeamName("");
      setShowCreateModal(false);
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };
  
  // 加入团队
  const handleJoinTeam = async (teamId: number) => {
    setIsJoining(teamId);
    setError(null);
    
    try {
      await joinTeam(teamId);
      setSuccess("成功加入团队！");
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsJoining(null);
    }
  };
  
  // 合并资产
  const handleMergeAssets = async () => {
    if (!myTeam) return;
    
    if (mergeConfirmText !== myTeam.team_name) {
      setError(`请输入团队名称 "${myTeam.team_name}" 以确认操作`);
      return;
    }
    
    setIsMerging(true);
    setError(null);
    
    try {
      const result = await mergeAssets({ team_id: myTeam.team_id });
      setSuccess(`成功合并 ${result.amount} BK 到团队钱包！`);
      setShowMergeConfirm(false);
      setMergeConfirmText("");
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsMerging(false);
    }
  };
  
  // 检查用户是否可以创建/加入团队
  const canManageTeam = user?.role === "contestant" || user?.role === "admin";
  
  // 未登录提示
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className={`${cardStyle} p-8 text-center max-w-md`}>
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-4">请先登录</h2>
          <p className="text-slate-400 mb-6">登录后即可查看和管理团队</p>
          <Link to="/login" className={buttonPrimaryStyle}>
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
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl" />
      </div>
      
      {/* 导航 */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5">
        <Link to="/" className="text-2xl font-bold text-white flex items-center gap-2">
          <span className="text-blue-400">👥</span> 团队管理
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/wallet" className={buttonSecondaryStyle}>
            我的钱包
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
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* 我的团队 */}
            {myTeam ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`${cardStyle} p-6 mb-8`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      {myTeam.team_name}
                      {myTeam.is_leader && (
                        <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">队长</span>
                      )}
                    </h2>
                    <p className="text-slate-400 mt-1">队长: {myTeam.leader_name}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-white">
                      {myTeam.total_bk_balance.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}
                      <span className="text-lg text-blue-400 ml-2">BK</span>
                    </div>
                    <p className="text-slate-500 text-sm">团队余额</p>
                  </div>
                </div>
                
                {/* 团队成员 */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-4">团队成员 ({myTeam.members.length})</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {myTeam.members.map((member) => (
                      <div
                        key={member.uid}
                        className={`p-4 rounded-lg border ${member.uid === myTeam.leader_uid ? "border-yellow-500/50 bg-yellow-500/5" : "border-white/10 bg-slate-800/30"}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">
                            {member.uid === myTeam.leader_uid ? "👑" : "👤"}
                          </span>
                          <span className="text-white font-medium truncate">{member.username}</span>
                        </div>
                        <div className="text-sm text-slate-400">
                          余额: {member.bk_balance.toFixed(2)} BK
                        </div>
                        <div className="text-xs text-slate-500 capitalize">
                          {member.role}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* 操作按钮 */}
                <div className="flex flex-wrap gap-4">
                  <Link to="/wallet" className={buttonPrimaryStyle}>
                    💸 向团队转账
                  </Link>
                  
                  {/* 高级操作：合并资产 */}
                  <button
                    onClick={() => setShowMergeConfirm(true)}
                    className={`${buttonSecondaryStyle} text-yellow-400 border-yellow-500/30 hover:border-yellow-500/50`}
                  >
                    ⚠️ 合并全员资产
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`${cardStyle} p-8 mb-8 text-center`}
              >
                <div className="text-6xl mb-4">🏢</div>
                <h2 className="text-2xl font-bold text-white mb-2">你还没有加入团队</h2>
                <p className="text-slate-400 mb-6">
                  {canManageTeam 
                    ? "创建一个新团队或加入现有团队，与伙伴一起协作！"
                    : "只有参赛者（contestant）才能创建或加入团队"}
                </p>
                {canManageTeam && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className={buttonPrimaryStyle}
                  >
                    ✨ 创建新团队
                  </button>
                )}
              </motion.div>
            )}
            
            {/* 所有团队列表 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">所有团队</h2>
                {canManageTeam && !myTeam && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className={buttonSecondaryStyle}
                  >
                    ➕ 创建团队
                  </button>
                )}
              </div>
              
              {teams.length === 0 ? (
                <div className={`${cardStyle} p-8 text-center`}>
                  <div className="text-4xl mb-4">🏗️</div>
                  <p className="text-slate-400">暂无团队，成为第一个创建团队的人！</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teams.map((team, index) => (
                    <motion.div
                      key={team.team_id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`${cardStyle} p-6 ${myTeam?.team_id === team.team_id ? "ring-2 ring-cyan-500" : ""}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-white truncate">{team.team_name}</h3>
                        {myTeam?.team_id === team.team_id && (
                          <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded">我的团队</span>
                        )}
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">队长</span>
                          <span className="text-white">{team.leader_name}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">成员数</span>
                          <span className="text-white">{team.members?.length || 0} 人</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">估值</span>
                          <span className="text-green-400">{team.current_valuation?.toLocaleString() || 0} BK</span>
                        </div>
                      </div>
                      
                      {/* 成员头像 */}
                      <div className="flex -space-x-2 mb-4">
                        {team.members?.slice(0, 5).map((member, i) => (
                          <div
                            key={member.uid}
                            className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-xs text-white"
                            title={member.username}
                          >
                            {member.username.charAt(0).toUpperCase()}
                          </div>
                        ))}
                        {(team.members?.length || 0) > 5 && (
                          <div className="w-8 h-8 rounded-full bg-slate-600 border-2 border-slate-900 flex items-center justify-center text-xs text-slate-300">
                            +{team.members!.length - 5}
                          </div>
                        )}
                      </div>
                      
                      {/* 加入按钮 */}
                      {canManageTeam && myTeam?.team_id !== team.team_id && (
                        <button
                          onClick={() => handleJoinTeam(team.team_id)}
                          disabled={isJoining === team.team_id}
                          className={`${buttonSecondaryStyle} w-full text-sm`}
                        >
                          {isJoining === team.team_id ? "加入中..." : "加入团队"}
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}
      </main>
      
      {/* 创建团队弹窗 */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`${cardStyle} p-6 w-full max-w-md`}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-4">创建新团队</h3>
              
              <div className="mb-6">
                <label className="block text-sm text-slate-400 mb-2">团队名称</label>
                <input
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="输入团队名称"
                  className={inputStyle}
                  maxLength={100}
                />
                <p className="text-xs text-slate-500 mt-1">团队名称必须唯一</p>
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className={`${buttonSecondaryStyle} flex-1`}
                >
                  取消
                </button>
                <button
                  onClick={handleCreateTeam}
                  disabled={isCreating || !newTeamName.trim()}
                  className={`${buttonPrimaryStyle} flex-1`}
                >
                  {isCreating ? "创建中..." : "创建"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 合并资产确认弹窗 */}
      <AnimatePresence>
        {showMergeConfirm && myTeam && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowMergeConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`${cardStyle} p-6 w-full max-w-md border-red-500/30`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <div className="text-5xl mb-4">⚠️</div>
                <h3 className="text-xl font-bold text-red-400 mb-2">危险操作</h3>
                <p className="text-slate-400 text-sm">
                  此操作将把所有团队成员的<span className="text-red-400 font-bold">个人BK余额清零</span>，并转入团队钱包。
                  <br /><br />
                  <span className="text-yellow-400">⚡ 此操作不可逆！</span>
                </p>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm text-slate-400 mb-2">
                  请输入团队名称 "<span className="text-white">{myTeam.team_name}</span>" 以确认
                </label>
                <input
                  type="text"
                  value={mergeConfirmText}
                  onChange={(e) => setMergeConfirmText(e.target.value)}
                  placeholder={myTeam.team_name}
                  className={inputStyle}
                />
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={() => { setShowMergeConfirm(false); setMergeConfirmText(""); }}
                  className={`${buttonSecondaryStyle} flex-1`}
                >
                  取消
                </button>
                <button
                  onClick={handleMergeAssets}
                  disabled={isMerging || mergeConfirmText !== myTeam.team_name}
                  className={`${buttonDangerStyle} flex-1`}
                >
                  {isMerging ? "合并中..." : "确认合并"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeamPage;


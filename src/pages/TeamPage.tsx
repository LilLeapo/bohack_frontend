import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "../stores/authStore";
import {
  createTeam,
  joinTeam,
  kickMember,
  updateTeamInfo,
  deleteTeam,
  getMyTeam,
  extractErrorMessage,
  type MyTeamInfo,
} from "../lib/api/teamService";
import {
  getTeamProject,
  updateTeamProject,
  type Project,
} from "../lib/api/projectService";
import { adService } from "../lib/api/adService";
import { AdQuoteResponse } from "../types/ad";
import { uploadService } from "../lib/api/uploadService";
import { getTarotConfig } from "../lib/api/tarotService";
import "./TeamPage.css";

// ========== SVG Icons ==========
const PlusIcon = () => (
  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
  </svg>
);

const TeamIcon = () => (
  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);

const CopyIcon = () => (
  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const DotsIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
  </svg>
);

const SmallPlusIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const MegaphoneIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
  </svg>
);

// ========== 团队页面组件 ==========
const TeamPage = () => {
  const { user, isAuthenticated } = useAuthStore();

  // 状态
  const [myTeam, setMyTeam] = useState<MyTeamInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // 创建团队表单
  const [newTeamName, setNewTeamName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // 加入团队
  const [inviteCode, setInviteCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  // 编辑团队信息
  const [isEditing, setIsEditing] = useState(false);
  const [editTeamName, setEditTeamName] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // 项目状态
  const [project, setProject] = useState<Project | null>(null);
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectRepoUrl, setProjectRepoUrl] = useState("");
  const [projectDemoUrl, setProjectDemoUrl] = useState("");
  const [isSavingProject, setIsSavingProject] = useState(false);

  // 广告购买
  const [isBuyingAd, setIsBuyingAd] = useState(false);
  const [adContent, setAdContent] = useState("");
  const [adImageFile, setAdImageFile] = useState<File | null>(null);
  const [adProjectUrl, setAdProjectUrl] = useState(""); // Additional project URL for ad
  const [isSubmittingAd, setIsSubmittingAd] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false); // 图片上传状态
  const [adQuote, setAdQuote] = useState<AdQuoteResponse | null>(null);

  // 加载数据
  const loadData = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const teamInfo = await getMyTeam(user.uid).catch(() => null);
      setMyTeam(teamInfo);

      // 加载团队项目
      if (teamInfo) {
        const teamProject = await getTeamProject(teamInfo.team_id).catch(() => null);
        setProject(teamProject);
        if (teamProject) {
          setProjectTitle(teamProject.title || "");
          setProjectDescription(teamProject.description || "");
          setProjectRepoUrl(teamProject.repoUrl || "");
          setProjectDemoUrl(teamProject.demoUrl || "");
        }
      }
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
      setSuccess(`团队 "${result.team_name}" 创建成功！正在自动加入...`);

      // 自动加入创建的团队
      await joinTeam(result.team_id);
      setSuccess(`团队 "${result.team_name}" 创建并加入成功！`);

      setNewTeamName("");
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  // 加入团队 (通过邀请码)
  const handleJoinTeam = async () => {
    if (!inviteCode.trim()) {
      setError("请输入邀请码");
      return;
    }

    setIsJoining(true);
    setError(null);

    try {
      // 假设邀请码对应团队ID (实际可能需要解析)
      const teamId = parseInt(inviteCode.replace(/[^0-9]/g, ''), 10);
      if (isNaN(teamId)) {
        throw new Error("无效的邀请码格式");
      }
      await joinTeam(teamId);
      setSuccess("成功加入团队！");
      setInviteCode("");
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsJoining(false);
    }
  };

  // 复制邀请码
  const copyInviteCode = () => {
    if (myTeam) {
      const code = `BH-${myTeam.team_id.toString().padStart(4, '0')}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code);
        setSuccess("邀请码已复制！");
      } else {
        setError("复制功能不可用，请手动复制：" + code);
      }
      setTimeout(() => { setSuccess(null); setError(null); }, 3000);
    }
  };



  // 踢出成员
  const handleKickMember = async (memberUid: number, memberName: string) => {
    if (!myTeam) return;

    if (!window.confirm(`确定要将成员"${memberName}"移出团队吗？`)) {
      return;
    }

    try {
      await kickMember(myTeam.team_id, memberUid);
      setSuccess(`已将 "${memberName}" 移出团队`);
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  // 打开编辑弹窗
  const handleEditTeam = () => {
    if (myTeam) {
      setEditTeamName(myTeam.team_name);
      setIsEditing(true);
    }
  };

  // 更新团队信息
  const handleUpdateTeamInfo = async () => {
    if (!myTeam || !editTeamName.trim()) return;

    if (editTeamName.trim() === myTeam.team_name) {
      setIsEditing(false);
      return;
    }

    setIsUpdating(true);
    setError(null);

    try {
      await updateTeamInfo(myTeam.team_id, editTeamName.trim());
      setSuccess("团队信息更新成功！");
      setIsEditing(false);
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsUpdating(false);
    }
  };

  // 保存项目
  const handleSaveProject = async () => {
    if (!myTeam) return;

    if (!projectTitle.trim() || !projectDescription.trim()) {
      setError("请填写项目名称和描述");
      return;
    }

    setIsSavingProject(true);
    setError(null);

    try {
      const projectData = {
        title: projectTitle.trim(),
        description: projectDescription.trim(),
        repoUrl: projectRepoUrl.trim(),
        demoUrl: projectDemoUrl.trim(),
      };

      await updateTeamProject(myTeam.team_id, projectData);
      setSuccess("项目保存成功！");
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsSavingProject(false);
    }
  };

  // 解散团队
  const handleDeleteTeam = async () => {
    if (!myTeam) return;

    // 检查是否只有队长一人
    if (myTeam.members.length > 1) {
      setError("团队中还有其他成员，请先移除所有成员后再解散团队");
      return;
    }

    if (!window.confirm(
      `确定要解散团队"${myTeam.team_name}"吗？\n\n⚠️ 此操作不可撤销！\n解散后您将失去团队成员身份，但可以重新创建或加入其他团队。`
    )) {
      return;
    }

    setError(null);

    try {
      await deleteTeam(myTeam.team_id);
      setSuccess("团队已解散！");
      // 刷新数据以显示未组队状态
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  // 打开广告购买弹窗
  const openAdModal = async () => {
    setIsBuyingAd(true);
    // 预填充
    if (project) {
      setAdContent(project.description || "");
      setAdProjectUrl(project.demoUrl || project.repoUrl || "");
    }

    // 获取报价
    try {
      const quote = await adService.getQuote();
      setAdQuote(quote.data);
    } catch (err) {
      console.error("Failed to get ad quote:", err);
      // Fallback to default if quote fails (though backend specs say 20BK)
      setAdQuote({ unit_price: 1, fixed_duration: 20, total_cost: 20 });
    }
  };

  // 提交广告购买
  const handleBuyAd = async () => {
    if (!adContent.trim()) {
      setError("请输入广告文案");
      return;
    }

    setIsSubmittingAd(true);
    setError(null);

    try {
      let imageUrl: string | undefined = undefined;

      // 如果用户选择了文件，先上传到 R2
      if (adImageFile) {
        setIsUploadingImage(true);
        try {
          const uploadResult = await uploadService.uploadToR2(adImageFile, "project");
          imageUrl = uploadResult.data.url;
        } catch (uploadErr) {
          setIsUploadingImage(false);
          throw new Error("图片上传失败，请重试");
        } finally {
          setIsUploadingImage(false);
        }
      }

      await adService.buyAd({
        content_text: adContent.trim(),
        content_image_url: imageUrl,
        project_url: adProjectUrl.trim() || undefined
      });

      setSuccess("广告购买成功！");
      setIsBuyingAd(false);
      // Clean up form
      setAdContent("");
      setAdImageFile(null);
      setAdProjectUrl("");
    } catch (err: any) {
      // Handle specific error codes
      const errorMsg = extractErrorMessage(err);
      if (typeof err === 'object' && err?.code === 40201) {
        setError("购买失败：团队余额不足 (需 20 BK)");
      } else {
        setError(errorMsg);
      }
      setIsSubmittingAd(false);
      setIsUploadingImage(false);
    }
  };
  // 检查用户是否可以创建/加入团队
  const canManageTeam = user?.role === "contestant" || user?.role === "admin";

  // 未登录提示
  if (!isAuthenticated || !user) {
    return (
      <div className="team-page min-h-screen bg-[#030305] flex items-center justify-center">
        <div className="glass-premium rounded-3xl p-8 border border-white/10 text-center max-w-md">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-medium text-white mb-4">请先登录</h2>
          <p className="text-gray-400 text-sm mb-6">登录后即可查看和管理团队</p>
          <Link to="/login" className="btn-primary w-full">
            前往登录
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="team-page min-h-screen bg-[#030305] text-gray-300 relative overflow-x-hidden">
      {/* 背景效果 */}
      <div className="fixed inset-0 noise-overlay pointer-events-none z-50 opacity-40"></div>
      <div className="fixed inset-0 radial-gradient-overlay pointer-events-none z-0"></div>
      <div className="fixed -top-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none z-0"></div>
      <div className="fixed -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

      {/* 主内容 */}
      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-7xl">

        {/* Header */}
        <header className="mb-8 md:mb-12">
          <div className="flex items-center gap-3 mb-4 opacity-70">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </div>
            <span className="text-[10px] font-mono tracking-[0.2em] uppercase">Team Operations</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-light tracking-tight text-white mb-3">
            团队协作 <span className="font-medium gradient-text">Squad</span>
          </h1>
          <p className="text-sm md:text-base text-gray-400 max-w-2xl">
            寻找志同道合的队友，或者创建属于你的传奇队伍
          </p>
        </header>

        {/* 消息提示 */}
        <AnimatePresence>
          {(error || success) && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`mb-6 p-4 rounded-xl ${error
                ? "bg-red-500/10 border border-red-500/20 text-red-400"
                : "bg-green-500/10 border border-green-500/20 text-green-400"}`}
            >
              <div className="flex justify-between items-center">
                <span>{error || success}</span>
                <button
                  onClick={() => { setError(null); setSuccess(null); }}
                  className="text-white/60 hover:text-white text-lg"
                >
                  ×
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 编辑团队信息弹窗 */}
        <AnimatePresence>
          {isEditing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
              onClick={() => setIsEditing(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="glass-premium rounded-2xl p-6 md:p-8 border border-white/10 w-full max-w-md mx-4"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-xl font-medium text-white mb-6">编辑团队信息</h3>
                <div className="space-y-4">
                  <div>
                    <label className="form-label">团队名称</label>
                    <input
                      type="text"
                      value={editTeamName}
                      onChange={(e) => setEditTeamName(e.target.value)}
                      className="team-input w-full"
                      placeholder="输入团队名称"
                      maxLength={100}
                      autoFocus
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex-1 text-sm text-gray-400 hover:text-white transition px-4 py-3 rounded-xl border border-white/10 hover:border-white/20"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleUpdateTeamInfo}
                      disabled={isUpdating || !editTeamName.trim()}
                      className="flex-1 btn-primary"
                    >
                      {isUpdating ? "保存中..." : "保存"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 广告购买弹窗 */}
        <AnimatePresence>
          {isBuyingAd && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
              onClick={() => setIsBuyingAd(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="glass-premium rounded-2xl p-6 md:p-8 border border-white/10 w-full max-w-lg mx-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-medium text-white flex items-center gap-2">
                    <MegaphoneIcon />
                    购买团队广告
                  </h3>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-yellow-400">20 BK</div>
                    <div className="text-xs text-gray-500">20 分钟展示时长</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="form-label">广告文案 (项目介绍)</label>
                    <textarea
                      rows={3}
                      value={adContent}
                      onChange={(e) => setAdContent(e.target.value)}
                      className="team-input w-full resize-none"
                      placeholder="简短介绍你们的超棒项目..."
                      maxLength={200}
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="form-label">图片上传 (可选)</label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // 检查文件大小 (10MB)
                          if (file.size > 10 * 1024 * 1024) {
                            setError("图片文件不能超过 10MB");
                            e.target.value = '';
                            return;
                          }
                          setAdImageFile(file);
                        } else {
                          setAdImageFile(null);
                        }
                      }}
                      className="team-input w-full file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-500/10 file:text-blue-400 hover:file:bg-blue-500/20 file:cursor-pointer"
                    />
                    {adImageFile && (
                      <p className="text-xs text-green-400 mt-1">已选择: {adImageFile.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">跳转链接 (可选)</label>
                    <input
                      type="text"
                      value={adProjectUrl}
                      onChange={(e) => setAdProjectUrl(e.target.value)}
                      className="team-input w-full"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => setIsBuyingAd(false)}
                      className="flex-1 text-sm text-gray-400 hover:text-white transition px-4 py-3 rounded-xl border border-white/10 hover:border-white/20"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleBuyAd}
                      disabled={isSubmittingAd || !adContent.trim()}
                      className="flex-1 btn-primary bg-gradient-to-r from-yellow-500 to-orange-500 border-none text-black font-semibold"
                    >
                      {isUploadingImage ? "正在上传图片..." : isSubmittingAd ? "支付中..." : "支付 20 BK 购买"}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    购买后广告将立即在首页展示。费用将从团队钱包扣除。
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : myTeam ? (
          /* ========== 已组队视图 ========== */
          <div>
            {/* 团队信息卡片 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-premium rounded-2xl p-6 md:p-8 border border-white/10 mb-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-20">
                <svg className="w-32 h-32 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0L1.75 6.05V18.15L12 24.2L22.25 18.15V6.05L12 0ZM12 2.3L20.25 7.15V17.05L12 21.9L3.75 17.05V7.15L12 2.3Z" />
                </svg>
              </div>
              <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-green-500/10 text-green-400 border border-green-500/20">READY TO CODE</span>
                    <span className="text-[10px] font-mono text-gray-500">EST. 2025</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl text-white font-medium tracking-tight mb-2">{myTeam.team_name}</h2>
                  <div className="flex flex-col md:flex-row md:items-center gap-4 text-sm font-mono text-gray-400">
                    <span className="flex items-center gap-2">
                      <TeamIcon />
                      {myTeam.members.length}/4 Members
                    </span>
                    <span className="hidden md:inline w-1 h-1 rounded-full bg-gray-600"></span>
                    <span
                      className="flex items-center gap-2 cursor-pointer hover:text-white transition"
                      onClick={copyInviteCode}
                    >
                      <span>Code: <span className="text-white">BH-{myTeam.team_id.toString().padStart(4, '0')}</span></span>
                      <CopyIcon />
                    </span>
                    <span className="hidden md:inline w-1 h-1 rounded-full bg-gray-600"></span>
                    <span className="flex items-center gap-2">
                      <span className="text-yellow-400">💰 {myTeam.total_bk_balance?.toFixed(2) || '0.00'} BOC</span>
                    </span>
                  </div>
                </div>
                <div className="flex gap-3 w-full md:w-auto">

                  {/* 购买广告 - Feature/Yellow */}
                  <button
                    onClick={openAdModal}
                    className="btn-secondary text-xs px-4 py-2.5 whitespace-nowrap bg-yellow-500/10 text-yellow-400 border-yellow-500/20 hover:bg-yellow-500/20 hover:border-yellow-500/30 flex items-center justify-center gap-1.5 shadow-lg shadow-yellow-500/10"
                  >
                    <MegaphoneIcon />
                    宣传团队
                  </button>

                  {/* 编辑信息 - Secondary */}
                  {myTeam.is_leader && (
                    <button
                      onClick={handleEditTeam}
                      className="btn-secondary text-xs px-4 py-2.5 whitespace-nowrap flex items-center justify-center gap-2 hover:bg-white/10"
                    >
                      编辑信息
                    </button>
                  )}

                  {/* 解散团队 - Danger */}
                  {myTeam.is_leader && (
                    <button
                      onClick={handleDeleteTeam}
                      disabled={myTeam.members.length > 1}
                      className="text-xs px-4 py-2.5 rounded-xl border transition whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20 hover:border-red-500/30 flex items-center justify-center gap-2"
                      title={myTeam.members.length > 1 ? "请先移除所有成员" : "解散团队"}
                    >
                      解散团队
                    </button>
                  )}
                </div>
              </div>
            </motion.div>

            {/* 双栏布局 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">

              {/* 团队成员 */}
              <div className="lg:col-span-5 space-y-6">
                <div className="glass-premium rounded-2xl p-6 border border-white/10 h-full">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-medium text-white">团队成员</h3>
                  </div>

                  <div className="space-y-4">
                    {myTeam.members.map((member, index) => {
                      const isLeader = member.uid === myTeam.leader_uid;
                      const isCurrentUser = member.uid === user?.uid;
                      return (
                        <div
                          key={member.uid}
                          className={`member-card ${isLeader ? 'member-card-leader' : 'border border-transparent hover:border-white/5 group'}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className={`w-10 h-10 rounded-full ${isLeader ? 'bg-gradient-to-tr from-blue-500 to-purple-600 p-[1px]' : 'bg-gray-800'}`}>
                                <img
                                  src={`https://api.dicebear.com/7.x/notionists/svg?seed=${member.username}`}
                                  className="w-full h-full rounded-full bg-black"
                                  alt="avatar"
                                />
                              </div>
                              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-black rounded-full flex items-center justify-center">
                                <div className={`status-dot ${index === 0 ? 'status-online' : 'status-offline'}`}></div>
                              </div>
                            </div>
                            <div>
                              <div className="text-sm text-white font-medium">
                                {member.username}
                                {isCurrentUser && <span className="text-xs text-gray-500 font-normal ml-1">(You)</span>}
                              </div>
                              <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                                {isLeader ? 'LEADER' : 'MEMBER'} · {member.role?.toUpperCase() || 'CONTESTANT'}
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            {isLeader ? (
                              <DotsIcon />
                            ) : (
                              <button
                                onClick={() => handleKickMember(member.uid, member.username)}
                                className="opacity-0 group-hover:opacity-100 text-red-400 hover:bg-red-500/10 p-1.5 rounded transition"
                                title="移出团队"
                              >
                                移除
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {/* 空位 */}
                    {Array.from({ length: Math.max(0, 4 - myTeam.members.length) }).map((_, i) => (
                      <div key={`empty-${i}`} className="empty-slot">
                        <SmallPlusIcon />
                        <span className="text-xs">等待队友加入...</span>
                      </div>
                    ))}
                  </div>

                  {/* Wallet Button */}
                  <div className="mt-6 pt-6 border-t border-white/10">
                    <Link
                      to="/wallet"
                      className="flex items-center justify-between w-full p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center text-yellow-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                          </svg>
                        </div>
                        <div className="text-left">
                          <div className="text-sm text-white font-medium">我的钱包</div>
                          <div className="text-[10px] text-gray-500">查看余额与转账</div>
                        </div>
                      </div>
                      <svg className="w-4 h-4 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>

              {/* 项目提交区域 */}
              <div className="lg:col-span-7 space-y-6">
                <div className="glass-premium rounded-2xl p-6 border border-white/10">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-medium text-white flex items-center gap-2">
                      <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      项目提交
                    </h3>
                    <span className={`text-[10px] px-2 py-1 rounded border ${project ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
                      {project ? 'SAVED' : 'DRAFT'}
                    </span>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="form-label">Project Name</label>
                      <input
                        type="text"
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        placeholder="输入项目名称"
                        className="team-input w-full"
                      />
                    </div>

                    <div>
                      <label className="form-label">Description</label>
                      <textarea
                        rows={3}
                        value={projectDescription}
                        onChange={(e) => setProjectDescription(e.target.value)}
                        className="team-input w-full resize-none"
                        placeholder="描述你的项目..."
                      ></textarea>
                    </div>

                    <div className="divider"></div>

                    <div className="space-y-4">
                      <div>
                        <label className="form-label">Repository URL (GitHub/GitLab)</label>
                        <div className="flex gap-2">
                          <div className="flex items-center justify-center w-12 bg-white/5 border border-white/10 rounded-xl text-gray-400">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                            </svg>
                          </div>
                          <input
                            type="text"
                            value={projectRepoUrl}
                            onChange={(e) => setProjectRepoUrl(e.target.value)}
                            placeholder="https://github.com/your-team/project"
                            className="team-input flex-1 font-mono text-gray-400"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="form-label">Deployment / Demo URL</label>
                        <div className="flex gap-2">
                          <div className="flex items-center justify-center w-12 bg-white/5 border border-white/10 rounded-xl text-gray-400">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                            </svg>
                          </div>
                          <input
                            type="text"
                            value={projectDemoUrl}
                            onChange={(e) => setProjectDemoUrl(e.target.value)}
                            placeholder="https://your-demo.vercel.app"
                            className="team-input flex-1 font-mono text-blue-400"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-end gap-3">
                      <button
                        onClick={handleSaveProject}
                        disabled={isSavingProject}
                        className="btn-gradient group"
                      >
                        <span>{isSavingProject ? '保存中...' : '保存项目'}</span>
                        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ========== 未组队视图 ========== */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-16">

            {/* 创建新队伍 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-premium rounded-3xl p-8 border border-white/10 relative overflow-hidden group card-hover"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              <div className="relative z-10">
                <div className="icon-container bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-6">
                  <PlusIcon />
                </div>
                <h2 className="text-2xl text-white font-medium mb-2">创建新队伍</h2>
                <p className="text-sm text-gray-400 mb-8 leading-relaxed">
                  成为队长 (Leader)，自定义团队名称，招募队友并管理项目提交。适合已有 idea 或想主导项目的选手。
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="form-label">Team Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Neural Ninjas"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      className="team-input w-full"
                      maxLength={100}
                    />
                  </div>
                  <button
                    onClick={handleCreateTeam}
                    disabled={isCreating || !newTeamName.trim() || !canManageTeam}
                    className="btn-primary w-full"
                  >
                    <span>{isCreating ? '创建中...' : '初始化团队'}</span>
                    <ArrowRightIcon />
                  </button>
                  {!canManageTeam && (
                    <p className="text-xs text-gray-500 text-center">只有参赛者可以创建团队</p>
                  )}
                </div>
              </div>
            </motion.div>

            {/* 加入队伍 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-premium rounded-3xl p-8 border border-white/10 relative overflow-hidden group card-hover card-hover-purple"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              <div className="relative z-10">
                <div className="icon-container bg-purple-500/10 border border-purple-500/20 text-purple-400 mb-6">
                  <TeamIcon />
                </div>
                <h2 className="text-2xl text-white font-medium mb-2">加入队伍</h2>
                <p className="text-sm text-gray-400 mb-8 leading-relaxed">
                  输入队长分享的 6 位邀请码加入现有团队。你需要与其他队友协作完成项目。
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="form-label">Invitation Code</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="000-000"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        className="team-input team-input-purple flex-1 font-mono text-center tracking-widest uppercase"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleJoinTeam}
                    disabled={isJoining || !inviteCode.trim() || !canManageTeam}
                    className="btn-secondary w-full group"
                  >
                    <span>{isJoining ? '验证中...' : '验证并加入'}</span>
                    <svg className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                  {!canManageTeam && (
                    <p className="text-xs text-gray-500 text-center">只有参赛者可以加入团队</p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div >
    </div >
  );
};

export default TeamPage;

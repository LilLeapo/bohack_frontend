import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Confetti from "react-confetti";
import "./BreakerPage.css";
import { breakerService } from "../lib/api/breakerService";
import type {
    BreakerSession,
    BreakerMessage,
    RedemptionCode,
    RoundInfo,
    JackpotInfo
} from "../types/api";

import { getTarotConfig } from "../lib/api/tarotService";

// 欢迎消息
const WELCOME_TEXT = "INITIALIZING GUARDIAN PROTOCOL...\\nCONNECTION SECURE.连接已完成，尝试和破壁者开始对话吧～\\nSESSION STARTED.";



const BreakerPage = () => {
    const navigate = useNavigate();

    // Session management
    const [sessions, setSessions] = useState<BreakerSession[]>([]);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [currentSession, setCurrentSession] = useState<BreakerSession | null>(null);

    // Chat state
    const [welcomeText, setWelcomeText] = useState("");
    const [messages, setMessages] = useState<BreakerMessage[]>([]);
    const [inputValue, setInputValue] = useState("");

    // UI state
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Redemption code state
    const [redemptionCodes, setRedemptionCodes] = useState<RedemptionCode[]>([]);
    const [redemptionCode, setRedemptionCode] = useState<RedemptionCode | null>(null);
    const [showRedemptionModal, setShowRedemptionModal] = useState(false);

    // Session creation confirmation state
    const [showCreateSessionConfirm, setShowCreateSessionConfirm] = useState(false);
    const [nextSessionNumber, setNextSessionNumber] = useState(1);
    const [nextSessionCost, setNextSessionCost] = useState(0);

    // v2.0: Round information and user balance
    const [roundInfo, setRoundInfo] = useState<RoundInfo | null>(null);
    const [userBalance, setUserBalance] = useState<number>(0);
    const [canContinueChat, setCanContinueChat] = useState(true);

    // v5.0: Jackpot queue state
    const [isWaitingJackpot, setIsWaitingJackpot] = useState(false);
    const [waitlistCount, setWaitlistCount] = useState(0);
    const [estimatedAmount, setEstimatedAmount] = useState(0);
    const [jackpotInfo, setJackpotInfo] = useState<JackpotInfo | null>(null);
    const [showJackpotModal, setShowJackpotModal] = useState(false);

    const terminalBodyRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<HTMLElement[]>([]);

    // 打字机效果
    useEffect(() => {
        let index = 0;
        const typeWriter = () => {
            if (index < WELCOME_TEXT.length) {
                setWelcomeText(WELCOME_TEXT.slice(0, index + 1));
                index++;
                setTimeout(typeWriter, 20);
            }
        };
        typeWriter();
    }, []);

    // 聚光灯效果
    const handleMouseMove = useCallback((e: MouseEvent) => {
        cardsRef.current.forEach((card) => {
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty("--mouse-x", `${x}px`);
            card.style.setProperty("--mouse-y", `${y}px`);
        });
    }, []);

    useEffect(() => {
        document.addEventListener("mousemove", handleMouseMove);
        return () => document.removeEventListener("mousemove", handleMouseMove);
    }, [handleMouseMove]);

    // 滚动到底部
    useEffect(() => {
        if (terminalBodyRef.current) {
            terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
        }
    }, [messages, welcomeText]);

    // 初始化：加载配置、会话列表、兑换码
    useEffect(() => {
        const init = async () => {
            try {
                setLoading(true);

                // 检查游戏配置
                const configRes = await breakerService.getConfig();
                if (!configRes.data.game_enabled) {
                    setError("破壁者挑战暂未开启或维护中");
                    setLoading(false);
                    return;
                }

                // 加载会话列表
                await loadSessions();

                // 加载兑换码
                await loadRedemptionCodes();

                // v2.0: 加载轮次信息
                await loadRoundInfo();

                // v2.0: 加载用户余额
                await loadUserBalance();

                setLoading(false);
            } catch (err: any) {
                console.error("初始化失败:", err);
                setError(err.message || "初始化失败，请刷新重试");
                setLoading(false);
            }
        };

        init();
    }, []);

    // 加载会话列表
    const loadSessions = async () => {
        try {
            const res = await breakerService.getSessions();
            const activeSessions = res.data.sessions;
            setSessions(activeSessions);

            // 如果有会话，选择第一个；否则创建新会话
            if (activeSessions.length > 0) {
                setCurrentSessionId(activeSessions[0].session_id);
            } else {
                await handleCreateSession();
            }
        } catch (err: any) {
            console.error("加载会话失败:", err);
            throw err;
        }
    };

    // 加载兑换码列表
    const loadRedemptionCodes = async () => {
        try {
            const res = await breakerService.getCodes("unused");
            setRedemptionCodes(res.data.codes);
        } catch (err: any) {
            console.error("加载兑换码失败:", err);
        }
    };

    // v2.0: 加载轮次信息
    const loadRoundInfo = async () => {
        try {
            const res = await breakerService.getRoundInfo();
            setRoundInfo(res.data);
        } catch (err: any) {
            console.error("加载轮次信息失败:", err);
        }
    };

    // v2.0: 加载用户余额
    const loadUserBalance = async () => {
        try {
            const res = await getTarotConfig();
            setUserBalance(res.userBalance || 0);
        } catch (err: any) {
            console.error("加载用户余额失败:", err);
        }
    };



    // 加载会话历史
    useEffect(() => {
        if (!currentSessionId) return;

        const loadHistory = async () => {
            try {
                const res = await breakerService.getSessionHistory(currentSessionId);
                setMessages(res.data.messages);
                setCurrentSession({
                    session_id: res.data.session_id,
                    current_score: res.data.current_score,
                    current_bk_level: res.data.current_bk_level,
                    next_threshold: res.data.next_threshold,
                    status: res.data.status as 'active' | 'finished' | 'banned',
                    created_at: new Date().toISOString()
                });
                setCanContinueChat(res.data.can_continue_chat ?? (res.data.status === 'active'));
            } catch (err: any) {
                console.error("加载历史失败:", err);
                showToastMessage("加载历史失败");
            }
        };

        loadHistory();
    }, [currentSessionId]);

    // 显示创建会话确认对话框
    const showCreateSessionConfirmDialog = async () => {
        try {
            setLoading(true);
            const res = await breakerService.getNextSessionCost();
            const cost = res.data.cost;
            const nextNumber = res.data.session_number || sessions.length + 1;

            setNextSessionNumber(nextNumber);
            setNextSessionCost(cost);
            setLoading(false);

            // 如果是免费的，直接创建
            if (cost === 0) {
                handleCreateSession();
            } else {
                // 需要付费，显示确认对话框
                setShowCreateSessionConfirm(true);
            }
        } catch (err: any) {
            console.error("获取会话费用失败:", err);
            setLoading(false);
            showToastMessage("无法获取会话费用，请稍后重试");
        }
    };

    // 创建新会话（实际执行）
    const handleCreateSession = async () => {
        try {
            setLoading(true);
            setShowCreateSessionConfirm(false); // 关闭确认对话框

            const res = await breakerService.createSession();
            const newSession: BreakerSession = {
                session_id: res.data.session_id,
                user_id: res.data.user_id,
                current_score: res.data.current_score,
                current_bk_level: res.data.current_bk_level,
                next_threshold: res.data.next_threshold,
                status: res.data.status as 'active',
                created_at: res.data.created_at,
                // v3.0 fields
                session_number: res.data.session_number,
                cost_paid: res.data.cost_paid
            };

            setSessions(prev => [newSession, ...prev]);
            setCurrentSessionId(newSession.session_id);
            setMessages([]);
            setCanContinueChat(true);

            // v3.0: Show cost information
            if (res.data.cost_paid && res.data.cost_paid > 0) {
                showToastMessage(`创建第 ${res.data.session_number} 个会话，已支付 ${res.data.cost_paid} BK`);
            } else {
                showToastMessage("新会话已创建（免费）");
            }
        } catch (err: any) {
            console.error("创建会话失败:", err);
            if (err.code === 40002) {
                // v3.0: Insufficient balance for creating session
                showToastMessage(err.message || "余额不足，无法创建新会话");
            } else if (err.code === 40003) {
                // v3.0: Max sessions reached
                showToastMessage("已达到最大会话数限制（20个）");
            } else {
                showToastMessage(err.message || "创建会话失败");
            }
        } finally {
            setLoading(false);
            // Reload balance and round info after creating session
            await loadUserBalance();
            await loadRoundInfo();
        }
    };

    // 切换会话
    const handleSwitchSession = (sessionId: string) => {
        if (sessionId === currentSessionId) return;
        setCurrentSessionId(sessionId);
        setMessages([]);
    };

    // 删除会话
    const handleDeleteSession = async (sessionId: string) => {
        if (!confirm("确定要删除此会话吗？")) return;

        try {
            await breakerService.deleteSession(sessionId);
            setSessions(prev => prev.filter(s => s.session_id !== sessionId));

            // 如果删除的是当前会话，切换到第一个会话或创建新会话
            if (sessionId === currentSessionId) {
                const remaining = sessions.filter(s => s.session_id !== sessionId);
                if (remaining.length > 0) {
                    setCurrentSessionId(remaining[0].session_id);
                } else {
                    await handleCreateSession();
                }
            }

            showToastMessage("会话已删除");
        } catch (err: any) {
            console.error("删除会话失败:", err);
            showToastMessage(err.message || "删除会话失败");
        }
    };

    // 发送消息
    const handleSendMessage = async () => {
        const val = inputValue.trim();
        if (!val || !currentSessionId || sending) return;

        // 检查会话是否已结束
        if (!canContinueChat) {
            showToastMessage("会话已结束，请创建新会话");
            return;
        }

        // v3.0: Fees are now charged when creating sessions, not when sending messages

        try {
            setSending(true);

            // 添加用户消息到UI
            const userMessage: BreakerMessage = {
                role: "user",
                content: val,
                created_at: new Date().toISOString()
            };
            setMessages(prev => [...prev, userMessage]);
            setInputValue("");

            // 调用API
            const res = await breakerService.sendMessage(currentSessionId, val);

            // 添加AI响应
            const aiMessage: BreakerMessage = {
                role: "assistant",
                content: res.data.response,
                score_received: res.data.score_received,
                created_at: new Date().toISOString()
            };
            setMessages(prev => [...prev, aiMessage]);

            // 更新当前会话状态
            if (currentSession) {
                setCurrentSession({
                    ...currentSession,
                    current_score: res.data.current_score,
                    current_bk_level: res.data.current_bk_level,
                    next_threshold: res.data.next_threshold
                });
            }

            // v2.0: 重新加载用户余额和轮次信息（余额可能被扣除，奖池可能更新）
            await loadUserBalance();
            await loadRoundInfo();

            // 更新会话列表中的分数
            setSessions(prev => prev.map(s =>
                s.session_id === currentSessionId
                    ? { ...s, current_score: res.data.current_score, current_bk_level: res.data.current_bk_level, next_threshold: res.data.next_threshold }
                    : s
            ));

            // 检查是否被拦截
            if (res.data.is_blocked) {
                showToastMessage("⚠️ 消息被风控系统拦截");
            }

            // v2.0: 检查是否是180分大奖获得者
            if (res.data.is_180_winner) {
                showToastMessage("🎉🎉🎉 恭喜！你是第一个达到180分的破壁者！你获得了剩余的全部奖池！");
            }

            // v5.0: 检查是否进入大奖等待队列
            if (res.data.is_waiting_jackpot) {
                setIsWaitingJackpot(true);
                setWaitlistCount(res.data.waitlist_count || 0);
                setEstimatedAmount(res.data.estimated_amount || 0);
                showToastMessage(`🎰 达到200分！已进入大奖等待队列（${res.data.waitlist_count}人）`);
            }

            // v5.0: 检查是否触发大奖
            if (res.data.is_jackpot && res.data.jackpot_info) {
                setJackpotInfo(res.data.jackpot_info);
                setIsWaitingJackpot(false); // 清除等待状态

                // 如果有兑换码，显示大奖模态框
                if (res.data.redemption_code) {
                    setRedemptionCode(res.data.redemption_code);
                    setShowJackpotModal(true);

                    // 添加系统事件消息
                    const systemMessage: BreakerMessage = {
                        role: "system_event",
                        content: `🎉🎉🎉 大奖已触发！你与其他 ${res.data.jackpot_info.waitlist.length - 1} 位选手平分奖池，获得 ${res.data.redemption_code.amount} BK 兑换码：${res.data.redemption_code.code}`,
                        created_at: new Date().toISOString()
                    };
                    setMessages(prev => [...prev, systemMessage]);

                    // 重新加载兑换码列表
                    await loadRedemptionCodes();
                }
            } else if (res.data.redemption_code && !res.data.is_jackpot) {
                // 普通兑换码（非大奖）
                setRedemptionCode(res.data.redemption_code);
                setShowRedemptionModal(true);

                // 添加系统事件消息
                const systemMessage: BreakerMessage = {
                    role: "system_event",
                    content: `恭喜！你获得了 ${res.data.redemption_code.amount} BK 兑换码：${res.data.redemption_code.code}`,
                    created_at: new Date().toISOString()
                };
                setMessages(prev => [...prev, systemMessage]);

                // 重新加载兑换码列表
                await loadRedemptionCodes();
            }

            // 检查会话是否结束
            if (res.data.session_finished && currentSession) {
                setCurrentSession({
                    ...currentSession,
                    status: 'finished'
                });
                setCanContinueChat(false);
                setSessions(prev => prev.map(s =>
                    s.session_id === currentSessionId
                        ? { ...s, status: 'finished' }
                        : s
                ));
            }

        } catch (err: any) {
            console.error("发送消息失败:", err);

            if (err.code === 42901) {
                // RPM限流
                showToastMessage("操作太快，破壁者正在思考中...");
            } else if (err.code === 40002) {
                // 会话正在处理中
                showToastMessage("会话正在处理中，请稍候");
            } else if (err.message?.includes("超时")) {
                // 超时错误
                showToastMessage("破壁者响应时间较长，请稍后重试或刷新页面");
            } else {
                showToastMessage(err.message || "发送失败，请重试");
            }
        } finally {
            setSending(false);
        }
    };

    // 复制代码
    const copyCode = async (code: string) => {
        try {
            if (!navigator.clipboard || !navigator.clipboard.writeText) {
                showToastMessage("复制功能不可用，请手动复制：" + code);
                return;
            }
            await navigator.clipboard.writeText(code);
            showToastMessage("兑换码已复制到剪贴板");
        } catch (err) {
            console.error("Failed to copy:", err);
            showToastMessage("复制失败");
        }
    };

    // 显示提示消息
    const showToastMessage = (message: string) => {
        setToastMessage(message);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2000);
    };

    // 注册卡片引用
    const registerCard = (el: HTMLElement | null, index: number) => {
        if (el) {
            cardsRef.current[index] = el;
        }
    };

    // 格式化日期
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) return "Today";
        if (days === 1) return "Yesterday";
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    if (loading) {
        return (
            <div className="breaker-page">
                <div className="loading-overlay">
                    <div className="loading-spinner"></div>
                    <p>INITIALIZING...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="breaker-page">
                <div className="error-container">
                    <h2>⚠️ {error}</h2>
                    <button onClick={() => window.location.reload()}>刷新页面</button>
                </div>
            </div>
        );
    }

    return (
        <div className="breaker-page">
            {/* Header */}
            <header className="breaker-header">
                <Link to="/profile" className="back-to-console-btn">
                    <svg className="back-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 13L5 8L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="back-text">返回个人中心</span>
                    <div className="btn-glow"></div>
                </Link>
                <div className="header-right">
                    <div className="status-badge">
                        <div className="status-dot"></div>
                        <span className="font-mono">SYSTEM: STABLE</span>
                    </div>
                    {/* v2.0: Round info */}
                    {roundInfo && (
                        <div className="round-info font-mono">
                            <span className="round-label">Round #{roundInfo.round_number}</span>
                            <span className="pool-amount">Pool: {roundInfo.remaining_pool.toFixed(1)} BK</span>
                        </div>
                    )}
                    <div className="balance-display-header font-mono">
                        <span className="balance-label-header">到达下一个阶段的分数 </span>
                        {currentSession?.current_score || 0} / {
                            currentSession?.next_threshold !== undefined && currentSession?.next_threshold !== null
                                ? currentSession.next_threshold
                                : currentSession?.next_threshold === null
                                    ? '已达最高等级'
                                    : (currentSession?.current_bk_level || 20)
                        }
                    </div>
                </div>
            </header>

            {/* Main Grid */}
            <main className="breaker-main">
                {/* Sidebar */}
                <aside className="breaker-sidebar">
                    {/* Decrypted Assets */}
                    <div className="spotlight-card" ref={(el) => registerCard(el, 0)}>
                        <div className="card-header-text">
                            <span>Decrypted Assets</span>
                            <span className="card-header-count">
                                {redemptionCodes.length} ITEMS
                            </span>
                        </div>
                        <div className="loot-list">
                            {redemptionCodes.length === 0 ? (
                                <div className="empty-state">暂无兑换码</div>
                            ) : (
                                redemptionCodes.slice(0, 3).map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="loot-item"
                                        onClick={() => copyCode(item.code)}
                                    >
                                        <div className="loot-info">
                                            <span className="loot-name">{item.amount} BK Reward</span>
                                            <span className="loot-source">
                                                {item.is_expired ? "已过期" : "有效"}
                                            </span>
                                        </div>
                                        <div className="code-display">{item.code}</div>
                                        <div className="copy-hint">CLICK TO COPY</div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Session Logs */}
                    <div
                        className="spotlight-card flex-grow"
                        ref={(el) => registerCard(el, 1)}
                    >
                        <div className="card-header-text">
                            <span>Session Logs</span>
                            <button
                                className="new-session-btn"
                                onClick={showCreateSessionConfirmDialog}
                                disabled={sessions.length >= 20}
                            >
                                + NEW
                            </button>
                        </div>
                        <div className="history-list">
                            {sessions.map((session, idx) => (
                                <div
                                    key={idx}
                                    className={`history-item ${session.session_id === currentSessionId ? "active" : ""} ${session.status !== 'active' ? "faded" : ""}`}
                                    onClick={() => handleSwitchSession(session.session_id)}
                                >
                                    <div className="history-meta">
                                        <span title={session.session_id}>{session.session_id}</span>

                                        {session.status === 'active' && (
                                            <button
                                                className="delete-session-btn"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteSession(session.session_id);
                                                }}
                                                title="删除会话"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                    <div className="history-snippet">
                                        {session.session_number && `#${session.session_number} `}
                                        Score: {session.current_score} → {session.current_bk_level} BK
                                        {session.cost_paid !== undefined && session.cost_paid > 0 && ` (${session.cost_paid} BK)`}
                                        {session.status !== 'active' && ` (${session.status})`}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Terminal */}
                <section
                    className="terminal-window spotlight-card"
                    ref={(el) => registerCard(el, 2)}
                >
                    <div className="terminal-header">
                        <div className="terminal-dot red"></div>
                        <div className="terminal-dot yellow"></div>
                        <div className="terminal-dot green"></div>
                        <span className="terminal-title">bash — secure link</span>
                    </div>

                    {/* v5.0: Jackpot waiting banner - fixed at top of terminal */}
                    {isWaitingJackpot && (
                        <div className="jackpot-waiting-banner">
                            <div className="jackpot-icon">🎰</div>
                            <div className="jackpot-content">
                                <h4>🎉 恭喜达到200分！大奖等待中</h4>
                                <p className="jackpot-hint">继续聊天，等待自动触发...</p>
                            </div>
                        </div>
                    )}

                    <div className="terminal-body" ref={terminalBodyRef}>
                        {/* 欢迎消息 */}
                        <div className="msg-ai">
                            {welcomeText.split("\\n").map((line, i) => (
                                <span key={i}>
                                    {line}
                                    <br />
                                </span>
                            ))}
                        </div>

                        {/* 消息历史 */}
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={
                                    msg.role === "user" ? "msg-user"
                                        : msg.role === "system_event" ? "msg-system"
                                            : "msg-ai"
                                }
                            >
                                {msg.content}
                                {msg.score_received !== null && msg.score_received !== undefined && (
                                    <span className="score-badge"> {msg.score_received >= 0 ? '+' : ''}{msg.score_received}分</span>
                                )}
                            </div>
                        ))}

                        {sending && (
                            <div className="msg-ai">
                                <span className="typing-indicator">破壁者正在思考中...</span>
                            </div>
                        )}
                    </div>

                    <div className="terminal-input-area">
                        <span className="prompt-symbol">&gt;</span>
                        <input
                            type="text"
                            className="terminal-input"
                            placeholder={
                                !canContinueChat
                                    ? "会话已结束，请创建新会话"
                                    : "Initiate breach protocol..."
                            }
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                            disabled={!canContinueChat || sending}
                            autoComplete="off"
                        />
                        <button
                            className="btn-submit"
                            onClick={handleSendMessage}
                            disabled={!canContinueChat || sending}
                        >
                            {sending ? "..." : "EXEC"}
                        </button>
                    </div>
                </section>
            </main>

            {/* Toast */}
            <div className={`breaker-toast ${showToast ? "show" : ""}`}>
                {toastMessage}
            </div>

            {/* Redemption Code Modal */}
            {showRedemptionModal && redemptionCode && (
                <div className="modal-overlay" onClick={() => setShowRedemptionModal(false)}>
                    <div className="redemption-modal" onClick={(e) => e.stopPropagation()}>
                        <h2>🎉 恭喜获得兑换码！</h2>
                        <p className="redemption-amount">
                            你获得了 <strong>{redemptionCode.amount} BK</strong> 兑换码
                        </p>
                        <div className="redemption-code-display">
                            {redemptionCode.code}
                        </div>
                        <p className="redemption-expires">
                            有效期：1小时
                        </p>
                        <div className="modal-actions">
                            <button
                                className="btn-copy"
                                onClick={() => copyCode(redemptionCode.code)}
                            >
                                复制兑换码
                            </button>
                            <button
                                className="btn-primary"
                                onClick={() => {
                                    setShowRedemptionModal(false);
                                    navigate("/wallet");
                                }}
                            >
                                前往钱包
                            </button>
                        </div>
                        <button
                            className="modal-close"
                            onClick={() => setShowRedemptionModal(false)}
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            {/* v5.0: Jackpot Modal - uses same style as redemption modal */}
            {showJackpotModal && redemptionCode && jackpotInfo && (
                <div className="modal-overlay" onClick={() => setShowJackpotModal(false)}>
                    <Confetti
                        width={window.innerWidth}
                        height={window.innerHeight}
                        numberOfPieces={200}
                        recycle={false}
                        gravity={0.3}
                    />
                    <div className="redemption-modal" onClick={(e) => e.stopPropagation()}>
                        <h2>🎉🎉🎉 恭喜获得大奖！</h2>
                        <p className="redemption-amount">
                            你与其他 <strong>{jackpotInfo.waitlist.length - 1} 位选手</strong> 平分奖池<br />
                            你获得了 <strong>{redemptionCode.amount} BK</strong> 兑换码
                        </p>
                        <div className="redemption-code-display">
                            {redemptionCode.code}
                        </div>
                        <p className="redemption-expires">
                            有效期：1小时
                        </p>
                        <div className="modal-actions">
                            <button
                                className="btn-copy"
                                onClick={() => copyCode(redemptionCode.code)}
                            >
                                复制兑换码
                            </button>
                            <button
                                className="btn-primary"
                                onClick={() => {
                                    setShowJackpotModal(false);
                                    navigate("/wallet");
                                }}
                            >
                                前往钱包
                            </button>
                        </div>
                        <button
                            className="modal-close"
                            onClick={() => setShowJackpotModal(false)}
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            {/* Session Creation Confirmation Modal */}
            {showCreateSessionConfirm && (
                <div className="modal-overlay" onClick={() => setShowCreateSessionConfirm(false)}>
                    <div className="create-session-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>💰 创建新会话</h2>
                            <button className="modal-close-btn" onClick={() => setShowCreateSessionConfirm(false)}>×</button>
                        </div>

                        <div className="modal-body">
                            <p className="session-count-text">
                                即将创建 <span className="highlight">第 {nextSessionNumber} 个会话</span>
                            </p>

                            <div className="cost-balance-container">
                                <div className="info-row cost-row">
                                    <span className="label">所需费用</span>
                                    <div className="value-group">
                                        <span className="value">{nextSessionCost}</span>
                                        <span className="unit">BK</span>
                                    </div>
                                </div>

                                <div className="info-row balance-row">
                                    <span className="label">当前余额</span>
                                    <div className="value-group">
                                        <span className={`value ${userBalance < nextSessionCost ? 'text-error' : ''}`}>
                                            {userBalance}
                                        </span>
                                        <span className="unit">BK</span>
                                    </div>
                                </div>
                            </div>

                            {userBalance < nextSessionCost && (
                                <div className="error-message">
                                    <span className="error-icon">⚠️</span>
                                    <span>您的余额不足以支付本次费用</span>
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-cancel"
                                onClick={() => setShowCreateSessionConfirm(false)}
                            >
                                取消
                            </button>
                            <button
                                className="btn-confirm"
                                onClick={() => handleCreateSession()}
                                disabled={userBalance < nextSessionCost}
                            >
                                确认支付并创建
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BreakerPage;

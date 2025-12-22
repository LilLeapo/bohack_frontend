import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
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
import { redeemCode } from "../lib/api/redeemService";
import apiClient from "../lib/api/client";
import type { ApiResponse } from "../types/api";
import "./WalletPage.css";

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
  const [sourceAccount, setSourceAccount] = useState<"personal" | "team">("personal");
  const [transactionFilter, setTransactionFilter] = useState<"all" | "income" | "expense">("all");

  // P2P 转账状态
  const [p2pTargetUid, setP2pTargetUid] = useState<string>("");

  // 兑换码弹窗状态
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [redeemCodeInput, setRedeemCodeInput] = useState("");
  const [isRedeeming, setIsRedeeming] = useState(false);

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
      setSuccess(`成功向团队转账 ${amount} BOC`);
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
      setSuccess(`成功向 ${selectedMember.username} 发放 ${amount} BOC`);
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

  // 处理输入 UID 或扫码内容（仅更新状态，不进行实时查找）
  const handleP2pTargetInput = (value: string) => {
    setP2pTargetUid(value);
  };

  // P2P 转账
  const handleP2pTransfer = async () => {
    if (!user || !transferAmount) return;

    // 解析目标UID
    const targetUid = parseQrCode(p2pTargetUid.trim());
    if (!targetUid) {
      setError("请输入有效的用户ID");
      return;
    }
    if (targetUid === user.uid) {
      setError("不能给自己转账");
      return;
    }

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
        to_uid: targetUid,
        amount,
        client_txn_id: generateClientTxnId("p2p", user.uid),
        memo: transferMemo || `转账给用户 ${targetUid}`,
      });

      setUserBalance(result.current_balance);
      setSuccess(`成功转账 ${amount} BOC`);
      setTransferAmount("");
      setTransferMemo("");
      setP2pTargetUid("");

      // 刷新流水
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsTransferring(false);
    }
  };

  // 处理转账提交
  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sourceAccount === "personal") {
      handleP2pTransfer();
    } else if (myTeam?.is_leader && selectedMember) {
      handleWithdrawToMember();
    }
  };

  // 设置最大金额
  const handleSetMax = () => {
    if (sourceAccount === "personal") {
      setTransferAmount(userBalance.toFixed(2));
    } else if (myTeam) {
      setTransferAmount(myTeam.total_bk_balance.toFixed(2));
    }
  };

  // 过滤交易记录
  const filteredTransactions = transactions.filter(tx => {
    if (transactionFilter === "all") return true;
    if (transactionFilter === "income") return tx.to_uid === user?.uid;
    if (transactionFilter === "expense") return tx.from_uid === user?.uid;
    return true;
  });

  // 格式化用户UID
  const formatUserUID = () => {
    if (!user) return "UID: --";
    return `UID: ${user.uid}`;
  };

  // 处理兑换码提交
  const handleRedeemSubmit = async () => {
    if (!redeemCodeInput.trim()) {
      setError("请输入兑换码");
      return;
    }

    setIsRedeeming(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await redeemCode(redeemCodeInput.trim());
      setSuccess(`兑换成功！获得 ${result.amount} BOC`);
      setUserBalance(prev => prev + result.amount);
      setRedeemCodeInput("");
      setShowRedeemModal(false);
      // 刷新数据
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setIsRedeeming(false);
    }
  };

  // 格式化余额
  const formatBalance = (balance: number) => {
    const [intPart, decPart] = balance.toFixed(2).split('.');
    return { intPart: intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ','), decPart };
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${month} ${day}, ${hours}:${minutes}`;
  };

  // 未登录提示
  if (!isAuthenticated || !user) {
    return (
      <div className="wallet-page">
        <div className="wallet-noise-overlay"></div>
        <div className="wallet-gradient-overlay"></div>
        <div className="wallet-glow wallet-glow-purple"></div>
        <div className="wallet-glow wallet-glow-blue"></div>

        <div className="wallet-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
          <div className="glass-premium wallet-card" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>请先登录</h2>
            <p style={{ color: 'var(--wallet-text-dim)', marginBottom: '1.5rem' }}>登录后即可查看您的钱包信息</p>
            <Link to="/login" className="wallet-btn-primary" style={{ width: '100%', display: 'block' }}>
              前往登录
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const personalBalance = formatBalance(userBalance);
  const teamBalance = myTeam ? formatBalance(myTeam.total_bk_balance) : { intPart: '0', decPart: '00' };

  return (
    <div className="wallet-page">
      {/* 背景效果 */}
      <div className="wallet-noise-overlay"></div>
      <div className="wallet-gradient-overlay"></div>
      <div className="wallet-glow wallet-glow-purple"></div>
      <div className="wallet-glow wallet-glow-blue"></div>

      {/* 主要内容 */}
      <div className="wallet-container">
        {/* 消息提示 */}
        {(error || success) && (
          <div className={`wallet-alert ${error ? 'wallet-alert-error' : 'wallet-alert-success'}`}>
            {error || success}
            <button onClick={() => { setError(null); setSuccess(null); }} className="wallet-alert-close">✕</button>
          </div>
        )}

        {/* 页头 */}
        <header className="wallet-header">
          <div>
            <div className="wallet-header-status">
              <div className="wallet-status-dot">
                <span className="wallet-status-ping"></span>
                <span className="wallet-status-core"></span>
              </div>
              <span className="wallet-status-text">Financial Network</span>
            </div>
            <h1 className="wallet-title">
              资产中心 <span className="wallet-title-accent">Wallet</span>
            </h1>
            <p className="wallet-subtitle">
              管理您的个人与团队数字资产，支持链上实时转账。
            </p>
          </div>

          <div className="wallet-address-badge glass-premium">
            <div className="wallet-address-dot"></div>
            <span className="wallet-address-text">{formatUserUID()}</span>
          </div>
        </header>

        {loading ? (
          <div className="wallet-loading">
            <div className="wallet-spinner"></div>
          </div>
        ) : (
          <>
            {/* 余额卡片 */}
            <div className="wallet-balance-grid">
              {/* 个人余额 */}
              <div className="glass-premium wallet-card wallet-card-personal">
                <div className="wallet-card-glow wallet-card-glow-blue"></div>

                <div className="wallet-card-content">
                  <div className="wallet-card-header">
                    <div className="wallet-card-label">
                      <div className="wallet-card-icon wallet-card-icon-blue">
                        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <span className="wallet-card-label-text">Personal Balance</span>
                    </div>
                    <span className="wallet-badge wallet-badge-green">VERIFIED</span>
                  </div>

                  <div className="wallet-balance">
                    <span className="wallet-balance-int">{personalBalance.intPart}</span>
                    <span className="wallet-balance-dec">.{personalBalance.decPart}</span>
                  </div>
                  <div className="wallet-currency">BoCoin (BOC)</div>

                  <div className="wallet-card-actions">
                    <button
                      className="wallet-btn-primary wallet-btn-full"
                      onClick={() => setShowRedeemModal(true)}
                    >
                      充值
                    </button>
                  </div>
                </div>
              </div>

              {/* 团队余额 */}
              <div className="glass-premium wallet-card wallet-card-team">
                <div className="wallet-card-glow wallet-card-glow-purple"></div>

                <div className="wallet-card-content">
                  <div className="wallet-card-header">
                    <div className="wallet-card-label">
                      <div className="wallet-card-icon wallet-card-icon-purple">
                        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                      <span className="wallet-card-label-text">Team Vault</span>
                    </div>
                    <span className="wallet-badge wallet-badge-purple">
                      {myTeam ? 'MULTISIG' : 'NO TEAM'}
                    </span>
                  </div>

                  {myTeam ? (
                    <>
                      <div className="wallet-balance">
                        <span className="wallet-balance-int">{teamBalance.intPart}</span>
                        <span className="wallet-balance-dec">.{teamBalance.decPart}</span>
                      </div>
                      <div className="wallet-currency">BoCoin (BOC)</div>

                      <div className="wallet-card-actions">
                        <button
                          className="wallet-btn-team"
                          onClick={handleDepositToTeam}
                          disabled={isTransferring}
                        >
                          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          申请报销
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="wallet-balance" style={{ opacity: 0.5 }}>
                        <span className="wallet-balance-int">--</span>
                      </div>
                      <div className="wallet-currency" style={{ opacity: 0.5 }}>未加入团队</div>
                      <div className="wallet-card-actions">
                        <Link to="/team" className="wallet-btn-team" style={{ width: '100%', textAlign: 'center' }}>
                          创建或加入团队
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 主要功能区 */}
            <div className="wallet-main-grid">
              {/* 转账面板 */}
              <div className="wallet-transfer-section">
                <div className="glass-premium wallet-transfer-panel">
                  <div className="wallet-section-header">
                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                    <h3>转账 Transfer</h3>
                  </div>

                  <form onSubmit={handleTransferSubmit} className="wallet-form">
                    <div className="wallet-form-group">
                      <label className="wallet-form-label">From Account</label>
                      <div className="wallet-account-toggle">
                        <label className="wallet-toggle-option">
                          <input
                            type="radio"
                            name="source"
                            checked={sourceAccount === "personal"}
                            onChange={() => setSourceAccount("personal")}
                          />
                          <div className="wallet-toggle-btn">个人账户</div>
                        </label>
                        <label className="wallet-toggle-option">
                          <input
                            type="radio"
                            name="source"
                            checked={sourceAccount === "team"}
                            onChange={() => setSourceAccount("team")}
                            disabled={!myTeam?.is_leader}
                          />
                          <div className="wallet-toggle-btn">团队账户</div>
                        </label>
                      </div>
                    </div>

                    <div className="wallet-form-group">
                      <label className="wallet-form-label">Recipient (User ID)</label>
                      <div className="wallet-input-wrapper">
                        <input
                          type="text"
                          placeholder="请输入用户ID"
                          value={p2pTargetUid}
                          onChange={(e) => handleP2pTargetInput(e.target.value)}
                          className="wallet-input"
                        />
                        <div className="wallet-input-icon">
                          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div className="wallet-form-group">
                      <label className="wallet-form-label">Amount</label>
                      <div className="wallet-input-wrapper wallet-amount-input">
                        <input
                          type="number"
                          placeholder="0.00"
                          value={transferAmount}
                          onChange={(e) => setTransferAmount(e.target.value)}
                          className="wallet-input wallet-input-large"
                          min="0"
                          step="0.01"
                        />
                        <div className="wallet-amount-suffix">
                          <span className="wallet-amount-currency">BOC</span>
                          <button
                            type="button"
                            className="wallet-max-btn"
                            onClick={handleSetMax}
                          >
                            MAX
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="wallet-form-group">
                      <label className="wallet-form-label">Note (Optional)</label>
                      <input
                        type="text"
                        placeholder="Server costs..."
                        value={transferMemo}
                        onChange={(e) => setTransferMemo(e.target.value)}
                        className="wallet-input"
                      />
                    </div>

                    <button
                      type="submit"
                      className="wallet-submit-btn"
                      disabled={isTransferring || !transferAmount || (!p2pTargetUid.trim() && sourceAccount === "personal")}
                    >
                      <div className="wallet-submit-overlay"></div>
                      <span>{isTransferring ? "处理中..." : "Confirm Transfer"}</span>
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                  </form>
                </div>
              </div>

              {/* 交易记录面板 */}
              <div className="wallet-history-section">
                <div className="glass-premium wallet-history-panel">
                  <div className="wallet-history-header">
                    <h3 className="wallet-history-title">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      交易记录 Transaction History
                    </h3>
                    <div className="wallet-filter-buttons">
                      <button
                        className={`wallet-filter-btn ${transactionFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setTransactionFilter('all')}
                      >
                        全部
                      </button>
                      <button
                        className={`wallet-filter-btn ${transactionFilter === 'income' ? 'active' : ''}`}
                        onClick={() => setTransactionFilter('income')}
                      >
                        收入
                      </button>
                      <button
                        className={`wallet-filter-btn ${transactionFilter === 'expense' ? 'active' : ''}`}
                        onClick={() => setTransactionFilter('expense')}
                      >
                        支出
                      </button>
                    </div>
                  </div>

                  <div className="wallet-transactions">
                    {filteredTransactions.length === 0 ? (
                      <div className="wallet-empty-state">
                        <span>暂无交易记录</span>
                      </div>
                    ) : (
                      <div className="wallet-transaction-list">
                        {filteredTransactions.map((tx) => {
                          const isIncome = tx.to_uid === user?.uid;
                          return (
                            <div key={tx.txn_id} className="wallet-transaction-item">
                              <div className="wallet-transaction-left">
                                <div className={`wallet-transaction-icon ${isIncome ? 'income' : 'expense'}`}>
                                  {isIncome ? (
                                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                    </svg>
                                  ) : (
                                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                    </svg>
                                  )}
                                </div>
                                <div className="wallet-transaction-details">
                                  <div className="wallet-transaction-title">
                                    {getTransactionTypeText(tx.type)}
                                  </div>
                                  <div className="wallet-transaction-desc">
                                    {isIncome ? 'FROM' : 'TO'}: {tx.description || '-'}
                                  </div>
                                </div>
                              </div>
                              <div className="wallet-transaction-right">
                                <div className={`wallet-transaction-amount ${isIncome ? 'income' : 'expense'}`}>
                                  {isIncome ? '+' : '-'} {tx.amount.toFixed(2)}
                                </div>
                                <div className="wallet-transaction-date">
                                  {formatDate(tx.created_at)}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        <div className="wallet-no-more">
                          <span>No more records in last 30 days</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 兑换码弹窗 */}
        {showRedeemModal && (
          <div className="wallet-modal-overlay" onClick={() => setShowRedeemModal(false)}>
            <div className="wallet-modal glass-premium" onClick={e => e.stopPropagation()}>
              <div className="wallet-modal-header">
                <h3>充值兑换</h3>
                <button
                  className="wallet-modal-close"
                  onClick={() => setShowRedeemModal(false)}
                >
                  ✕
                </button>
              </div>
              <div className="wallet-modal-body">
                <p className="wallet-modal-desc">请输入您的兑换码进行充值</p>
                <div className="wallet-form-group">
                  <label className="wallet-form-label">Redeem Code</label>
                  <input
                    type="text"
                    placeholder="请输入兑换码"
                    value={redeemCodeInput}
                    onChange={(e) => setRedeemCodeInput(e.target.value)}
                    className="wallet-input"
                    autoFocus
                  />
                </div>
              </div>
              <div className="wallet-modal-footer">
                <button
                  className="wallet-btn-secondary"
                  onClick={() => setShowRedeemModal(false)}
                  disabled={isRedeeming}
                >
                  取消
                </button>
                <button
                  className="wallet-btn-primary"
                  onClick={handleRedeemSubmit}
                  disabled={isRedeeming || !redeemCodeInput.trim()}
                >
                  {isRedeeming ? "兑换中..." : "确认兑换"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletPage;

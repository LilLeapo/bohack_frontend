import { useState, useEffect, useCallback } from "react";
import { redPacketService } from "../../lib/api/redPacketService";
import type { CheckRedPacketResponse } from "../../types/redPacket";

export const RedPacketWidget = () => {
  const [redPacket, setRedPacket] = useState<CheckRedPacketResponse | null>(null);
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimResult, setClaimResult] = useState<{ amount: number; message: string } | null>(null);

  const fetchRedPacket = useCallback(async () => {
    try {
      const res = await redPacketService.checkRedPacket();
      // 添加调试日志
      console.log("[RedPacketWidget] 轮询检查结果:", res.data);
      if (res.code === 0) {
        setRedPacket(res.data);
      }
    } catch (error) {
      console.error("[RedPacketWidget] 检查红包失败:", error);
    }
  }, []);

  const handleClaimRedPacket = async () => {
    if (!redPacket?.has_active || redPacket.user_claimed || isClaiming) return;

    setIsClaiming(true);
    try {
      const res = await redPacketService.claimRedPacket();
      if (res.code === 0) {
        if (res.data.success) {
          setClaimResult({
            amount: res.data.amount,
            message: res.data.message
          });
          // 领取成功后立即刷新状态
          fetchRedPacket();
          // 3秒后清除结果显示，并再次刷新状态
          setTimeout(() => {
            setClaimResult(null);
            fetchRedPacket();
          }, 3000);
        } else {
          // 领取失败（如抢完了）
          alert(res.data.message);
          fetchRedPacket();
        }
      } else {
        alert(res.message || "领取失败，请稍后重试");
      }
    } catch (error) {
      console.error("[RedPacketWidget] 领取红包错误:", error);
      alert("网络错误，请稍后重试");
    } finally {
      setIsClaiming(false);
    }
  };

  useEffect(() => {
    console.log("[RedPacketWidget] 组件已挂载，开始轮询...");
    fetchRedPacket();
    const interval = setInterval(fetchRedPacket, 10000); // 恢复为10秒轮询
    return () => {
      console.log("[RedPacketWidget] 组件卸载，停止轮询");
      clearInterval(interval);
    };
  }, [fetchRedPacket]);

  if (!redPacket?.has_active) return null;
  // 如果已领取且没有展示结果，则隐藏组件
  if (redPacket.user_claimed && !claimResult) return null;

  return (
    <div className="mt-8 animate-bounce">
      {claimResult ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-yellow-500/50 bg-yellow-500/10 px-8 py-4 backdrop-blur-md">
          <span className="text-2xl font-bold text-yellow-400">🎉 {claimResult.message}</span>
          <span className="text-sm text-yellow-500/80">已存入您的账户</span>
        </div>
      ) : (
        <button
          onClick={handleClaimRedPacket}
          disabled={isClaiming}
          className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-red-500 bg-red-600/20 px-8 py-4 transition-all hover:bg-red-600/30 disabled:opacity-50"
        >
          <div className="absolute inset-0 bg-red-500/10 group-hover:animate-pulse" />
          <span className="text-3xl">🧧</span>
          <div className="flex flex-col items-start">
            <span className="text-lg font-bold text-red-400">限时红包派送中!</span>
            <span className="text-xs text-red-300">
              剩余: {redPacket.remaining_packets}/{redPacket.total_packets} 个
            </span>
          </div>
          {isClaiming && (
            <div className="ml-2 h-4 w-4 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
          )}
        </button>
      )}
    </div>
  );
};

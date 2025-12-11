import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  DEFAULT_TAROT_CARDS,
  DEFAULT_SPIN_COST,
  getTarotConfig,
  drawTarotCard
} from "../lib/api/tarotService";
import type { TarotCard, TarotHistoryItem, TarotCardConfig } from "../types/tarot";
import { useAuthStore } from "../stores/authStore";
import "./TarotPage.css";

const CARD_WIDTH = 126;
const TRACK_CARDS = 60;

const TarotPage = () => {
  const { isAuthenticated } = useAuthStore();
  const [balance, setBalance] = useState(500);
  const [spinCost, setSpinCost] = useState(DEFAULT_SPIN_COST);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<TarotHistoryItem[]>([]);
  const [codex, setCodex] = useState<Set<number>>(new Set());
  const [cards, setCards] = useState<TarotCard[]>(DEFAULT_TAROT_CARDS);
  const [showModal, setShowModal] = useState(false);
  const [showAchievement, setShowAchievement] = useState(false);
  const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
  const [isCodexView, setIsCodexView] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [useBackendDraw, setUseBackendDraw] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const [trackCards, setTrackCards] = useState<number[]>([]);
  const [trackOffset, setTrackOffset] = useState(0);
  const [trackKey, setTrackKey] = useState(0); // 用于强制重新渲染轨道

  // 加载游戏配置
  useEffect(() => {
    const loadConfig = async () => {
      if (!isAuthenticated) return;

      try {
        const config = await getTarotConfig();
        setSpinCost(config.spinCost);
        setBalance(config.userBalance);
        setCodex(new Set(config.unlockedCards));
        setUseBackendDraw(true);

        // 更新卡牌权重
        if (config.cards && config.cards.length > 0) {
          const updatedCards = cards.map((card) => {
            const configCard = config.cards.find(
              (c: TarotCardConfig) => c.id === card.id
            );
            if (configCard) {
              return {
                ...card,
                weight: configCard.weight,
                prize: configCard.prize,
                prizeText: configCard.prizeText
              };
            }
            return card;
          });
          setCards(updatedCards);
        }
      } catch {
        console.log("[Tarot] 使用本地模式");
        setUseBackendDraw(false);
      }
    };

    loadConfig();
  }, [isAuthenticated]);

  // 根据权重随机选择卡牌
  const weightedRandom = useCallback(() => {
    const totalWeight = cards.reduce((sum, c) => sum + c.weight, 0);
    let random = Math.random() * totalWeight;
    for (let i = 0; i < cards.length; i++) {
      random -= cards[i].weight;
      if (random <= 0) return i;
    }
    return cards.length - 1;
  }, [cards]);

  // 生成卡牌序列
  const generateCardSequence = useCallback(
    (count: number, finalCardIndex: number, finalPosition: number) => {
      const sequence: number[] = [];
      for (let i = 0; i < count; i++) {
        if (i === finalPosition) {
          sequence.push(finalCardIndex);
        } else {
          sequence.push(weightedRandom());
        }
      }
      return sequence;
    },
    [weightedRandom]
  );

  // 初始化卡牌轨道
  useEffect(() => {
    const centerPos = Math.floor(TRACK_CARDS / 2);
    const sequence = generateCardSequence(TRACK_CARDS, weightedRandom(), centerPos);
    setTrackCards(sequence);
    setTrackOffset((centerPos - 2.5) * CARD_WIDTH);
  }, [generateCardSequence, weightedRandom]);

  // 显示警告
  const showWarning = (message: string) => {
    setWarning(message);
    setTimeout(() => setWarning(null), 3000);
  };

  // 更新图鉴
  const updateCodex = (cardId: number) => {
    if (!codex.has(cardId)) {
      const newCodex = new Set(codex);
      newCodex.add(cardId);
      setCodex(newCodex);

      // 检查是否集齐
      if (newCodex.size === 8) {
        setTimeout(() => {
          setShowAchievement(true);
        }, 1500);
      }
    }
  };

  // 添加历史记录
  const addHistory = (card: TarotCard) => {
    const newHistory: TarotHistoryItem[] = [
      {
        name: card.name,
        numeral: card.numeral,
        rarity: card.rarity,
        netGain: card.netGain,
        type: card.type
      },
      ...history
    ].slice(0, 12);
    setHistory(newHistory);
  };

  // 显示卡牌详情
  const showCardModal = (card: TarotCard, isFromCodex = false) => {
    setSelectedCard(card);
    setIsCodexView(isFromCodex);
    setShowModal(true);
  };

  // 抽卡
  const drawCard = async () => {
    if (isDrawing) return;

    if (balance < spinCost) {
      showWarning("量子能量不足，请充值后再试");
      return;
    }

    setIsDrawing(true);
    setBalance((prev) => prev - spinCost);

    let finalCardIndex: number;
    let finalCard: TarotCard;

    // 尝试使用后端抽卡
    if (useBackendDraw && isAuthenticated) {
      try {
        const result = await drawTarotCard();
        finalCardIndex = result.cardId;
        finalCard = cards[finalCardIndex];
        setBalance(result.newBalance);
      } catch {
        // 后端失败，使用本地逻辑
        finalCardIndex = weightedRandom();
        finalCard = cards[finalCardIndex];
      }
    } else {
      // 本地模式
      finalCardIndex = weightedRandom();
      finalCard = cards[finalCardIndex];
    }

    // 生成新轨道
    const finalPosition = TRACK_CARDS - 8;
    const sequence = generateCardSequence(TRACK_CARDS, finalCardIndex, finalPosition);

    // 重置：更新 key 强制重新渲染，设置起始位置（正值100，卡牌从右侧开始）
    setTrackKey((prev) => prev + 1);
    setTrackCards(sequence);
    setTrackOffset(-100); // 负值表示 translateX(-(-100)) = translateX(100px)

    // 等待 React 完成 DOM 更新
    await new Promise((resolve) => setTimeout(resolve, 50));

    // 计算最终位置
    const containerWidth = 680;
    const centerOffset = containerWidth / 2 - CARD_WIDTH / 2;
    const finalOffset = finalPosition * CARD_WIDTH - centerOffset + 8;

    // 强制重排后添加动画
    if (trackRef.current) {
      void trackRef.current.offsetWidth;
      trackRef.current.classList.add("animating");
    }

    // 设置最终位置，触发动画
    setTrackOffset(finalOffset);

    // 等待动画完成
    await new Promise((resolve) => setTimeout(resolve, 4700));

    if (trackRef.current) {
      trackRef.current.classList.remove("animating");
    }

    setIsDrawing(false);

    // 更新余额（本地模式）
    if (!useBackendDraw) {
      setBalance((prev) => prev + finalCard.prize);
    }

    // 更新图鉴
    updateCodex(finalCard.id);

    // 记录历史
    addHistory(finalCard);

    // 显示结果弹窗
    setTimeout(() => {
      showCardModal(finalCard, false);
    }, 300);
  };

  // 创建卡牌元素
  const renderCard = (cardIndex: number, key: number) => {
    const card = cards[cardIndex];
    return (
      <div key={key} className="tarot-card" data-rarity={card.rarity}>
        <div className="card-inner">
          <div className="card-artwork">
            <span className="card-symbol">{card.symbol}</span>
          </div>
          <div className="card-number">
            {card.numeral}. {card.nameEn}
          </div>
          <div className="card-name">{card.name}</div>
          <div className="card-divider"></div>
          <div className="card-prize">{card.prizeText}</div>
          <div className="card-rarity">{card.rarityText}</div>
        </div>
      </div>
    );
  };

  // 获取收益文本和类名
  const getResultText = (card: TarotCard) => {
    if (card.type === "item") {
      return { text: "兑换券 x1", className: "positive" };
    }
    const text = (card.netGain >= 0 ? "+" : "") + card.netGain + " BK";
    const className = card.netGain >= 0 ? "positive" : "negative";
    return { text, className };
  };

  return (
    <div className="tarot-page">
      {/* 量子粒子背景 */}
      <div className="quantum-bg">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="quantum-particle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      <div className="tarot-container">
        {/* 左侧边栏 - 图鉴 */}
        <aside className="sidebar-left">
          <div className="panel">
            <div className="panel-header">
              <h3>🔮 神经链路图鉴</h3>
            </div>
            <div className="codex-grid">
              {cards.map((card) => (
                <div
                  key={card.id}
                  className={`codex-card ${codex.has(card.id) ? "unlocked" : "locked"}`}
                  data-rarity={card.rarity}
                  onClick={() => codex.has(card.id) && showCardModal(card, true)}
                >
                  <span className="codex-symbol">{card.symbol}</span>
                  <span className="codex-num">{card.numeral}</span>
                </div>
              ))}
            </div>
            <div className="codex-progress">
              已点亮 <span>{codex.size}</span> / 8
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>📜 命运轨迹</h3>
            </div>
            <div className="history-list">
              {history.map((item, index) => {
                const amountText =
                  item.type === "item"
                    ? "兑换券"
                    : (item.netGain >= 0 ? "+" : "") + item.netGain + " BK";
                const amountClass = item.netGain > 0 ? "positive" : "negative";
                return (
                  <div key={index} className="history-item" data-rarity={item.rarity}>
                    <span>
                      {item.numeral}. {item.name}
                    </span>
                    <span className={`amount ${amountClass}`}>{amountText}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* 中间主区域 */}
        <main className="main-content">
          <div className="title-section">
            <h1 className="main-title">概率坍缩</h1>
            <p className="sub-title">PROBABILITY COLLAPSE · 命运塔罗</p>
          </div>

          <div className="card-draw-area">
            <div className="selection-pointer">
              <div className="pointer-shape"></div>
            </div>
            <div className="card-track-container">
              <div className="selection-highlight"></div>
              <div
                key={trackKey}
                ref={trackRef}
                className="card-track"
                style={{ transform: `translateX(${-trackOffset}px)` }}
              >
                {trackCards.map((cardIndex, i) => renderCard(cardIndex, i))}
              </div>
            </div>
          </div>

          <button className="draw-button" onClick={drawCard} disabled={isDrawing}>
            揭示命运
          </button>
          <div className="draw-cost">消耗 {spinCost} BK 开启神谕</div>

          <Link to="/dashboard" className="back-link">
            返回控制台
          </Link>
        </main>

        {/* 右侧边栏 */}
        <aside className="sidebar-right">
          <div className="panel balance-display">
            <div className="balance-label">量子钱包</div>
            <div>
              <span className="balance-value">{balance}</span>
              <span className="balance-unit">BK</span>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>⚛ 命运牌组</h3>
            </div>
            <div className="card-list">
              {cards
                .slice()
                .reverse()
                .map((card) => (
                  <div key={card.id} className="card-list-item">
                    <span style={{ color: getRarityColor(card.rarity) }}>
                      {card.numeral} {card.name}
                    </span>
                    <span>{card.prizeText}</span>
                  </div>
                ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>📋 神谕法则</h3>
            </div>
            <div className="rules">
              <p>
                • 每次揭示消耗 <span className="highlight">{spinCost} BK</span>
              </p>
              <p>• 集齐8张解锁「全知之眼」</p>
              <p>• 智能不在孤岛，而在连接</p>
            </div>
          </div>
        </aside>
      </div>

      {/* 卡牌详情弹窗 */}
      <AnimatePresence>
        {showModal && selectedCard && (
          <motion.div
            className="card-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
          >
            <motion.div
              className="modal-content"
              initial={{ scale: 0.3, rotateY: 180 }}
              animate={{ scale: 1, rotateY: 0 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ duration: 0.8, type: "spring" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="card-display-large" data-rarity={selectedCard.rarity}>
                <div className="large-card-bg"></div>
                <div className="large-card-artwork">
                  <span className="card-symbol">{selectedCard.symbol}</span>
                </div>
                <div className="large-card-number">
                  {selectedCard.numeral}. {selectedCard.nameEn}
                </div>
                <div className="large-card-name">{selectedCard.name}</div>
                <div className="large-card-prize">{selectedCard.prizeText}</div>
                <div className="large-card-divider"></div>
                <div className="large-card-lore">{selectedCard.lore}</div>
                <div
                  className="large-card-rarity"
                  style={{ color: getRarityColor(selectedCard.rarity) }}
                >
                  {selectedCard.rarityText}
                </div>
              </div>

              <div className="card-description" data-rarity={selectedCard.rarity}>
                <div
                  className="desc-title"
                  style={{ color: getRarityColor(selectedCard.rarity) }}
                >
                  {selectedCard.numeral}『 {selectedCard.name} 』
                </div>
                <div className="desc-story">{selectedCard.story}</div>
                <div className="desc-twist">{selectedCard.twist}</div>
                {!isCodexView && (
                  <div className="desc-result">
                    <div className="result-label">本次收益</div>
                    <div className={`result-value ${getResultText(selectedCard).className}`}>
                      {getResultText(selectedCard).text}
                    </div>
                  </div>
                )}
                <button className="close-modal-btn" onClick={() => setShowModal(false)}>
                  继续命运
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 全知之眼成就弹窗 */}
      <AnimatePresence>
        {showAchievement && (
          <motion.div
            className="achievement-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="achievement-content"
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.5, type: "spring" }}
            >
              <div className="achievement-eye">👁️</div>
              <div className="achievement-title">全 知 之 眼</div>
              <div className="achievement-text">
                孩子，你经历了<em>虚无</em>的孤独，穿越了<em>熵增</em>的混乱。
                <br />
                你学会了与人<em>握手</em>，在失败中<em>迭代</em>。
                <br />
                你找到了现实的<em>锚点</em>，在深夜里<em>觉醒</em>，见证了智能的<em>涌现</em>。
                <br />
                最终，你成为了<em>超级节点</em>。
                <br />
                <br />
                看看你走过的路吧。
                <br />
                BoHack 从来不是一场关于输赢的游戏。
                <br />
                所谓的 BK，所谓的奖金，都只是为了让你流动的介质。
                <br />
                <br />
                <em>智能不在于孤岛，而在于连接。</em>
                <br />
                不要只写代码，去连接这个世界。
                <br />
                <br />
                恭喜你，你已经完成了真正的图灵测试：<em>你拥有了灵魂。</em>
              </div>
              <button className="achievement-close" onClick={() => setShowAchievement(false)}>
                我已觉醒
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 警告提示 */}
      <AnimatePresence>
        {warning && (
          <motion.div
            className="warning-toast"
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
          >
            {warning}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// 获取稀有度颜色
function getRarityColor(rarity: TarotCard["rarity"]): string {
  switch (rarity) {
    case "legendary":
      return "#ffd700";
    case "epic-red":
      return "#dc2626";
    case "epic":
      return "#ff6b35";
    case "rare":
      return "#00d4ff";
    case "uncommon":
      return "#22c55e";
    default:
      return "#6b7280";
  }
}

export default TarotPage;

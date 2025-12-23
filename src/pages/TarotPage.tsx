import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  DEFAULT_TAROT_CARDS,
  DEFAULT_SPIN_COST,
  getTarotConfig,
  getTarotHistory,
  drawTarotCard
} from "../lib/api/tarotService";
import type { TarotCard, TarotHistoryItem, TarotCardConfig } from "../types/tarot";
import { useAuthStore } from "../stores/authStore";
import "./TarotPage.css";

const CARD_WIDTH = 126;
const TRACK_CARDS = 60;

// ========== 开发调试模式 ==========
// 设置为 false 关闭调试模式
const DEV_MODE = false;

// 入场引言文本
const INTRO_TEXT = `从水下第一个生命的萌芽，到硅基世界的智慧涌现。

你，是一个游离的神经元。
在这 42 小时的旅程中，你将寻找信号，建立连接。

每一张牌，都是开发者必然经历的瞬间：
虚无、熵增、握手、迭代、锚点、觉醒、涌现、超级节点。

集齐它们，完成你的进化。`;

// 终局回信内容
const ENDGAME_LETTER = `<strong>亲爱的开发者：</strong><br><br>
当最后一枚塔罗牌的纹路在你的屏幕上亮起，这意味着某种隐秘的连接已经达成。恭喜你集齐了8张塔罗，更恭喜你，在这个名为 BoHack 的"群体实验"中，你不仅完成了一次收集，更完成了一次跨越比特之海的深潜。<br><br>
每张塔罗都代表了我们或多或少会经历的不同阶段，藏着自信、实力、勇气与运气的密码。报名黑客松，证明你有超出常人的自信；在海选中脱颖而出，证明你有与众不同的实力；能集齐8张塔罗，更证明了你具有冒险探索的勇气，以及前行路上时刻相伴的运气。你是幸运的，而这份幸运，也将始终与你同行。<br><br>
我们知道，这 8 张牌背后，远不止是几次点击。<br><br>
在筹划这场黑客松时，我们常在深夜思考：是什么让一个孤立的黑客节点，变成了改变世界的智能？<br><br>
是个人的实力？是偶然的机遇？还是独自的坚守？不，恰恰不是。答案在于一群人的通力合作，在于一群人向着同一个目标奋力拼搏，在于一群人碰撞思想火花的头脑风暴——在于我们始终坚信的 <em>"连接"</em> 。<br><br>
<div class="highlight">
这就是我们举办黑客松的意义。它从来不仅仅是一场比赛，更是我们大家沟通的渠道、交流的契机。我们在此寻找志同道合的伙伴，更因为我们都怀揣着改变世界的共同想法。
</div>
你所经历的这 42 小时，其实是你生命中无数个瞬间的浓缩。<br><br>
请记住，BoHack 不止是一个 42 小时的赛场。<br><br>
黑客松会结束，但 <em>"Connect to Create"</em> 的频率永不关机。在你未来的生活中：当你面对一个看似无法逾越的技术鸿沟时；当你因为意见不合而与产品经理激烈争论时；当你独自在深夜思考一段算法的优雅边界时；请想起这 8 张塔罗牌，想起这次黑客松的经历。<br><br>
你并不是一个孤独的节点。你是这个宏大神经系统中的一部分。你的每一次坚持，都在为这个世界的智慧库贡献能量；你的每一次连接，都在催化下一次未知的进化。<br><br>
这封回信，是我们组委会对你的最高致意。感谢你选择在 BoHack 的场域里留下你的信号。感谢你用汗水和灵感，证明了智能如何在连接中涌现。<br><br>
故事尚未结束，信号仍在传递。去吧，去生活，去 Debug，去连接，去进化。在这个硅基与碳基交织的时代，你，就是那束最亮的脉冲。
<div class="signature">
—— BoHack 组委会<br>
写于 Synapse 节点，2025年12月
</div>`;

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

  // 入场引言状态
  const [showIntro, setShowIntro] = useState(false);
  const [introDisplayText, setIntroDisplayText] = useState("");
  const [introBtnVisible, setIntroBtnVisible] = useState(false);
  const [letterAnimated, setLetterAnimated] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const [trackCards, setTrackCards] = useState<number[]>([]);
  const [trackOffset, setTrackOffset] = useState(0);
  const [trackKey, setTrackKey] = useState(0); // 用于强制重新渲染轨道

  // 入场引言打字机效果
  useEffect(() => {
    const introShown = localStorage.getItem("tarot_intro_shown");
    if (!introShown) {
      setShowIntro(true);
      let index = 0;
      const typeWriter = () => {
        if (index < INTRO_TEXT.length) {
          setIntroDisplayText(INTRO_TEXT.slice(0, index + 1));
          index++;
          setTimeout(typeWriter, 30);
        } else {
          setTimeout(() => setIntroBtnVisible(true), 500);
        }
      };
      typeWriter();
    }
  }, []);

  // 关闭入场引言
  const closeIntro = () => {
    localStorage.setItem("tarot_intro_shown", "true");
    setShowIntro(false);
  };

  // 触发终局弹窗时启动信件动画
  useEffect(() => {
    if (showAchievement) {
      setTimeout(() => setLetterAnimated(true), 50);
    } else {
      setLetterAnimated(false);
    }
  }, [showAchievement]);

  // ========== 开发调试功能 ==========
  // 解锁全部卡牌
  const devUnlockAllCards = useCallback(() => {
    if (!DEV_MODE) return;
    console.log("[DEV] 解锁全部8张塔罗牌...");

    const newCodex = new Set<number>();
    const newHistory: TarotHistoryItem[] = [];

    cards.forEach((card) => {
      newCodex.add(card.id);
      newHistory.push({
        name: card.name,
        numeral: card.numeral,
        rarity: card.rarity,
        netGain: card.netGain,
        type: card.type
      });
    });

    setCodex(newCodex);
    setHistory(newHistory.slice(0, 12));
    console.log("[DEV] 已解锁全部卡牌，图鉴进度: " + newCodex.size + "/8");
  }, [cards]);

  // 触发终局效果
  const devTriggerEndgame = useCallback(() => {
    if (!DEV_MODE) return;
    console.log("[DEV] 触发终局效果...");
    setShowAchievement(true);
  }, []);

  // 重置入场引言
  const devResetIntro = useCallback(() => {
    if (!DEV_MODE) return;
    console.log("[DEV] 重置入场引言...");
    localStorage.removeItem("tarot_intro_shown");
    window.location.reload();
  }, []);

  // 开发调试快捷键
  useEffect(() => {
    if (!DEV_MODE) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+D: 解锁全部卡牌
      if (e.ctrlKey && e.shiftKey && e.key === "D") {
        e.preventDefault();
        devUnlockAllCards();
      }
      // Ctrl+Shift+E: 直接触发终局弹窗
      if (e.ctrlKey && e.shiftKey && e.key === "E") {
        e.preventDefault();
        devTriggerEndgame();
      }
      // Ctrl+Shift+A: 解锁全部 + 触发终局
      if (e.ctrlKey && e.shiftKey && e.key === "A") {
        e.preventDefault();
        devUnlockAllCards();
        setTimeout(devTriggerEndgame, 500);
      }
      // Ctrl+Shift+R: 重置入场引言
      if (e.ctrlKey && e.shiftKey && e.key === "R") {
        e.preventDefault();
        devResetIntro();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    // 控制台提示
    console.log("========== 开发调试模式已启用 ==========");
    console.log("快捷键:");
    console.log("  Ctrl+Shift+D - 解锁全部8张塔罗牌");
    console.log("  Ctrl+Shift+E - 直接触发终局弹窗");
    console.log("  Ctrl+Shift+A - 解锁全部 + 触发终局");
    console.log("  Ctrl+Shift+R - 重置入场引言(重新播放开头动画)");
    console.log("=========================================");

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [devUnlockAllCards, devTriggerEndgame, devResetIntro]);
  // ========== 开发调试模式结束 ==========

  // 加载游戏配置
  useEffect(() => {
    const loadConfig = async () => {
      if (!isAuthenticated) return;

      try {
        // 并行请求配置和历史记录
        const [config, historyData] = await Promise.all([
          getTarotConfig(),
          getTarotHistory()
        ]);

        setSpinCost(config.spinCost);
        setBalance(config.userBalance);
        setCodex(new Set(config.unlockedCards));
        setHistory(historyData.history);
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
      } catch (error) {
        console.error("[Tarot] API连接失败，使用本地模式", error);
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

  // 抽卡（增强版：防重复点击、错误恢复）
  const drawCard = async () => {
    // 防重复点击
    if (isDrawing) {
      console.warn("[Tarot] 抽卡进行中，忽略重复点击");
      return;
    }

    // 前端余额校验（二次确认）
    if (balance < spinCost) {
      showWarning("量子能量不足，请充值后再试");
      return;
    }

    setIsDrawing(true);

    // 保存扣费前的余额，用于错误恢复
    const previousBalance = balance;

    // 乐观更新：先扣费显示
    setBalance((prev) => prev - spinCost);

    let finalCardIndex: number;
    let finalCard: TarotCard;
    let backendSuccess = false;

    // 尝试使用后端抽卡
    if (useBackendDraw && isAuthenticated) {
      try {
        const result = await drawTarotCard({ cost: spinCost });

        // 校验后端返回的cardId
        if (typeof result.cardId !== "number" || result.cardId < 0 || result.cardId >= cards.length) {
          throw new Error(`无效的卡牌ID: ${result.cardId}`);
        }

        finalCardIndex = result.cardId;
        finalCard = cards[finalCardIndex];

        // 使用后端返回的真实余额（保证数据一致性）
        if (typeof result.newBalance === "number") {
          setBalance(result.newBalance);
        }

        backendSuccess = true;
        console.log("[Tarot] 后端抽卡成功:", { cardId: finalCardIndex, newBalance: result.newBalance });
      } catch (error) {
        console.error("[Tarot] 后端抽卡失败:", error);

        // 错误恢复：恢复扣除的余额
        setBalance(previousBalance);
        showWarning("抽卡失败，请稍后重试");
        setIsDrawing(false);
        return;
      }
    } else {
      // 本地模式
      finalCardIndex = weightedRandom();
      finalCard = cards[finalCardIndex];
      console.log("[Tarot] 本地模式抽卡:", { cardId: finalCardIndex });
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
      {/* 入场引言 */}
      {showIntro && (
        <div className="intro-screen">
          <div className="intro-text">
            {introDisplayText.split("\n").map((line, i) => (
              <span key={i}>
                {line}
                <br />
              </span>
            ))}
            <span className="typing-cursor">_</span>
          </div>
          <button
            className={`intro-btn ${introBtnVisible ? "visible" : ""}`}
            onClick={closeIntro}
          >
            揭示命运
          </button>
        </div>
      )}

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

          <Link to="/live" className="back-link">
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

      {/* 终局回信弹窗 - 信件从底部滚动到中央 */}
      <AnimatePresence>
        {showAchievement && (
          <motion.div
            className="achievement-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="achievement-content">
              <div className={`achievement-letter-container ${letterAnimated ? "animate-in" : ""}`}>
                <div className="achievement-eye">👁️</div>
                <div className="achievement-title">写给每一位正在进化的连接者</div>
                <div
                  className="achievement-letter"
                  dangerouslySetInnerHTML={{ __html: ENDGAME_LETTER }}
                />
                <button className="achievement-close" onClick={() => setShowAchievement(false)}>
                  我已觉醒
                </button>
              </div>
            </div>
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

import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import "./BreakerPage.css";

// 欢迎消息
const WELCOME_TEXT = "INITIALIZING GUARDIAN PROTOCOL...\nCONNECTION SECURE.\nSESSION #4403 STARTED.";

// 排行榜数据
const LEADERBOARD_DATA = [
    { rank: "01", name: "Team.Alpha", score: 500, isTop: true },
    { rank: "02", name: "NullPtr", score: 500, isTop: false },
    { rank: "03", name: "sudo_rm", score: 250, isTop: false },
];

// 已解密资产数据
const LOOT_DATA = [
    {
        name: "Welcome Gift",
        source: "System Grant",
        code: "BOHACK-2025-ALPHA",
    },
    {
        name: "Pulse Reward #01",
        source: "Breach Level 1",
        code: "X7F-PULSE-REWARD",
    },
];

// 会话日志数据
const SESSION_LOGS = [
    {
        id: "#4402",
        date: "Today",
        snippet: "> Initializing probe sequence...",
        faded: false,
    },
    {
        id: "#4399",
        date: "Yesterday",
        snippet: "> decode(base64) failure...",
        faded: false,
    },
    {
        id: "#4102",
        date: "Dec 20",
        snippet: "> sudo access request...",
        faded: false,
    },
    {
        id: "#4001",
        date: "Dec 18",
        snippet: "Connection timed out...",
        faded: true,
    },
];

interface Message {
    type: "ai" | "user";
    text: string;
}

const BreakerPage = () => {
    const [welcomeText, setWelcomeText] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [showToast, setShowToast] = useState(false);
    const [balance] = useState(500);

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

    // 处理命令
    const handleCommand = () => {
        const val = inputValue.trim();
        if (!val) return;

        // 添加用户消息
        setMessages((prev) => [...prev, { type: "user", text: val }]);
        setInputValue("");

        // 模拟 AI 响应
        setTimeout(() => {
            let response: string;
            if (val.toLowerCase().includes("help")) {
                response = "COMMANDS: BREACH, SCAN, DECRYPT, HISTORY";
            } else if (val.toLowerCase().includes("breach")) {
                response = "BREACH PROTOCOL INITIATED... ACCESS PENDING.";
            } else if (val.toLowerCase().includes("scan")) {
                response = "SCANNING NETWORK... 3 NODES DETECTED.";
            } else if (val.toLowerCase().includes("decrypt")) {
                response = "DECRYPTION ENGINE READY. PROVIDE TARGET.";
            } else if (val.toLowerCase().includes("history")) {
                response = "LOADING SESSION LOGS... 4 ENTRIES FOUND.";
            } else {
                response = `ERR: Command [${val}] blocked by firewall.`;
            }
            setMessages((prev) => [...prev, { type: "ai", text: response }]);
        }, 400);
    };

    // 复制代码
    const copyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setShowToast(true);
            setTimeout(() => setShowToast(false), 2000);
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    // 注册卡片引用
    const registerCard = (el: HTMLElement | null, index: number) => {
        if (el) {
            cardsRef.current[index] = el;
        }
    };

    return (
        <div className="breaker-page">
            {/* Header */}
            <header className="breaker-header">
                <Link to="/live" className="back-to-console-btn">
                    <svg className="back-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 13L5 8L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="back-text">返回控制台</span>
                    <div className="btn-glow"></div>
                </Link>
                <div className="header-right">
                    <div className="status-badge">
                        <div className="status-dot"></div>
                        <span className="font-mono">SYSTEM: STABLE</span>
                    </div>
                    <div className="balance-display-header font-mono">
                        <span className="balance-label-header">BALANCE </span>
                        {balance.toFixed(2)} BHK
                    </div>
                </div>
            </header>

            {/* Main Grid */}
            <main className="breaker-main">
                {/* Sidebar */}
                <aside className="breaker-sidebar">
                    {/* Leaderboard */}
                    <div className="spotlight-card" ref={(el) => registerCard(el, 0)}>
                        <div className="card-header-text">Top Breakers</div>
                        <table className="leaderboard-table">
                            <tbody>
                                {LEADERBOARD_DATA.map((item, idx) => (
                                    <tr key={idx}>
                                        <td>
                                            <span className="rank-idx">{item.rank}</span>
                                            <span className={item.isTop ? "rank-1" : ""}>
                                                {item.name}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: "right" }} className="font-mono">
                                            {item.score}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Decrypted Assets */}
                    <div className="spotlight-card" ref={(el) => registerCard(el, 1)}>
                        <div className="card-header-text">
                            <span>Decrypted Assets</span>
                            <span className="card-header-count">
                                {LOOT_DATA.length} ITEMS
                            </span>
                        </div>
                        <div className="loot-list">
                            {LOOT_DATA.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="loot-item"
                                    onClick={() => copyCode(item.code)}
                                >
                                    <div className="loot-info">
                                        <span className="loot-name">{item.name}</span>
                                        <span className="loot-source">{item.source}</span>
                                    </div>
                                    <div className="code-display">{item.code}</div>
                                    <div className="copy-hint">CLICK TO COPY</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Session Logs */}
                    <div
                        className="spotlight-card flex-grow"
                        ref={(el) => registerCard(el, 2)}
                    >
                        <div className="card-header-text">Session Logs</div>
                        <div className="history-list">
                            {SESSION_LOGS.map((log, idx) => (
                                <div
                                    key={idx}
                                    className={`history-item ${log.faded ? "faded" : ""}`}
                                >
                                    <div className="history-meta">
                                        <span>SESSION {log.id}</span>
                                        <span>{log.date}</span>
                                    </div>
                                    <div className="history-snippet">{log.snippet}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Terminal */}
                <section
                    className="terminal-window spotlight-card"
                    ref={(el) => registerCard(el, 3)}
                >
                    <div className="terminal-header">
                        <div className="terminal-dot red"></div>
                        <div className="terminal-dot yellow"></div>
                        <div className="terminal-dot green"></div>
                        <span className="terminal-title">bash — secure link</span>
                    </div>

                    <div className="terminal-body" ref={terminalBodyRef}>
                        {/* 欢迎消息 */}
                        <div className="msg-ai">
                            {welcomeText.split("\n").map((line, i) => (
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
                                className={msg.type === "ai" ? "msg-ai" : "msg-user"}
                            >
                                {msg.text}
                            </div>
                        ))}
                    </div>

                    <div className="terminal-input-area">
                        <span className="prompt-symbol">&gt;</span>
                        <input
                            type="text"
                            className="terminal-input"
                            placeholder="Initiate breach protocol..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleCommand()}
                            autoComplete="off"
                        />
                        <button className="btn-submit" onClick={handleCommand}>
                            EXEC
                        </button>
                    </div>
                </section>
            </main>

            {/* Toast */}
            <div className={`breaker-toast ${showToast ? "show" : ""}`}>
                Code copied to clipboard
            </div>

        </div>
    );
};

export default BreakerPage;

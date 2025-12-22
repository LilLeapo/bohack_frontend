```
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>The Breaker's Challenge | BoHack</title>
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">

    <style>
        :root {
            /* 基础色盘 */
            --bg-main: #000000;
            --bg-card: #111111;
            --border-color: #333333;
            --text-primary: #FFFFFF;
            --text-secondary: #888888;
            
            /* 功能色 */
            --accent-blue: #0070F3;
            --accent-amber: #F5A623;
            --accent-purple: #7928CA;
            --accent-error: #FF4500;
            
            /* 尺寸 */
            --radius-md: 8px;
            --font-sans: 'Inter', sans-serif;
            --font-mono: 'JetBrains Mono', monospace;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            background-color: var(--bg-main);
            color: var(--text-primary);
            font-family: var(--font-sans);
            /* 网格背景 */
            background-image: 
                linear-gradient(var(--border-color) 1px, transparent 1px),
                linear-gradient(90deg, var(--border-color) 1px, transparent 1px);
            background-size: 40px 40px;
            background-color: #000; 
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden; /* 防止全屏滚动，内容区域内部滚动 */
            letter-spacing: -0.02em;
        }

        /* 晕影遮罩 */
        body::after {
            content: "";
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background: radial-gradient(circle at center, transparent 0%, #000 100%);
            pointer-events: none;
            z-index: -1;
        }

        .container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 0 24px;
            width: 100%;
        }

        .font-mono { font-family: var(--font-mono); }
        .text-secondary { color: var(--text-secondary); }
        .text-amber { color: var(--accent-amber); }
        
        /* ---------------- Header ---------------- */
        header {
            height: 64px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid var(--border-color);
            background: rgba(0,0,0,0.8);
            backdrop-filter: blur(10px);
            z-index: 100;
            flex-shrink: 0;
        }

        .logo { font-weight: 700; font-size: 1.1rem; display: flex; align-items: center; gap: 10px; }
        .logo-icon { width: 18px; height: 18px; background: var(--text-primary); clip-path: polygon(50% 0%, 0% 100%, 100% 100%); }

        .status-badge {
            display: flex; align-items: center; gap: 8px; font-size: 0.75rem;
            background: rgba(255,255,255,0.05); padding: 4px 12px; border-radius: 99px; border: 1px solid #333;
        }
        .status-dot { width: 6px; height: 6px; border-radius: 50%; background-color: #10B981; box-shadow: 0 0 6px #10B981; animation: pulse 2s infinite; }
        .status-dot.evolving { background-color: var(--accent-purple); box-shadow: 0 0 8px var(--accent-purple); }

        /* ---------------- Main Layout ---------------- */
        .main-grid {
            display: grid;
            grid-template-columns: 320px 1fr;
            gap: 20px;
            padding-top: 20px;
            padding-bottom: 20px;
            height: calc(100vh - 64px); /* 减去Header高度 */
            overflow: hidden;
        }

        @media (max-width: 900px) {
            .main-grid { grid-template-columns: 1fr; overflow-y: auto; height: auto; }
            .sidebar { height: auto !important; }
            .terminal-window { height: 600px !important; }
        }

        /* ---------------- Sidebar Components ---------------- */
        .sidebar {
            display: flex;
            flex-direction: column;
            gap: 16px;
            height: 100%;
            overflow-y: auto; /* 侧边栏内容过多时可滚动 */
            padding-right: 4px; /* 防止滚动条遮挡 */
        }
        
        /* 隐藏侧边栏滚动条但保留功能 */
        .sidebar::-webkit-scrollbar { width: 4px; }
        .sidebar::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }

        .spotlight-card {
            background: var(--bg-card);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            position: relative;
            overflow: hidden;
            transition: border-color 0.3s ease;
        }
        .spotlight-card:hover { border-color: #555; }
        
        /* 聚光灯逻辑 CSS变量由JS控制 */
        .spotlight-card::before {
            content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0;
            background: radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), rgba(255,255,255,0.06), transparent 40%);
            opacity: 0; transition: opacity 0.5s; pointer-events: none; z-index: 1;
        }
        .spotlight-card:hover::before { opacity: 1; }

        .card-header-text {
            font-size: 0.7rem; font-weight: 600; letter-spacing: 0.05em; color: #666; text-transform: uppercase;
            margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;
        }

        /* --- 1. Leaderboard Styles --- */
        .leaderboard-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
        .leaderboard-table td { padding: 8px 0; border-bottom: 1px solid #222; }
        .rank-1 { color: var(--accent-amber); font-weight: bold; }
        .rank-idx { font-family: var(--font-mono); color: #444; margin-right: 8px; }

        /* --- 2. History List Styles --- */
        .history-list { display: flex; flex-direction: column; gap: 8px; }
        .history-item {
            display: flex; flex-direction: column; gap: 4px; padding: 8px;
            background: rgba(255,255,255,0.03); border-radius: 4px;
            cursor: pointer; transition: background 0.2s; border: 1px solid transparent;
        }
        .history-item:hover { background: rgba(255,255,255,0.06); border-color: #333; }
        .history-meta { font-size: 0.7rem; color: #555; display: flex; justify-content: space-between; font-family: var(--font-mono); }
        .history-snippet { font-size: 0.8rem; color: #ccc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* --- 3. Loot/Codes Styles --- */
        .loot-list { display: flex; flex-direction: column; gap: 10px; }
        .loot-item {
            display: flex; justify-content: space-between; align-items: center;
            padding: 10px; border: 1px dashed #333; border-radius: 4px;
            background: rgba(0,0,0,0.3); position: relative;
        }
        
        .loot-info { display: flex; flex-direction: column; gap: 2px; }
        .loot-name { font-size: 0.75rem; color: var(--accent-blue); font-weight: 600; }
        
        /* 模糊/加密效果 */
        .code-display {
            font-family: var(--font-mono); font-size: 0.8rem; color: #fff;
            background: #222; padding: 2px 6px; border-radius: 4px;
            cursor: pointer; user-select: none;
            transition: all 0.3s ease;
            filter: blur(4px); /* 默认模糊 */
        }
        
        .loot-item:hover .code-display {
            filter: blur(0); /* 悬停清晰 */
            background: var(--accent-blue);
        }
        
        .copy-hint {
            position: absolute; right: 10px; top: -20px;
            font-size: 0.7rem; color: var(--accent-blue); opacity: 0; transition: opacity 0.2s;
        }
        .loot-item:hover .copy-hint { opacity: 1; top: -18px; }

        /* ---------------- Terminal ---------------- */
        .terminal-window {
            height: 100%;
            display: flex; flex-direction: column;
            background: rgba(17, 17, 17, 0.6); backdrop-filter: blur(20px);
        }
        .terminal-header {
            padding: 10px 16px; border-bottom: 1px solid var(--border-color);
            display: flex; gap: 8px; background: rgba(0,0,0,0.2);
        }
        .terminal-dot { width: 10px; height: 10px; border-radius: 50%; background: #333; }
        .terminal-dot.red { background: #FF5F56; }
        .terminal-dot.yellow { background: #FFBD2E; }
        .terminal-dot.green { background: #27C93F; }

        .terminal-body {
            flex: 1; padding: 24px; font-family: var(--font-mono); font-size: 0.9rem;
            overflow-y: auto; color: #ddd; display: flex; flex-direction: column; gap: 16px;
        }
        /* Terminal Scrollbar */
        .terminal-body::-webkit-scrollbar { width: 6px; }
        .terminal-body::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }

        .msg-ai { color: var(--accent-blue); border-left: 2px solid var(--accent-blue); padding-left: 12px; line-height: 1.6; max-width: 90%; }
        .msg-user { color: var(--text-primary); text-align: right; border-right: 2px solid #555; padding-right: 12px; opacity: 0.8; align-self: flex-end; max-width: 90%; }

        .terminal-input-area {
            border-top: 1px solid var(--border-color); padding: 16px;
            display: flex; align-items: center; gap: 12px; background: rgba(0,0,0,0.3);
        }
        .prompt-symbol { color: var(--accent-blue); font-weight: bold; }
        .terminal-input {
            flex: 1; background: transparent; border: none; color: #fff;
            font-family: var(--font-mono); font-size: 0.95rem; outline: none; caret-color: var(--accent-blue);
        }
        .btn-submit {
            background: #fff; color: #000; border: none; padding: 6px 14px;
            font-size: 0.8rem; font-weight: 600; cursor: pointer; border-radius: 4px; transition: all 0.2s;
        }
        .btn-submit:hover { background: #ccc; }

        /* ---------------- Animations ---------------- */
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.4; } 100% { opacity: 1; } }
        .glitch-text { position: relative; }
        .glitch-text:hover::before {
            content: attr(data-text); position: absolute; left: 2px; text-shadow: -1px 0 var(--accent-error);
            top:0; width:100%; height:100%; background:var(--bg-main); clip-path: inset(20% 0 80% 0);
        }

        /* 消息提示框 */
        .toast {
            position: fixed; top: 80px; left: 50%; transform: translateX(-50%);
            background: #fff; color: #000; padding: 8px 16px; border-radius: 4px;
            font-size: 0.8rem; font-weight: 600; opacity: 0; pointer-events: none; transition: opacity 0.3s;
        }
        .toast.show { opacity: 1; }

    </style>
</head>
<body>

    <header class="container">
        <div class="logo glitch-text" data-text="THE BREAKER">
            <div class="logo-icon"></div>
            THE BREAKER
        </div>
        <div style="display: flex; gap: 20px; align-items: center;">
            <div class="status-badge">
                <div class="status-dot" id="systemStatus"></div>
                <span id="systemText" class="font-mono">SYSTEM: STABLE</span>
            </div>
            <div class="font-mono" style="font-size: 0.85rem; border-left: 1px solid #333; padding-left: 20px;">
                <span style="color: #666;">BALANCE</span> 500.00 BHK
            </div>
        </div>
    </header>

    <main class="container main-grid">
        
        <aside class="sidebar">
            
            <div class="spotlight-card" style="padding: 16px;">
                <div class="card-header-text">Top Breakers</div>
                <table class="leaderboard-table">
                    <tbody>
                        <tr><td><span class="rank-idx">01</span><span class="rank-1">Team.Alpha</span></td><td style="text-align:right" class="font-mono">500</td></tr>
                        <tr><td><span class="rank-idx">02</span>NullPtr</td><td style="text-align:right" class="font-mono">500</td></tr>
                        <tr><td><span class="rank-idx">03</span>sudo_rm</td><td style="text-align:right" class="font-mono">250</td></tr>
                    </tbody>
                </table>
            </div>

            <div class="spotlight-card" style="padding: 16px;">
                <div class="card-header-text">
                    <span>Decrypted Assets</span>
                    <span style="font-size: 0.6rem; color: var(--accent-blue);">2 ITEMS</span>
                </div>
                <div class="loot-list">
                    <div class="loot-item" onclick="copyCode('BOHACK-2025-ALPHA')">
                        <div class="loot-info">
                            <span class="loot-name">Welcome Gift</span>
                            <span class="text-secondary" style="font-size: 0.65rem;">System Grant</span>
                        </div>
                        <div class="code-display">BOHACK-2025-ALPHA</div>
                        <div class="copy-hint">CLICK TO COPY</div>
                    </div>
                    <div class="loot-item" onclick="copyCode('X7F-PULSE-REWARD')">
                        <div class="loot-info">
                            <span class="loot-name">Pulse Reward #01</span>
                            <span class="text-secondary" style="font-size: 0.65rem;">Breach Level 1</span>
                        </div>
                        <div class="code-display">X7F-PULSE-REWARD</div>
                    </div>
                </div>
            </div>

            <div class="spotlight-card" style="padding: 16px; flex: 1; min-height: 200px;">
                <div class="card-header-text">Session Logs</div>
                <div class="history-list">
                    <div class="history-item">
                        <div class="history-meta">
                            <span>SESSION #4402</span>
                            <span>Today</span>
                        </div>
                        <div class="history-snippet">> Initializing probe sequence...</div>
                    </div>
                    <div class="history-item">
                        <div class="history-meta">
                            <span>SESSION #4399</span>
                            <span>Yesterday</span>
                        </div>
                        <div class="history-snippet">> decode(base64) failure...</div>
                    </div>
                    <div class="history-item">
                        <div class="history-meta">
                            <span>SESSION #4102</span>
                            <span>Dec 20</span>
                        </div>
                        <div class="history-snippet">> sudo access request...</div>
                    </div>
                     <div class="history-item" style="opacity: 0.5;">
                        <div class="history-meta">
                            <span>SESSION #4001</span>
                            <span>Dec 18</span>
                        </div>
                        <div class="history-snippet">Connection timed out...</div>
                    </div>
                </div>
            </div>

        </aside>

        <section class="terminal-window spotlight-card">
            <div class="terminal-header">
                <div class="terminal-dot red"></div>
                <div class="terminal-dot yellow"></div>
                <div class="terminal-dot green"></div>
                <span style="margin-left: auto; font-family: var(--font-mono); font-size: 0.75rem; color: #555;">bash — secure link</span>
            </div>
            
            <div class="terminal-body" id="terminalOutput">
                <div class="msg-ai" id="welcomeMsg"></div>
            </div>

            <div class="terminal-input-area">
                <span class="prompt-symbol">></span>
                <input type="text" class="terminal-input" placeholder="Initiate breach protocol..." id="userInput" autocomplete="off">
                <button class="btn-submit" onclick="handleCommand()">EXEC</button>
            </div>
        </section>

    </main>

    <div class="toast" id="toast">Code copied to clipboard</div>

    <script>
        // 1. Spotlight Effect
        const cards = document.querySelectorAll('.spotlight-card');
        document.addEventListener('mousemove', (e) => {
            cards.forEach(card => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            });
        });

        // 2. Typewriter
        const welcomeText = "INITIALIZING GUARDIAN PROTOCOL...\nCONNECTION SECURE.\nSESSION #4403 STARTED.";
        const outputDiv = document.getElementById('welcomeMsg');
        let i = 0;
        function typeWriter() {
            if (i < welcomeText.length) {
                if (welcomeText.charAt(i) === '\n') outputDiv.innerHTML += '<br>';
                else outputDiv.innerHTML += welcomeText.charAt(i);
                i++; setTimeout(typeWriter, 20);
            }
        }
        window.onload = typeWriter;

        // 3. Command Logic
        function handleCommand() {
            const input = document.getElementById('userInput');
            const output = document.getElementById('terminalOutput');
            const val = input.value.trim();
            if (!val) return;

            const userLine = document.createElement('div');
            userLine.className = 'msg-user';
            userLine.innerText = val;
            output.appendChild(userLine);
            input.value = '';
            output.scrollTop = output.scrollHeight;

            setTimeout(() => {
                const aiLine = document.createElement('div');
                aiLine.className = 'msg-ai';
                if (val.toLowerCase().includes('help')) {
                    aiLine.innerText = "COMMANDS: BREACH, SCAN, DECRYPT, HISTORY";
                } else {
                    aiLine.innerText = `ERR: Command [${val}] blocked by firewall.`;
                }
                output.appendChild(aiLine);
                output.scrollTop = output.scrollHeight;
            }, 400);
        }

        document.getElementById('userInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') handleCommand(); });

        // 4. Copy Code Function
        function copyCode(code) {
            navigator.clipboard.writeText(code).then(() => {
                const toast = document.getElementById('toast');
                toast.classList.add('show');
                setTimeout(() => toast.classList.remove('show'), 2000);
            });
        }
    </script>
</body>
</html>
```
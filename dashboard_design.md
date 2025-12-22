```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>活动主控大屏 V2.0 - Event Command Center</title>
    <style>
        /* --- 1. 全局配置 --- */
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&family=Rajdhani:wght@500;700&display=swap');

        :root {
            --neon-blue: #00f3ff;
            --neon-pink: #bc13fe;
            --neon-gold: #ffd700;
            --neon-green: #0aff00;
            --neon-red: #ff2a2a;
            --bg-color: #050510;
            --glass-bg: rgba(16, 16, 32, 0.7);
            --border-color: rgba(0, 243, 255, 0.3);
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            background-color: var(--bg-color);
            background-image: 
                radial-gradient(circle at center, rgba(0, 50, 100, 0.2) 0%, #000 100%),
                url('https://images.unsplash.com/photo-1516110833967-0b5716ca1387?q=80&w=2574&auto=format&fit=crop');
            background-size: cover;
            background-position: center;
            color: #fff;
            font-family: 'Share Tech Mono', monospace;
            height: 100vh;
            overflow: hidden;
        }

        /* 扫描线效果 */
        .scanlines {
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0) 50%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0.3));
            background-size: 100% 4px;
            pointer-events: none; z-index: 10;
        }

        /* --- 2. 布局网格 --- */
        .dashboard-grid {
            display: grid;
            grid-template-columns: 25% 50% 25%; /* 左中右比例 */
            gap: 20px;
            padding: 20px;
            height: 100vh;
            width: 100vw;
        }

        .column {
            display: flex;
            flex-direction: column;
            gap: 20px;
            height: 100%;
        }

        /* --- 3. 通用卡片样式 --- */
        .panel {
            background: var(--glass-bg);
            backdrop-filter: blur(12px);
            border: 1px solid var(--border-color);
            box-shadow: 0 0 15px rgba(0, 243, 255, 0.1) inset;
            border-radius: 8px;
            position: relative;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        
        /* 装饰角标 */
        .panel::before, .panel::after { content: ''; position: absolute; width: 15px; height: 15px; transition: 0.3s; }
        .panel::before { top: 0; left: 0; border-top: 2px solid var(--neon-blue); border-left: 2px solid var(--neon-blue); }
        .panel::after { bottom: 0; right: 0; border-bottom: 2px solid var(--neon-blue); border-right: 2px solid var(--neon-blue); }

        .panel-header {
            padding: 12px 15px;
            background: rgba(0, 0, 0, 0.4);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            font-family: 'Orbitron';
            text-transform: uppercase;
            font-size: 1.1rem;
            letter-spacing: 2px;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        /* --- 4. 中间列：活动控制台 --- */
        .center-panel {
            flex: 1;
            border: 2px solid rgba(0, 243, 255, 0.5);
            box-shadow: 0 0 50px rgba(0, 243, 255, 0.1);
        }
        
        /* 大时钟区域 */
        .clock-section {
            padding: 30px 0;
            text-align: center;
            background: linear-gradient(to bottom, rgba(0,0,0,0.5), transparent);
            position: relative;
        }
        
        .big-time {
            font-family: 'Orbitron';
            font-size: 6rem;
            font-weight: 900;
            color: #fff;
            text-shadow: 0 0 20px var(--neon-blue);
            line-height: 1;
            margin-bottom: 10px;
        }
        
        .date-display {
            font-size: 1.5rem;
            color: var(--neon-blue);
            letter-spacing: 5px;
            opacity: 0.8;
        }

        /* 状态指示器 */
        .status-badge {
            display: inline-block;
            margin-top: 15px;
            padding: 5px 20px;
            border: 1px solid var(--neon-green);
            color: var(--neon-green);
            background: rgba(10, 255, 0, 0.1);
            font-weight: bold;
            box-shadow: 0 0 10px var(--neon-green);
            animation: blink 2s infinite;
        }

        /* 流程时间轴 */
        .timeline-container {
            flex: 1;
            padding: 20px 40px;
            overflow-y: auto;
            position: relative;
        }
        
        /* 隐藏滚动条 */
        .timeline-container::-webkit-scrollbar { display: none; }

        .timeline-item {
            display: flex;
            margin-bottom: 30px;
            position: relative;
            opacity: 0.5;
            transition: all 0.5s;
            padding-left: 30px;
        }
        
        /* 时间轴线 */
        .timeline-item::before {
            content: '';
            position: absolute;
            left: 7px;
            top: 0;
            bottom: -30px;
            width: 2px;
            background: rgba(255, 255, 255, 0.1);
        }
        .timeline-item:last-child::before { display: none; }

        /* 时间轴点 */
        .timeline-dot {
            position: absolute;
            left: 0;
            top: 5px;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: #333;
            border: 2px solid #555;
            z-index: 2;
        }

        /* 激活状态（正在进行） */
        .timeline-item.active {
            opacity: 1;
            transform: scale(1.05) translateX(10px);
        }
        .timeline-item.active .timeline-dot {
            background: var(--neon-gold);
            border-color: #fff;
            box-shadow: 0 0 15px var(--neon-gold);
        }
        .timeline-item.active .t-title { color: var(--neon-gold); text-shadow: 0 0 10px var(--neon-gold); }
        
        /* 过去状态 */
        .timeline-item.past .timeline-dot { background: var(--neon-blue); border-color: var(--neon-blue); }
        .timeline-item.past { opacity: 0.8; }

        .t-time {
            width: 100px;
            font-family: 'Orbitron';
            font-size: 1.2rem;
            color: var(--neon-blue);
        }
        .t-content { flex: 1; }
        .t-title { font-size: 1.5rem; font-weight: bold; margin-bottom: 5px; font-family: 'Rajdhani'; text-transform: uppercase; }
        .t-desc { font-size: 0.9rem; color: #aaa; }

        /* --- 5. 左侧内容 (旧样式迁移调整) --- */
        .list-container { flex: 1; overflow: hidden; position: relative; padding: 10px; }
        .scroll-wrapper { animation: scrollVertical 25s linear infinite; }
        
        .rank-item {
            display: flex; justify-content: space-between; align-items: center;
            padding: 12px 15px; margin-bottom: 8px;
            background: rgba(255,255,255,0.03); border-left: 2px solid transparent;
        }
        .rank-item:hover { background: rgba(255,255,255,0.1); border-left-color: #fff; }
        
        .rank-num { width: 30px; font-family: 'Orbitron'; font-weight: bold; }
        .rank-item:nth-child(1) .rank-num { color: var(--neon-gold); }
        
        .user-info { flex: 1; display: flex; align-items: center; gap: 8px; font-size: 0.9rem; }
        .avatar { width: 25px; height: 25px; border-radius: 50%; background: #444; border: 1px solid #777; }
        
        .value-display { font-family: 'Orbitron'; font-weight: bold; font-size: 1rem; }
        .assets-panel .value-display { color: var(--neon-gold); }
        .roi-panel .value-display { color: var(--neon-green); }

        /* --- 6. 右侧内容 (赞助商) --- */
        .ad-grid { display: flex; flex-direction: column; gap: 15px; padding: 15px; height: 100%; overflow: hidden; }
        .partner-card {
            flex: 1;
            background: rgba(255,255,255,0.02);
            border: 1px solid rgba(188, 19, 254, 0.2);
            display: flex; flex-direction: column; justify-content: center; align-items: center;
            transition: 0.5s;
        }
        .partner-card.active {
            background: rgba(188, 19, 254, 0.15);
            border-color: var(--neon-pink);
            box-shadow: 0 0 20px rgba(188, 19, 254, 0.3);
            transform: scale(1.02);
        }
        .partner-logo { font-size: 2.5rem; margin-bottom: 10px; filter: grayscale(1); transition: 0.5s; }
        .partner-card.active .partner-logo { filter: grayscale(0) drop-shadow(0 0 5px var(--neon-pink)); }

        /* --- 动画 --- */
        @keyframes scrollVertical { 0% { transform: translateY(0); } 100% { transform: translateY(-50%); } }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes rotateRadar { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }

        /* 装饰背景雷达 */
        .radar-decoration {
            position: absolute; top: 50%; left: 50%;
            width: 60vw; height: 60vw;
            border: 1px dashed rgba(255,255,255,0.05);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            z-index: -1;
            pointer-events: none;
        }
        .radar-line {
            position: absolute; top: 50%; left: 50%;
            width: 50%; height: 2px;
            background: linear-gradient(90deg, transparent, var(--neon-blue));
            transform-origin: left center;
            animation: rotateRadar 10s linear infinite;
        }

    </style>
</head>
<body>
    <div class="scanlines"></div>
    <div class="radar-decoration"><div class="radar-line"></div></div>

    <div class="dashboard-grid">
        
        <div class="column">
            <div class="panel assets-panel" style="flex: 1; border-color: rgba(255, 215, 0, 0.4);">
                <div class="panel-header">
                    <span style="color:var(--neon-gold)">🏆 ASSETS // 大亨榜</span>
                </div>
                <div class="list-container" id="assets-container">
                    <div class="scroll-wrapper" id="assets-list"></div>
                </div>
            </div>
            
            <div class="panel roi-panel" style="flex: 1; border-color: rgba(10, 255, 0, 0.4);">
                <div class="panel-header">
                    <span style="color:var(--neon-green)">📈 ROI // 慧眼榜</span>
                </div>
                <div class="list-container" id="roi-container">
                    <div class="scroll-wrapper" id="roi-list"></div>
                </div>
            </div>
        </div>

        <div class="column">
            <div class="panel center-panel">
                <div class="clock-section">
                    <div class="big-time" id="main-clock">00:00:00</div>
                    <div class="date-display" id="date-display">2077-DEC-25</div>
                    <div class="status-badge">EVENT LIVE STATUS: ACTIVE</div>
                </div>

                <div class="timeline-container" id="timeline-box">
                    </div>
            </div>
        </div>

        <div class="column">
            <div class="panel right-panel" style="flex: 1; border-color: rgba(188, 19, 254, 0.4);">
                <div class="panel-header">
                    <span style="color:var(--neon-pink)">🤝 PARTNERS // 赞助商</span>
                </div>
                <div class="ad-grid" id="ad-grid">
                    </div>
            </div>
        </div>

    </div>

    <script>
        // --- 1. 数据模拟与工具函数 ---
        const generateUser = (i) => ({
            rank: i + 1,
            name: `Player_${Math.floor(Math.random()*999)}`,
            assets: Math.floor(Math.random() * 80000 + 10000),
            roi: (Math.random() * 200 + 10).toFixed(1)
        });

        // 模拟时间轴数据
        const scheduleData = [
            { time: "09:00", title: "ENTRY & CHECK-IN", desc: "入场签到 / 身份核验", status: "past" },
            { time: "09:30", title: "OPENING CEREMONY", desc: "开幕式 / 规则讲解", status: "past" },
            { time: "10:00", title: "TEAM BUILDING", desc: "组队环节 / 破冰", status: "past" },
            { time: "11:00", title: "HACKATHON START", desc: "黑客松正式开始 / 编码", status: "active" }, // 当前环节
            { time: "13:00", title: "LUNCH BREAK", desc: "午餐能量补给", status: "future" },
            { time: "15:00", title: "MENTOR SESSION", desc: "导师辅导 / 技术支持", status: "future" },
            { time: "18:00", title: "DINNER", desc: "晚餐 / 社交", status: "future" },
            { time: "20:00", title: "GAMING NIGHT", desc: "娱乐赛 / 休息", status: "future" },
            { time: "23:59", title: "FACILITY CLOSE", desc: "首日封馆", status: "future" }
        ];

        const partners = [
            { name: "NVIDIA", logo: "🔳" },
            { name: "SpaceX", logo: "🚀" },
            { name: "CyberDog", logo: "🐕" },
            { name: "Meta", logo: "♾️" },
            { name: "Unreal", logo: "ⓤ" }
        ];

        // --- 2. 渲染逻辑 ---

        // 渲染左侧榜单
        function renderRanks() {
            const assetsHtml = Array.from({length: 15}, (_, i) => {
                const u = generateUser(i);
                return `<div class="rank-item"><span class="rank-num">${u.rank}</span><div class="user-info"><div class="avatar"></div>${u.name}</div><div class="value-display">$${u.assets.toLocaleString()}</div></div>`;
            }).join('');
            document.getElementById('assets-list').innerHTML = assetsHtml + assetsHtml;

            const roiHtml = Array.from({length: 15}, (_, i) => {
                const u = generateUser(i);
                return `<div class="rank-item"><span class="rank-num">${u.rank}</span><div class="user-info"><div class="avatar"></div>${u.name}</div><div class="value-display">+${u.roi}%</div></div>`;
            }).join('');
            document.getElementById('roi-list').innerHTML = roiHtml + roiHtml;
        }

        // 渲染中间时间轴
        function renderTimeline() {
            const container = document.getElementById('timeline-box');
            let html = '';
            scheduleData.forEach(item => {
                // 根据状态设置样式类
                let statusClass = item.status; 
                // 模拟简单的图标
                html += `
                    <div class="timeline-item ${statusClass}">
                        <div class="timeline-dot"></div>
                        <div class="t-time">${item.time}</div>
                        <div class="t-content">
                            <div class="t-title">${item.title}</div>
                            <div class="t-desc">${item.desc}</div>
                        </div>
                    </div>
                `;
            });
            container.innerHTML = html;
        }

        // 渲染右侧广告
        function renderAds() {
            const container = document.getElementById('ad-grid');
            container.innerHTML = partners.map((p, i) => `
                <div class="partner-card ${i===0?'active':''}">
                    <div class="partner-logo">${p.logo}</div>
                    <div style="color:var(--neon-pink); letter-spacing:1px;">${p.name}</div>
                </div>
            `).join('');
        }

        // --- 3. 动态逻辑 ---

        // 时钟更新
        function updateClock() {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
            document.getElementById('main-clock').innerText = timeStr;
            
            // 随机产生一点故障效果
            if(Math.random() > 0.95) {
                document.getElementById('main-clock').style.textShadow = "2px 2px red, -2px -2px blue";
                setTimeout(() => document.getElementById('main-clock').style.textShadow = "0 0 20px var(--neon-blue)", 100);
            }
        }

        // 广告轮播
        let adIdx = 0;
        function cycleAds() {
            const cards = document.querySelectorAll('.partner-card');
            cards.forEach(c => c.classList.remove('active'));
            adIdx = (adIdx + 1) % cards.length;
            cards[adIdx].classList.add('active');
        }

        // 初始化
        window.onload = () => {
            renderRanks();
            renderTimeline();
            renderAds();
            
            setInterval(updateClock, 1000);
            updateClock();
            
            setInterval(cycleAds, 3500);

            // 模拟榜单数据随机跳动
            setInterval(() => {
                const randomRow = document.querySelectorAll('.assets-panel .value-display')[Math.floor(Math.random()*10)];
                if(randomRow) {
                    let v = parseInt(randomRow.innerText.replace('$','').replace(/,/g,''));
                    v += Math.floor(Math.random()*500);
                    randomRow.innerText = '$' + v.toLocaleString();
                    randomRow.style.color = '#fff';
                    setTimeout(() => randomRow.style.color = 'var(--neon-gold)', 200);
                }
            }, 800);
        };
    </script>
</body>
</html>
```
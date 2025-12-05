<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BoHack Redesign - Ocean Theme</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&display=swap');

        :root {
            /* 调整：文字不再是纯白，而是带一点点冷蓝色的白，与背景呼应 */
            --text-primary: #e2e8f0; 
            --text-secondary: #94a3b8;
            --bg-card: rgba(15, 23, 42, 0.4); /* 半透明深蓝卡片 */
            --border-subtle: rgba(148, 163, 184, 0.1);
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
            /* 核心修改：深海渐变底色 */
            background: radial-gradient(circle at 50% -20%, #1e293b 0%, #020617 60%, #000000 100%);
            color: var(--text-primary);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            line-height: 1.7;
            padding: 80px 20px;
            min-height: 100vh;
        }

        .container {
            max-width: 960px;
            margin: 0 auto;
        }

        h1, h2, h3 { letter-spacing: -0.02em; color: #fff; }

        .hero-title {
            font-size: clamp(2.5rem, 5vw, 4rem);
            font-weight: 800;
            margin-bottom: 3rem;
            /* 调整：标题增加极微弱的蓝色光泽 */
            text-shadow: 0 20px 80px rgba(56, 189, 248, 0.2); 
            line-height: 1.1;
        }

        .section-label {
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            color: #64748b; /* 蓝灰色标签 */
            margin-bottom: 1rem;
            display: block;
            font-weight: 600;
        }

        .intro-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 4rem;
            margin-bottom: 8rem;
            border-top: 1px solid var(--border-subtle);
            padding-top: 2rem;
        }

        @media(min-width: 768px) { .intro-grid { grid-template-columns: 1fr 2fr; } }

        .text-lead { font-size: 1.1rem; color: #cbd5e1; margin-bottom: 1.5rem; font-weight: 300; }
        .text-muted { font-size: 1rem; color: var(--text-secondary); }

        .badge {
            display: inline-flex; align-items: center;
            padding: 4px 12px;
            border-radius: 100px;
            background: rgba(56, 189, 248, 0.1); /* 微弱的青蓝色背景 */
            border: 1px solid rgba(56, 189, 248, 0.2);
            font-size: 0.8rem;
            color: #bae6fd; /* 亮青色文字 */
            margin-bottom: 1rem;
        }
        .badge::before {
            content: ''; display: block; width: 6px; height: 6px;
            background: #38bdf8; border-radius: 50%; margin-right: 8px;
            box-shadow: 0 0 8px #38bdf8;
        }

        .vision-container { position: relative; }

        .vision-cards {
            display: grid; grid-template-columns: 1fr; gap: 1px;
            background: var(--border-subtle);
            border: 1px solid var(--border-subtle);
            border-radius: 12px; overflow: hidden;
        }
        @media(min-width: 768px) { .vision-cards { grid-template-columns: 1fr 1fr; } }

        .card {
            background: #0b1120; /* 极深的蓝黑背景，比纯黑更有质感 */
            padding: 3rem 2.5rem;
            position: relative;
            transition: all 0.3s ease;
        }

        .card:hover {
            background: #111a2f; /* 悬停稍微变亮 */
        }

        .card h3 { font-size: 1.25rem; margin-bottom: 1rem; color: #f1f5f9; display: flex; align-items: center; }
        .card p { font-size: 0.95rem; color: var(--text-secondary); text-align: justify; }

        .icon-box {
            width: 32px; height: 32px;
            background: rgba(255,255,255,0.05);
            border-radius: 6px;
            margin-bottom: 1.5rem;
            display: flex; align-items: center; justify-content: center;
            color: #e2e8f0; font-size: 14px;
            border: 1px solid rgba(255,255,255,0.05);
        }

        .manifesto {
            margin-top: 4rem; text-align: center; padding: 4rem 0;
            background: radial-gradient(circle at center, rgba(56, 189, 248, 0.05) 0%, transparent 70%);
        }
        .manifesto p { color: #475569; font-family: monospace; font-size: 0.9rem; }

    </style>
</head>
<body>

    <div class="container">
        
        <div class="intro-grid">
            <div class="intro-header">
                <span class="section-label">01 / About</span>
                <h2 style="color: #fff; font-size: 1.5rem;">BoHack</h2>
            </div>
            <div class="intro-content">
                <div class="badge">Build in Public</div>
                <p class="text-lead">
                    取自渤海之意，天津首个面向青年创造者的公益黑客松。立足天津，渤海起航。
                </p>
                <p class="text-muted">
                    我们承诺绝对透明。所有的活动推进与财务流程将完全公开，赞助费 100% 用于参赛者和体验者。在这场盛宴中，技术和创造本身才是唯一的主角。
                </p>
            </div>
        </div>

        <div class="vision-container">
            <span class="section-label">02 / Vision 2025</span>
            <h1 class="hero-title">撕下标签，<br>界限被打破。</h1>
            
            <div class="vision-cards">
                <div class="card">
                    <div class="icon-box">XY</div>
                    <h3>打破常规的土壤</h3>
                    <p>创新不独属于某个坐标。天津深厚的工业底蕴、活跃的高校资源和独特的港口视野，正是这座城市隐藏的创新基因。我们只需要一场火花。</p>
                </div>

                <div class="card">
                    <div class="icon-box">∞</div>
                    <h3>持续的实践</h3>
                    <p>真正的创造从来不是一次性的表演。如果现有的模式已经形成新的“墙”，那我们就创造一种新的可能——更开放、更包容、更敢于让疯狂的想法落地。</p>
                </div>
            </div>
        </div>

        <div class="manifesto">
            <p>DESIGNED FOR BUILDERS IN TIANJIN</p>
        </div>

    </div>

</body>
</html>
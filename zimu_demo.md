```
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hackathon Background Demo</title>
    <style>
        /* 全局重置 */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            background-color: #050505; /* 深色背景 */
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            overflow: hidden; /* 防止滚动条出现 */
            height: 100vh;
            width: 100vw;
            display: flex;
            justify-content: center;
            align-items: center;
            color: #fff;
        }

        /* --- 核心内容层 (前景) --- */
        .hero-section {
            position: relative;
            z-index: 10; /* 保证在最上层 */
            text-align: center;
            padding: 2rem;
            max-width: 800px;
        }

        .hero-title {
            font-size: 3rem;
            font-weight: 700;
            margin-bottom: 1.5rem;
            letter-spacing: 2px;
            /* 加上一点投影让文字更清晰 */
            text-shadow: 0 10px 30px rgba(0,0,0,0.8); 
        }

        .hero-btn {
            background: #fff;
            color: #000;
            border: none;
            padding: 1rem 3rem;
            font-size: 1.2rem;
            font-weight: 600;
            cursor: pointer;
            border-radius: 4px;
            transition: all 0.3s ease;
            text-transform: uppercase;
        }

        .hero-btn:hover {
            background: #ccc;
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(255,255,255,0.1);
        }

        /* --- 氛围遮罩层 (Vignette) --- */
        /* 这个层负责把四周压暗，让背景文字不要太抢眼 */
        .vignette-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 5; /* 在背景之上，前景之下 */
            background: radial-gradient(circle at center, transparent 30%, #050505 100%);
            pointer-events: none; /* 让鼠标可以穿透 */
        }

        /* --- 滚动背景层 --- */
        .marquee-container {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1;
            display: flex;
            flex-direction: column;
            justify-content: center;
            opacity: 0.15; /* 【关键】整体透明度，越低越高级 */
            gap: 2rem; /* 行间距 */
            transform: rotate(-5deg) scale(1.2); /* 稍微倾斜一点点，增加设计感，scale防止旋转后露出白边 */
        }

        .marquee-track {
            display: flex;
            white-space: nowrap;
            overflow: hidden;
        }

        /* 滚动文字的基础样式 */
        .marquee-text {
            font-size: 8vh; /* 根据视口高度调整字号 */
            font-weight: 900;
            text-transform: uppercase;
            /* 【关键】空心字实现 */
            color: transparent;
            -webkit-text-stroke: 1px rgba(255, 255, 255, 0.8); 
            padding-right: 2rem; /* 循环内容的间距 */
            will-change: transform;
        }

        /* 动画定义 */
        .scroll-left {
            animation: scrollLeft 40s linear infinite;
        }
        
        .scroll-right {
            animation: scrollRight 45s linear infinite;
        }

        /* 速度差异化 - 让画面不呆板 */
        .slow { animation-duration: 60s; }
        .fast { animation-duration: 35s; }

        @keyframes scrollLeft {
            0% { transform: translateX(0); }
            100% { transform: translateX(-100%); }
        }

        @keyframes scrollRight {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(0); }
        }

    </style>
</head>
<body>

    <div class="marquee-container">
        <div class="marquee-track">
            <div class="marquee-text scroll-left slow">
                Keep Builders Coding • Hackathon 2025 • No Sleep Until Launch • Create The Future • 
            </div>
            <div class="marquee-text scroll-left slow">
                Keep Builders Coding • Hackathon 2025 • No Sleep Until Launch • Create The Future • 
            </div>
        </div>

        <div class="marquee-track">
            <div class="marquee-text scroll-right fast">
                Innovation • Break The Wall • Just Ship It • Code for Good • Cyberpunk Spirit •
            </div>
            <div class="marquee-text scroll-right fast">
                Innovation • Break The Wall • Just Ship It • Code for Good • Cyberpunk Spirit •
            </div>
        </div>

        <div class="marquee-track">
            <div class="marquee-text scroll-left">
                System Overload • High Performance • 404 Not Found • Debug Life • Coffee Required •
            </div>
            <div class="marquee-text scroll-left">
                System Overload • High Performance • 404 Not Found • Debug Life • Coffee Required •
            </div>
        </div>
    </div>

    <div class="vignette-overlay"></div>

    <div class="hero-section">
        <h1 class="hero-title">准备好直面穿透<br>这面高墙了吗？</h1>
        <button class="hero-btn">立即报名</button>
    </div>

</body>
</html>
```
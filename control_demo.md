```
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>BoHack Neural Hub | Ultimate</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@300;400;500;600&display=swap" rel="stylesheet">
    
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        bg: '#030305', // 更深邃的黑蓝底
                    },
                    fontFamily: {
                        sans: ['Space Grotesk', 'sans-serif'],
                        mono: ['JetBrains Mono', 'monospace'],
                    },
                    backgroundImage: {
                        'noise': "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIj48ZmlsdGVyIGlkPSJnoiPjxmZVR1cmJ1bGVuY2UgdHlwZT0iZnJhY3RhbE5vaXNlIiBiYXNlRnJlcXVlbmN5PSIwLjY1IiBudW1PY3RhdmVzPSIzIiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsdGVyPSJ1cmwoI2cpIiBvcGFjaXR5PSIwLjAzIi8+PC9zdmc+')",
                        // V3 新增：顶部微妙的环境顶光
                        'top-light': 'radial-gradient(100% 50% at 50% 0%, rgba(56, 189, 248, 0.08) 0%, rgba(0, 0, 0, 0) 100%)',
                        // V3 新增：卡片激活时的微光
                        'card-glow': 'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.08), transparent 70%)'
                    },
                    boxShadow: {
                        // V3 核心：模拟厚玻璃边缘的高光反射
                        'glass-edge': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0,0,0,0.4)',
                        'glass-edge-hover': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.2), 0 4px 12px 0 rgba(0,0,0,0.5)',
                    },
                    animation: {
                        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                    }
                }
            }
        }
    </script>

    <style>
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        /* V3 终极玻璃态：更深的模糊，更细腻的边框 */
        .glass-premium {
            background: rgba(15, 15, 20, 0.5); /* 降低不透明度，增加通透感 */
            backdrop-filter: blur(24px) saturate(110%); /* 提高模糊和饱和度 */
            -webkit-backdrop-filter: blur(24px) saturate(110%);
            border: 1px solid rgba(255, 255, 255, 0.05);
            box-shadow: var(--tw-shadow-glass-edge);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); /* 丝滑过渡 */
        }

        /* 交互反馈：点击时更有物理感 */
        .glass-premium:active {
            transform: scale(0.99);
            background: rgba(15, 15, 20, 0.7);
        }
        
        /* 文字渐变光感 */
        .text-gradient-silver {
            background: linear-gradient(to bottom right, #ffffff, #a1a1aa);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        /* 脉冲红点动画优化 */
        @keyframes subtle-pulse {
            0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.3); }
            70% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
            100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
        .pulse-ring { animation: subtle-pulse 2.5s infinite; }
    </style>
</head>
<body class="bg-bg text-gray-300 font-sans min-h-screen relative overflow-x-hidden selection:bg-white/10">

    <div class="fixed inset-0 bg-noise pointer-events-none z-50 mix-blend-overlay opacity-40"></div>
    <div class="fixed inset-0 bg-top-light pointer-events-none z-0"></div>
    <div class="fixed -top-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none z-0"></div>
    <div class="fixed -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none z-0" style="animation-delay: 2s;"></div>


    <div class="relative z-10 max-w-md mx-auto min-h-screen flex flex-col pb-32">
        
        <header class="h-16 flex items-center justify-between px-6 pt-4">
            <div class="flex items-center gap-3 opacity-70">
                <div class="relative flex h-2 w-2">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </div>
                <span class="text-[10px] font-mono tracking-[0.2em] uppercase">System Live</span>
            </div>
            <button class="w-9 h-9 rounded-full border border-white/5 flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors glass-premium">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4 text-gray-400">
                  <path fill-rule="evenodd" d="M7.84 1.804A1 1 0 018.82 1h2.36a1 1 0 01.98.804l.331 1.652a6.993 6.993 0 011.929 1.115l1.598-.54a1 1 0 011.186.447l1.18 2.044a1 1 0 01-.205 1.251l-1.267 1.113a7.047 7.047 0 010 2.228l1.267 1.113a1 1 0 01.206 1.25l-1.18 2.045a1 1 0 01-1.187.447l-1.598-.54a6.993 6.993 0 01-1.929 1.115l-.33 1.652a1 1 0 01-.98.804H8.82a1 1 0 01-.98-.804l-.331-1.652a6.993 6.993 0 01-1.929-1.115l-1.598.54a1 1 0 01-1.186-.447l-1.18-2.044a1 1 0 01.205-1.251l1.267-1.114a7.047 7.047 0 010-2.228l-1.267-1.113a1 1 0 01-.206-1.25l1.18-2.045a1 1 0 011.187-.447l1.598.54A6.993 6.993 0 017.51 3.456l.33-1.652zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
                </svg>
            </button>
        </header>

        <main class="px-6 space-y-6 flex-1 mt-2">
            
            <div class="flex justify-between items-end py-2">
                <div>
                    <h1 class="text-3xl font-light tracking-tight text-white mb-2">Hello, <span class="font-medium text-gradient-silver">Neo</span></h1>
                    <div class="flex items-center gap-3">
                        <span class="px-2.5 py-1 rounded-md text-[10px] font-mono font-medium bg-white/[0.03] border border-white/10 text-gray-300 tracking-wider">CONTESTANT</span>
                        <span class="text-[10px] text-gray-600 font-mono">#8092-A</span>
                    </div>
                </div>
                <div class="relative w-14 h-14 p-0.5 rounded-full bg-gradient-to-b from-white/20 to-transparent">
                    <div class="w-full h-full rounded-full p-[1px] bg-bg overflow-hidden relative z-10">
                        <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=1a1a1a" class="w-full h-full rounded-full" alt="Avatar">
                    </div>
                    <div class="absolute inset-0 bg-white/20 blur-xl rounded-full z-0 opacity-30"></div>
                </div>
            </div>

            <section class="glass-premium rounded-3xl p-7 relative overflow-hidden group">
                <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
                <div class="absolute inset-0 bg-card-glow opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                <div class="relative z-10">
                    <div class="flex items-center justify-between mb-8 opacity-80">
                        <span class="text-[10px] font-mono text-gray-400 tracking-[0.2em] uppercase">Total Liquidity</span>
                        <div class="flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/20 border border-red-500/20 backdrop-blur-sm">
                            <div class="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                            <span class="text-[10px] font-mono text-red-300 tracking-wider">DDF 1.2x</span>
                        </div>
                    </div>
                    
                    <div class="flex items-baseline gap-1.5">
                        <span class="text-6xl font-normal tracking-tighter text-gradient-silver drop-shadow-2xl">1,240</span>
                        <span class="text-base font-mono text-gray-500/80 mb-1">.00 BK</span>
                    </div>
                    
                    <div class="mt-8 pt-5 border-t border-white/5 flex gap-10">
                        <div>
                            <div class="flex items-center gap-1 text-[10px] text-gray-500 font-mono mb-1 uppercase tracking-wider">
                                <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                                Frozen
                            </div>
                            <div class="text-sm font-medium text-gray-300 tracking-tight">300 BK</div>
                        </div>
                        <div>
                            <div class="flex items-center gap-1 text-[10px] text-gray-500 font-mono mb-1 uppercase tracking-wider">
                                <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
                                Yield
                            </div>
                            <div class="text-sm font-medium text-green-400/90 tracking-tight">+12.4%</div>
                        </div>
                    </div>
                </div>
            </section>

            <div class="grid grid-cols-2 gap-4">
                <button class="glass-premium col-span-2 p-5 rounded-2xl flex items-center justify-between group hover:shadow-glass-edge-hover">
                    <div class="flex items-center gap-5">
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center border border-white/10 text-white shadow-inner">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5 opacity-80">
                              <path fill-rule="evenodd" d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177 7.547 7.547 0 01-1.705-1.715.75.75 0 00-1.152-.082A9.735 9.735 0 002.286 12.963a.75.75 0 00.136 1.071 9.742 9.742 0 006.177 3.539 7.547 7.547 0 01-1.715 1.705.75.75 0 00-.082 1.152 9.735 9.735 0 006.422 3.214.75.75 0 001.071-.136 9.742 9.742 0 003.539-6.177 7.547 7.547 0 011.705 1.715.75.75 0 001.152.082 9.735 9.735 0 003.214-6.422.75.75 0 00-.136-1.071 9.742 9.742 0 00-6.177-3.539 7.547 7.547 0 011.715-1.705.75.75 0 00.082-1.152 9.735 9.735 0 00-3.214-6.422zM12 12.75a.75.75 0 100-1.5.75.75 0 000 1.5z" clip-rule="evenodd" />
                            </svg>
                        </div>
                        <div class="text-left">
                            <div class="text-[15px] font-medium text-gray-100">Ad Market</div>
                            <div class="text-[11px] text-gray-500 font-mono mt-0.5 flex items-center gap-1">
                                <span class="w-1.5 h-1.5 bg-red-500 rounded-full inline-block"></span>
                                Current: ~75 BK
                            </div>
                        </div>
                    </div>
                    <div class="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 group-hover:text-white transition-colors">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                    </div>
                </button>

                <button class="glass-premium p-5 rounded-2xl flex flex-col justify-between h-36 relative overflow-hidden group hover:shadow-glass-edge-hover">
                    <div class="absolute -right-8 -top-8 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div class="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-2 border border-blue-500/10 shadow-inner">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"/></svg>
                    </div>
                    <div class="text-left relative z-10">
                        <div class="text-sm font-medium text-gray-200">The Breaker</div>
                        <div class="text-[10px] text-gray-500 font-mono mt-1.5 tracking-wider uppercase">Status: Active</div>
                    </div>
                </button>

                <button class="glass-premium p-5 rounded-2xl flex flex-col justify-between h-36 group hover:shadow-glass-edge-hover">
                     <div class="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-300 mb-2 border border-purple-500/10 shadow-inner">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                    </div>
                    <div class="text-left">
                        <div class="text-sm font-medium text-gray-200">Portfolio</div>
                        <div class="text-[10px] text-gray-500 font-mono mt-1.5 tracking-wider uppercase">Val: 4.5k BK</div>
                    </div>
                </button>
            </div>

        </main>

        <div class="fixed bottom-8 inset-x-0 flex justify-center z-50 px-6 pointer-events-none">
            <div class="glass-premium rounded-2xl p-1.5 flex items-center gap-1 shadow-2xl pointer-events-auto ring-1 ring-white/5">
                
                <button id="scan-btn" class="bg-[#EDEDED] text-black px-5 py-3.5 rounded-xl font-medium text-[13px] flex items-center gap-2.5 hover:bg-white transition-all shadow-lg shadow-white/10 active:scale-95 tracking-wide">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10H13C17.4183 10 21 13.5817 21 18V20M3 10L9 16M3 10L9 4"/></svg>
                    <span>SCAN / PAY</span>
                </button>

                <button class="px-5 py-3.5 rounded-xl text-[13px] text-gray-400 hover:text-white hover:bg-white/10 transition-all font-medium active:scale-95 tracking-wide">
                    Receive
                </button>
            </div>
        </div>

        <div id="alert-layer" class="fixed inset-0 bg-gradient-to-b from-red-600/20 via-transparent to-red-600/10 z-40 hidden pointer-events-none mix-blend-plus-lighter"></div>

    </div>

    <script>
        const scanBtn = document.getElementById('scan-btn');
        const alertLayer = document.getElementById('alert-layer');
        let isAlert = false;

        // V3 交互：点击后的状态变化更具张力
        scanBtn.addEventListener('click', () => {
            isAlert = !isAlert;
            if(isAlert) {
                scanBtn.classList.remove('bg-[#EDEDED]', 'text-black', 'hover:bg-white', 'shadow-white/10');
                scanBtn.classList.add('bg-red-600', 'text-white', 'pulse-ring', 'shadow-red-600/30', 'border', 'border-red-400/50');
                scanBtn.innerHTML = `
                    <svg class="w-4 h-4 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>
                    <span class="tracking-widest font-bold">PULSE EVENT!</span>
                `;
                alertLayer.classList.remove('hidden');
                // 模拟触感反馈
                if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
            } else {
                scanBtn.classList.add('bg-[#EDEDED]', 'text-black', 'hover:bg-white', 'shadow-white/10');
                scanBtn.classList.remove('bg-red-600', 'text-white', 'pulse-ring', 'shadow-red-600/30', 'border', 'border-red-400/50');
                scanBtn.innerHTML = `
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10H13C17.4183 10 21 13.5817 21 18V20M3 10L9 16M3 10L9 4"/></svg>
                    <span>SCAN / PAY</span>
                `;
                alertLayer.classList.add('hidden');
            }
        });
    </script>
</body>
</html>
```
```
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BoHack Mission Control | Desktop</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@300;400;500;600&display=swap" rel="stylesheet">
    
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        bg: '#030305',
                        panel: 'rgba(20, 20, 25, 0.4)',
                    },
                    fontFamily: {
                        sans: ['Space Grotesk', 'sans-serif'],
                        mono: ['JetBrains Mono', 'monospace'],
                    },
                    backgroundImage: {
                        'noise': "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIj48ZmlsdGVyIGlkPSJnoiPjxmZVR1cmJ1bGVuY2UgdHlwZT0iZnJhY3RhbE5vaXNlIiBiYXNlRnJlcXVlbmN5PSIwLjY1IiBudW1PY3RhdmVzPSIzIiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsdGVyPSJ1cmwoI2cpIiBvcGFjaXR5PSIwLjAzIi8+PC9zdmc+')",
                        'top-light': 'radial-gradient(100% 60% at 50% 0%, rgba(56, 189, 248, 0.05) 0%, rgba(0, 0, 0, 0) 100%)',
                        'grid-pattern': 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)'
                    },
                    boxShadow: {
                        'glass-edge': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08), 0 1px 2px 0 rgba(0,0,0,0.4)',
                        'glow': '0 0 20px rgba(139, 92, 246, 0.15)',
                    },
                    animation: {
                        'pulse-slow': 'pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                        'scan': 'scan 4s linear infinite',
                    },
                    keyframes: {
                        scan: {
                            '0%': { transform: 'translateY(-100%)' },
                            '100%': { transform: 'translateY(100%)' },
                        }
                    }
                }
            }
        }
    </script>

    <style>
        .glass-panel {
            background: rgba(18, 18, 23, 0.6);
            backdrop-filter: blur(24px);
            -webkit-backdrop-filter: blur(24px);
            border: 1px solid rgba(255, 255, 255, 0.06);
            box-shadow: var(--tw-shadow-glass-edge);
        }
        
        .text-gradient-silver {
            background: linear-gradient(to bottom right, #ffffff, #94a3b8);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        /* 侧边栏激活态指示条 */
        .nav-item.active {
            background: rgba(255, 255, 255, 0.05);
            border-right: 2px solid white;
        }

        /* 脉冲红光（全屏警报） */
        .red-alert-border {
            box-shadow: inset 0 0 50px rgba(220, 38, 38, 0.5);
            border: 1px solid rgba(220, 38, 38, 0.5);
            animation: pulse-red 1s infinite;
        }
        @keyframes pulse-red {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.7; }
        }
    </style>
</head>
<body class="bg-bg text-gray-300 font-sans h-screen overflow-hidden selection:bg-white/20 flex">

    <div class="fixed inset-0 bg-noise pointer-events-none z-50 mix-blend-overlay opacity-30"></div>
    <div class="fixed inset-0 bg-top-light pointer-events-none z-0"></div>
    <div class="fixed inset-0 bg-grid-pattern bg-[length:40px_40px] opacity-10 pointer-events-none z-0"></div>

    <aside class="w-20 h-full glass-panel border-r border-white/5 flex flex-col items-center py-8 z-20 relative">
        <div class="mb-10 w-10 h-10 rounded-lg bg-gradient-to-br from-white to-gray-400 flex items-center justify-center text-black font-bold font-mono text-xl shadow-glow">
            B
        </div>

        <nav class="flex-1 space-y-6 w-full">
            <button class="nav-item active w-full h-12 flex items-center justify-center text-white transition-all group">
                <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
            </button>
            <button class="nav-item w-full h-12 flex items-center justify-center text-gray-500 hover:text-white transition-all group">
                <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
            </button>
            <button class="nav-item w-full h-12 flex items-center justify-center text-gray-500 hover:text-white transition-all group">
                <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
            </button>
        </nav>

        <button class="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center text-gray-500 hover:bg-white/5 transition mb-6">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
        </button>
    </aside>

    <main class="flex-1 flex flex-col relative z-10 p-8 h-full overflow-hidden">
        
        <header class="flex justify-between items-start mb-8">
            <div>
                <h2 class="text-sm font-mono text-gray-500 mb-1 tracking-widest uppercase">Console / Dashboard</h2>
                <h1 class="text-3xl text-white font-light tracking-tight">Neural Control Hub</h1>
            </div>
            
            <div class="flex items-center gap-4">
                <div class="px-4 py-2 glass-panel rounded-full flex items-center gap-3">
                    <div class="relative w-2 h-2">
                        <span class="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping"></span>
                        <span class="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </div>
                    <span class="text-xs font-mono text-gray-300">SYSTEM: ONLINE</span>
                    <span class="w-px h-3 bg-white/10 mx-1"></span>
                    <span class="text-xs font-mono text-gray-500">DDF: <span class="text-red-400">1.25x</span></span>
                </div>
                <div class="flex items-center gap-3 pl-4 border-l border-white/5">
                    <div class="text-right">
                        <div class="text-sm text-white font-medium">Neo_Hacker</div>
                        <div class="text-[10px] text-gray-500 font-mono">CONTESTANT</div>
                    </div>
                    <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=1a1a1a" class="w-10 h-10 rounded-full border border-white/10" alt="">
                </div>
            </div>
        </header>

        <div class="grid grid-cols-4 grid-rows-6 gap-6 flex-1 min-h-0 pb-6">
            
            <section class="col-span-2 row-span-2 glass-panel rounded-2xl p-8 relative group overflow-hidden flex flex-col justify-between">
                <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                <div class="absolute -right-20 -top-20 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl"></div>
                
                <div class="flex justify-between items-start">
                    <div>
                        <div class="text-xs font-mono text-gray-400 uppercase tracking-widest mb-2">Total Liquidity</div>
                        <div class="flex items-baseline gap-2">
                            <span class="text-7xl font-light text-gradient-silver tracking-tighter">1,240</span>
                            <span class="text-lg text-gray-600 font-mono">BK</span>
                        </div>
                    </div>
                    <button class="w-12 h-12 rounded-xl bg-white text-black flex items-center justify-center hover:scale-105 transition shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/></svg>
                    </button>
                </div>

                <div class="flex gap-12 pt-6 border-t border-white/5">
                    <div>
                        <div class="text-[10px] text-gray-500 font-mono mb-1">FROZEN ASSETS</div>
                        <div class="text-xl text-gray-300 font-medium">300 <span class="text-sm text-gray-600">BK</span></div>
                    </div>
                    <div>
                        <div class="text-[10px] text-gray-500 font-mono mb-1">PROJECT VALUATION</div>
                        <div class="text-xl text-white font-medium">4,500 <span class="text-sm text-gray-600">BK</span></div>
                    </div>
                    <div>
                        <div class="text-[10px] text-gray-500 font-mono mb-1">24H CHANGE</div>
                        <div class="text-xl text-green-400 font-medium">+12.5%</div>
                    </div>
                </div>
            </section>

            <section class="col-span-2 row-span-2 glass-panel rounded-2xl p-6 relative flex flex-col">
                <div class="flex justify-between items-center mb-4">
                    <span class="text-xs font-mono text-gray-400 uppercase tracking-widest">Market Trend</span>
                    <div class="flex gap-2">
                        <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-white/10 text-white">1H</span>
                        <span class="px-2 py-0.5 rounded text-[10px] font-mono text-gray-500 hover:text-gray-300 cursor-pointer">4H</span>
                    </div>
                </div>
                <div class="flex-1 w-full relative">
                    <svg class="w-full h-full" viewBox="0 0 400 150" preserveAspectRatio="none">
                        <line x1="0" y1="30" x2="400" y2="30" stroke="rgba(255,255,255,0.05)" stroke-width="1" stroke-dasharray="4"/>
                        <line x1="0" y1="75" x2="400" y2="75" stroke="rgba(255,255,255,0.05)" stroke-width="1" stroke-dasharray="4"/>
                        <line x1="0" y1="120" x2="400" y2="120" stroke="rgba(255,255,255,0.05)" stroke-width="1" stroke-dasharray="4"/>
                        <path d="M0,120 Q40,110 80,90 T160,85 T240,60 T320,40 L400,20" fill="none" stroke="#45A29E" stroke-width="2" vector-effect="non-scaling-stroke"/>
                        <path d="M0,120 Q40,110 80,90 T160,85 T240,60 T320,40 L400,20 V150 H0 Z" fill="url(#gradient)" opacity="0.2"/>
                        <defs>
                            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style="stop-color:#45A29E;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#45A29E;stop-opacity:0" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <div class="absolute top-[10%] right-[5%] bg-[#45A29E] text-black text-[10px] font-mono px-2 py-0.5 rounded shadow-lg transform translate-x-1/2 -translate-y-1/2">
                        CURRENT
                    </div>
                </div>
            </section>

            <section class="col-span-1 row-span-2 glass-panel rounded-2xl p-5 flex flex-col justify-between group hover:border-white/20 transition-colors">
                <div>
                    <div class="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                        <svg class="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg>
                    </div>
                    <h3 class="text-sm font-medium text-white">Ad Market</h3>
                    <p class="text-[11px] text-gray-500 mt-1">Push your team to the main screen.</p>
                </div>
                
                <div>
                    <div class="flex justify-between text-xs mb-2">
                        <span class="text-gray-500">Rate</span>
                        <span class="text-white font-mono">75 BK / 5m</span>
                    </div>
                    <div class="flex justify-between text-xs mb-4">
                        <span class="text-gray-500">Slots</span>
                        <span class="text-red-400 font-mono">Busy (2/3)</span>
                    </div>
                    <button class="w-full py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-white rounded transition">Purchase</button>
                </div>
            </section>

            <section class="col-span-1 row-span-2 glass-panel rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden">
                <div class="absolute inset-0 bg-blue-500/5 z-0"></div>
                <div class="relative z-10">
                    <div class="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4 text-blue-400">
                        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
                    </div>
                    <h3 class="text-sm font-medium text-white">The Breaker</h3>
                    <p class="text-[11px] text-gray-500 mt-1">Challenge AI Sentinel.</p>
                </div>
                <div class="relative z-10">
                    <div class="text-[10px] font-mono text-blue-300 uppercase mb-1">Status</div>
                    <div class="flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        <span class="text-sm text-white font-mono">ACTIVE</span>
                    </div>
                </div>
            </section>

            <section class="col-span-2 row-span-2 glass-panel rounded-2xl p-6 overflow-hidden flex flex-col">
                <div class="text-[10px] font-mono text-gray-500 border-b border-white/5 pb-2 mb-3 flex justify-between">
                    <span>> SYSTEM_TERMINAL</span>
                    <span>AUTO_SCROLL: ON</span>
                </div>
                <div class="font-mono text-xs space-y-2 overflow-y-auto pr-2 no-scrollbar flex-1 opacity-80">
                    <div class="flex gap-4">
                        <span class="text-gray-600">[14:30:05]</span>
                        <span class="text-green-400">INCOME</span>
                        <span class="text-gray-300">Received 200 BK from [Pulse Event]</span>
                    </div>
                    <div class="flex gap-4">
                        <span class="text-gray-600">[14:28:12]</span>
                        <span class="text-blue-400">INFO</span>
                        <span class="text-gray-300">Market DDF updated to 1.25x</span>
                    </div>
                    <div class="flex gap-4">
                        <span class="text-gray-600">[14:15:00]</span>
                        <span class="text-red-400">EXPENSE</span>
                        <span class="text-gray-300">Spent 50 BK on Ad Market (Slot A)</span>
                    </div>
                    <div class="flex gap-4">
                        <span class="text-gray-600">[14:10:22]</span>
                        <span class="text-yellow-400">WARN</span>
                        <span class="text-gray-300">Connection latency > 150ms</span>
                    </div>
                    <div class="flex gap-4 opacity-50">
                        <span class="text-gray-600">[14:00:00]</span>
                        <span class="text-gray-400">SYSTEM</span>
                        <span class="text-gray-300">Session started for user #89757</span>
                    </div>
                </div>
            </section>

            <section class="col-span-2 row-span-2 glass-panel rounded-2xl p-6">
                <div class="flex justify-between items-center mb-4">
                    <span class="text-xs font-mono text-gray-400 uppercase tracking-widest">Active Investments</span>
                    <button class="text-[10px] bg-white/5 px-2 py-1 rounded text-gray-400 hover:text-white transition">View Market</button>
                </div>
                <table class="w-full text-left">
                    <thead class="text-[10px] font-mono text-gray-600 uppercase border-b border-white/5">
                        <tr>
                            <th class="pb-2 font-normal">Project</th>
                            <th class="pb-2 font-normal">Share</th>
                            <th class="pb-2 font-normal">Valuation</th>
                            <th class="pb-2 font-normal text-right">Trend</th>
                        </tr>
                    </thead>
                    <tbody class="text-sm font-light text-gray-300">
                        <tr class="border-b border-white/5 group hover:bg-white/5 transition">
                            <td class="py-3 group-hover:text-white">Neural Link V1</td>
                            <td class="py-3 font-mono text-gray-500">12%</td>
                            <td class="py-3 font-mono">2,400 BK</td>
                            <td class="py-3 text-right text-green-400 font-mono">▲ 5.2%</td>
                        </tr>
                        <tr class="border-b border-white/5 group hover:bg-white/5 transition">
                            <td class="py-3 group-hover:text-white">Cyber Dock</td>
                            <td class="py-3 font-mono text-gray-500">5%</td>
                            <td class="py-3 font-mono">800 BK</td>
                            <td class="py-3 text-right text-red-400 font-mono">▼ 1.2%</td>
                        </tr>
                         <tr class="group hover:bg-white/5 transition">
                            <td class="py-3 group-hover:text-white">AI Breaker</td>
                            <td class="py-3 font-mono text-gray-500">8%</td>
                            <td class="py-3 font-mono">1,300 BK</td>
                            <td class="py-3 text-right text-green-400 font-mono">▲ 8.4%</td>
                        </tr>
                    </tbody>
                </table>
            </section>

        </div>
    </main>
    
    <div id="desktop-alert-layer" class="fixed inset-0 pointer-events-none z-50 hidden">
        <div class="absolute inset-0 red-alert-border"></div>
        <div class="absolute top-0 left-0 right-0 bg-red-600/20 py-2 text-center text-red-200 font-mono tracking-widest backdrop-blur-md">
            ⚠️ ALERT: PULSE EVENT TRIGGERED // 破壁者已被攻克
        </div>
    </div>

    <script>
        // 模拟交互：点击 Logo 触发红色警报
        const logo = document.querySelector('aside .w-10'); // Sidebar Logo
        const alertLayer = document.getElementById('desktop-alert-layer');
        let isAlert = false;

        logo.addEventListener('click', () => {
            isAlert = !isAlert;
            if(isAlert) {
                alertLayer.classList.remove('hidden');
                document.body.style.boxShadow = 'inset 0 0 100px rgba(220,38,38,0.2)';
            } else {
                alertLayer.classList.add('hidden');
                document.body.style.boxShadow = 'none';
            }
        });
    </script>
</body>
</html>
```
```
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BoHack Contestant Hub</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        bg: '#030305',
                        primary: '#3B82F6',
                        success: '#10B981',
                    },
                    fontFamily: {
                        sans: ['Space Grotesk', 'sans-serif'],
                        mono: ['JetBrains Mono', 'monospace'],
                    },
                    backgroundImage: {
                        'noise': "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIj48ZmlsdGVyIGlkPSJnoiPjxmZVR1cmJ1bGVuY2UgdHlwZT0iZnJhY3RhbE5vaXNlIiBiYXNlRnJlcXVlbmN5PSIwLjY1IiBudW1PY3RhdmVzPSIzIiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsdGVyPSJ1cmwoI2cpIiBvcGFjaXR5PSIwLjAzIi8+PC9zdmc+')",
                        'hologram': 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.1) 100%)',
                    },
                    boxShadow: {
                        'glass-edge': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0,0,0,0.4)',
                        'pass-glow': '0 0 30px rgba(59, 130, 246, 0.15)',
                    }
                }
            }
        }
    </script>

    <style>
        .glass-panel {
            background: rgba(18, 18, 23, 0.6);
            backdrop-filter: blur(24px);
            -webkit-backdrop-filter: blur(24px);
            border: 1px solid rgba(255, 255, 255, 0.06);
            box-shadow: var(--tw-shadow-glass-edge);
        }
        
        /* 模拟身份证的塑料挂绳孔 */
        .lanyard-slot {
            width: 60px;
            height: 8px;
            background: #1a1a20;
            border-radius: 10px;
            box-shadow: inset 0 1px 3px rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.1);
            margin: 0 auto 20px auto;
        }

        /* 二维码扫描线动画 */
        .scan-line {
            width: 100%;
            height: 2px;
            background: #3B82F6;
            box-shadow: 0 0 4px #3B82F6;
            animation: scan-qr 2.5s ease-in-out infinite;
        }

        @keyframes scan-qr {
            0% { transform: translateY(0); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(160px); opacity: 0; }
        }

        .text-silver {
            background: linear-gradient(to bottom, #fff, #9ca3af);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
    </style>
</head>
<body class="bg-bg text-gray-300 font-sans h-screen overflow-hidden flex selection:bg-primary/20">

    <div class="fixed inset-0 bg-noise pointer-events-none z-50 mix-blend-overlay opacity-30"></div>
    <div class="fixed inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(59,130,246,0.08),transparent_50%)] pointer-events-none"></div>

    <aside class="w-20 border-r border-white/5 flex flex-col items-center py-8 glass-panel z-10">
        <div class="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white font-bold font-mono mb-10 border border-white/10">B</div>
        <nav class="space-y-6 flex-1">
            <button class="p-3 rounded-xl bg-white/5 text-white border border-white/10 shadow-lg"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg></button>
            <button class="p-3 rounded-xl text-gray-500 hover:text-white hover:bg-white/5 transition"><svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg></button>
        </nav>
        <div class="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_lime]"></div>
    </aside>

    <main class="flex-1 p-8 grid grid-cols-12 gap-8 relative z-0">

        <section class="col-span-4 flex flex-col justify-center h-full">
            
            <div class="relative w-full aspect-[3/5] max-w-sm mx-auto group perspective-1000">
                <div class="absolute -inset-4 bg-primary/20 blur-3xl rounded-full opacity-50 group-hover:opacity-75 transition duration-700"></div>
                
                <div class="glass-panel w-full h-full rounded-2xl border border-white/10 shadow-pass-glow relative overflow-hidden flex flex-col p-6 transition transform hover:scale-[1.02] duration-500">
                    
                    <div class="lanyard-slot"></div>
                    
                    <div class="absolute inset-0 bg-hologram opacity-30 pointer-events-none"></div>

                    <div class="text-center mt-2 mb-6 relative z-10">
                        <div class="inline-block px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-[10px] font-mono tracking-[0.2em] mb-4 shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                            OFFICIAL CONTESTANT
                        </div>
                        <div class="w-24 h-24 mx-auto rounded-full p-1 border-2 border-white/10 bg-white/5 relative">
                            <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix" class="w-full h-full rounded-full bg-[#1a1a1a]" alt="Avatar">
                            <div class="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-[#121214] rounded-full"></div>
                        </div>
                        <h2 class="text-2xl font-medium text-white mt-4 tracking-tight">Neo_Hacker</h2>
                        <p class="text-xs text-gray-500 font-mono mt-1">ID: #8092-A</p>
                    </div>

                    <div class="flex-1 flex flex-col justify-center items-center bg-white/5 rounded-xl border border-white/5 p-4 mb-4 relative overflow-hidden">
                        <div class="w-40 h-40 bg-white p-2 rounded-lg relative">
                             <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=BoHack_Player_8092A" class="w-full h-full mix-blend-multiply opacity-90" alt="QR">
                             <div class="absolute top-0 left-0 w-full h-full overflow-hidden rounded-lg pointer-events-none">
                                <div class="scan-line"></div>
                             </div>
                        </div>
                        <p class="text-[10px] text-gray-500 font-mono mt-3 tracking-widest uppercase">Scan for Check-in & Pay</p>
                    </div>

                    <div class="border-t border-white/10 pt-4 relative z-10">
                        <div class="flex justify-between items-center">
                            <span class="text-[10px] text-gray-500 uppercase font-mono">Affiliation</span>
                            <span class="text-xs text-white font-medium">Team Neural Link</span>
                        </div>
                        <div class="flex justify-between items-center mt-2">
                            <span class="text-[10px] text-gray-500 uppercase font-mono">Access Level</span>
                            <span class="text-xs text-success font-mono">LV.3 AUTHORIZED</span>
                        </div>
                    </div>

                </div>
            </div>
            
            <div class="text-center mt-6">
                <button class="text-xs text-gray-500 hover:text-white underline underline-offset-4 decoration-white/20 hover:decoration-white transition">Download Apple Wallet Pass</button>
            </div>
        </section>


        <section class="col-span-8 flex flex-col gap-6 pt-4">
            
            <header class="flex justify-between items-end mb-2">
                <div>
                    <h1 class="text-4xl font-light text-silver mb-2 tracking-tight">Mission Control</h1>
                    <p class="text-sm text-gray-500 max-w-md">Manage your project submission, team synchronization, and hackathon resources.</p>
                </div>
                <div class="text-right">
                    <div class="text-[10px] text-gray-500 font-mono uppercase mb-1">Current Phase</div>
                    <div class="text-2xl font-mono text-primary animate-pulse">CODING_BLOCK_2</div>
                </div>
            </header>

            <div class="glass-panel rounded-2xl p-6 flex items-center justify-between relative overflow-hidden">
                <div class="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
                <div class="flex gap-8 items-center z-10">
                    <div>
                        <div class="text-[10px] text-gray-500 font-mono uppercase mb-1">Time Remaining</div>
                        <div class="text-3xl font-mono text-white tracking-widest">14:32:05</div>
                    </div>
                    <div class="h-8 w-px bg-white/10"></div>
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <div class="w-2 h-2 rounded-full bg-gray-600"></div>
                            <span class="text-xs text-gray-500">Kick-off</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_#3B82F6]"></div>
                            <span class="text-xs text-white font-medium">Development</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-2 h-2 rounded-full bg-gray-600 border border-white/10"></div>
                            <span class="text-xs text-gray-500">Submission</span>
                        </div>
                    </div>
                </div>
                <button class="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs text-white transition">
                    View Full Schedule
                </button>
            </div>

            <div class="grid grid-cols-2 gap-6 flex-1">
                
                <div class="glass-panel rounded-2xl p-6 border-t border-white/10">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-sm font-medium text-white flex items-center gap-2">
                            <svg class="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                            Project Manifest
                        </h3>
                        <span class="text-[10px] bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20">DRAFT</span>
                    </div>
                    
                    <div class="space-y-4">
                        <div class="group">
                            <label class="block text-[10px] text-gray-500 font-mono uppercase mb-1 group-focus-within:text-primary transition-colors">Project Name</label>
                            <input type="text" value="Neural Link V1" class="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors">
                        </div>
                        <div>
                            <label class="block text-[10px] text-gray-500 font-mono uppercase mb-1">Tagline</label>
                            <input type="text" value="Connecting minds through code." class="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors">
                        </div>
                         <div>
                            <label class="block text-[10px] text-gray-500 font-mono uppercase mb-1">Repository URL</label>
                            <div class="flex gap-2">
                                <input type="text" value="github.com/neo/neural-link" class="flex-1 bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-400 font-mono focus:outline-none focus:border-primary/50 transition-colors">
                                <button class="px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition text-white">
                                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <button class="w-full mt-6 py-3 bg-primary/10 border border-primary/50 text-primary rounded-lg text-sm font-medium hover:bg-primary/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 group">
                        <span>Deploy & Submit</span>
                        <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </button>
                </div>

                <div class="flex flex-col gap-6">
                    
                    <div class="glass-panel rounded-2xl p-6 flex-1">
                        <h3 class="text-sm font-medium text-white mb-4">Active Squad</h3>
                        <div class="space-y-3">
                            <div class="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/5">
                                <div class="flex items-center gap-3">
                                    <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix" class="w-8 h-8 rounded-full bg-black" alt="">
                                    <div class="text-sm text-gray-200">Neo_Hacker <span class="text-xs text-gray-600">(You)</span></div>
                                </div>
                                <span class="text-[10px] text-green-400 font-mono">LEADER</span>
                            </div>
                             <div class="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/5 transition">
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs text-gray-400 border border-white/10">+</div>
                                    <div class="text-sm text-gray-400 italic">Invite Teammate</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="glass-panel rounded-2xl p-6">
                        <h3 class="text-sm font-medium text-white mb-4">Field Resources</h3>
                        <div class="grid grid-cols-2 gap-3">
                            <div class="bg-black/30 p-3 rounded-lg border border-white/5">
                                <div class="text-[10px] text-gray-500 font-mono uppercase">Wi-Fi SSID</div>
                                <div class="text-xs text-white font-mono mt-1">BoHack_Secure</div>
                            </div>
                             <div class="bg-black/30 p-3 rounded-lg border border-white/5">
                                <div class="text-[10px] text-gray-500 font-mono uppercase">Password</div>
                                <div class="text-xs text-primary font-mono mt-1 cursor-pointer hover:underline">Click2Reveal</div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

        </section>

    </main>

</body>
</html>
```
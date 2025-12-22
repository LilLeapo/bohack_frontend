```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Team Center - BoHack</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        /* 核心样式复刻 */
        body {
            background-color: #030305;
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        
        /* 磨砂玻璃高级质感 */
        .glass-premium {
            background: rgba(15, 15, 20, 0.6);
            backdrop-filter: blur(24px) saturate(110%);
            -webkit-backdrop-filter: blur(24px) saturate(110%);
        }

        /* 动画定义 */
        @keyframes pulse-slow {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
        .animate-pulse-slow {
            animation: pulse-slow 8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        /* 选中文字颜色 */
        ::selection {
            background: rgba(255, 255, 255, 0.1);
            color: white;
        }

        /* 自定义滚动条 */
        ::-webkit-scrollbar {
            width: 8px;
        }
        ::-webkit-scrollbar-track {
            background: #030305;
        }
        ::-webkit-scrollbar-thumb {
            background: #333;
            border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #555;
        }
    </style>
</head>
<body class="min-h-screen text-gray-300 relative overflow-x-hidden">

    <div class="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIj48ZmlsdGVyIGlkPSJnaSI+PGZlVHVyYnVsZW5jZSB0eXBlPSJmcmFjdGFsTm9pc2UiIGJhc2VGcmVxdWVuY3k9IjAuNjUiIG51bU9jdGF2ZXM9IjMiIHN0aXRjaFRpbGVzPSJzdGl0Y2giLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjZykiIG9wYWNpdHk9IjAuMDMiLz48L3N2Zz4=')] pointer-events-none z-50 mix-blend-overlay opacity-40"></div>
    <div class="fixed inset-0 bg-[radial-gradient(100%_50%_at_50%_0%,rgba(56,189,248,0.08)_0%,rgba(0,0,0,0)_100%)] pointer-events-none z-0"></div>
    <div class="fixed -top-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none z-0"></div>
    <div class="fixed -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] animate-pulse-slow pointer-events-none z-0" style="animation-delay: 2s"></div>

    <div class="fixed top-4 right-4 z-[100]">
        <button onclick="toggleView()" class="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-xs font-mono hover:bg-white/20 transition">
            切换视图 (未组队/已组队)
        </button>
    </div>

    <div class="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-7xl">
        
        <header class="mb-8 md:mb-12">
            <div class="flex items-center gap-3 mb-4 opacity-70">
                <div class="relative flex h-2 w-2">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </div>
                <span class="text-[10px] font-mono tracking-[0.2em] uppercase">Team Operations</span>
            </div>
            <h1 class="text-4xl md:text-5xl font-light tracking-tight text-white mb-3">
                团队协作 <span class="font-medium bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent">Squad</span>
            </h1>
            <p class="text-sm md:text-base text-gray-400 max-w-2xl">
                寻找志同道合的队友，或者创建属于你的传奇队伍
            </p>
        </header>

        <div id="no-team-view" class="hidden">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-16">
                
                <div class="glass-premium rounded-3xl p-8 border border-white/10 relative overflow-hidden group hover:border-blue-500/30 transition-all duration-500">
                    <div class="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    <div class="relative z-10">
                        <div class="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform duration-300">
                            <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                        <h2 class="text-2xl text-white font-medium mb-2">创建新队伍</h2>
                        <p class="text-sm text-gray-400 mb-8 leading-relaxed">
                            成为队长 (Leader)，自定义团队名称，招募队友并管理项目提交。适合已有 idea 或想主导项目的选手。
                        </p>
                        
                        <div class="space-y-4">
                            <div>
                                <label class="block text-[10px] text-gray-500 font-mono uppercase mb-2">Team Name</label>
                                <input type="text" placeholder="e.g. Neural Ninjas" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all">
                            </div>
                            <button class="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2">
                                <span>初始化团队</span>
                                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="glass-premium rounded-3xl p-8 border border-white/10 relative overflow-hidden group hover:border-purple-500/30 transition-all duration-500">
                    <div class="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    <div class="relative z-10">
                        <div class="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform duration-300">
                            <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <h2 class="text-2xl text-white font-medium mb-2">加入队伍</h2>
                        <p class="text-sm text-gray-400 mb-8 leading-relaxed">
                            输入队长分享的 6 位邀请码加入现有团队。你需要与其他队友协作完成项目。
                        </p>

                        <div class="space-y-4">
                            <div>
                                <label class="block text-[10px] text-gray-500 font-mono uppercase mb-2">Invitation Code</label>
                                <div class="flex gap-2">
                                    <input type="text" placeholder="000-000" class="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-mono text-center tracking-widest focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all uppercase">
                                </div>
                            </div>
                            <button class="w-full py-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 group">
                                <span>验证并加入</span>
                                <svg class="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div id="has-team-view">
            <div class="glass-premium rounded-2xl p-6 md:p-8 border border-white/10 mb-8 relative overflow-hidden">
                <div class="absolute top-0 right-0 p-4 opacity-20">
                    <svg class="w-32 h-32 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0L1.75 6.05V18.15L12 24.2L22.25 18.15V6.05L12 0ZM12 2.3L20.25 7.15V17.05L12 21.9L3.75 17.05V7.15L12 2.3Z"/></svg>
                </div>
                <div class="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div class="flex items-center gap-3 mb-2">
                            <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-green-500/10 text-green-400 border border-green-500/20">READY TO CODE</span>
                            <span class="text-[10px] font-mono text-gray-500">EST. 2025</span>
                        </div>
                        <h2 class="text-3xl md:text-4xl text-white font-medium tracking-tight mb-2">Neural Link V1</h2>
                        <div class="flex items-center gap-4 text-sm font-mono text-gray-400">
                            <span class="flex items-center gap-2">
                                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                                3/4 Members
                            </span>
                            <span class="w-1 h-1 rounded-full bg-gray-600"></span>
                            <span class="flex items-center gap-2 cursor-pointer hover:text-white transition" onclick="copyCode()">
                                <span>Code: <span class="text-white">BH-9X2Y</span></span>
                                <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                            </span>
                        </div>
                    </div>
                    <div class="flex gap-3">
                         <button class="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs hover:bg-red-500/20 transition">退出队伍</button>
                         <button class="px-4 py-2 bg-white/5 border border-white/10 text-white rounded-lg text-xs hover:bg-white/10 transition">编辑信息</button>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
                
                <div class="lg:col-span-5 space-y-6">
                    <div class="glass-premium rounded-2xl p-6 border border-white/10 h-full">
                        <div class="flex items-center justify-between mb-6">
                            <h3 class="text-lg font-medium text-white">团队成员</h3>
                            <button class="text-xs text-blue-400 hover:text-blue-300 transition">+ 邀请</button>
                        </div>
                        
                        <div class="space-y-4">
                            <div class="flex items-center justify-between p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
                                <div class="flex items-center gap-3">
                                    <div class="relative">
                                        <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 p-[1px]">
                                            <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Leader" class="w-full h-full rounded-full bg-black" alt="avatar">
                                        </div>
                                        <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-black rounded-full flex items-center justify-center">
                                            <div class="w-2.5 h-2.5 bg-green-500 rounded-full border border-black"></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div class="text-sm text-white font-medium">Zhong Zhenyi <span class="text-xs text-gray-500 font-normal">(You)</span></div>
                                        <div class="text-[10px] text-blue-400 font-mono mt-0.5">LEADER · FULLSTACK</div>
                                    </div>
                                </div>
                                <div class="text-xs text-gray-500">
                                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"/></svg>
                                </div>
                            </div>

                            <div class="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition group">
                                <div class="flex items-center gap-3">
                                    <div class="relative">
                                        <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Alex" class="w-10 h-10 rounded-full bg-gray-800" alt="avatar">
                                        <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-black rounded-full flex items-center justify-center">
                                            <div class="w-2.5 h-2.5 bg-green-500 rounded-full border border-black"></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div class="text-sm text-gray-200">Alex Chen</div>
                                        <div class="text-[10px] text-gray-500 font-mono mt-0.5">MEMBER · UI/UX</div>
                                    </div>
                                </div>
                                <button class="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:bg-red-500/10 p-1.5 rounded transition">
                                    移除
                                </button>
                            </div>

                            <div class="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition group">
                                <div class="flex items-center gap-3">
                                    <div class="relative">
                                        <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Sarah" class="w-10 h-10 rounded-full bg-gray-800" alt="avatar">
                                        <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-black rounded-full flex items-center justify-center">
                                            <div class="w-2.5 h-2.5 bg-gray-500 rounded-full border border-black"></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div class="text-sm text-gray-200">Sarah Wu</div>
                                        <div class="text-[10px] text-gray-500 font-mono mt-0.5">MEMBER · BACKEND</div>
                                    </div>
                                </div>
                                <button class="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:bg-red-500/10 p-1.5 rounded transition">
                                    移除
                                </button>
                            </div>

                            <div class="border border-dashed border-white/10 rounded-xl p-3 flex items-center justify-center gap-2 text-gray-600 hover:text-gray-400 hover:border-white/20 transition cursor-pointer h-16">
                                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                                <span class="text-xs">等待队友加入...</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="lg:col-span-7 space-y-6">
                    
                    <div class="glass-premium rounded-2xl p-6 border border-white/10">
                         <div class="flex justify-between items-center mb-6">
                            <h3 class="text-lg font-medium text-white flex items-center gap-2">
                                <svg class="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
                                项目提交
                            </h3>
                            <span class="text-[10px] bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded border border-yellow-500/20">DRAFT SAVED</span>
                        </div>

                        <div class="space-y-5">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-[10px] text-gray-500 font-mono uppercase mb-2">Project Name</label>
                                    <input type="text" value="Neural Link V1" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors">
                                </div>
                                <div>
                                    <label class="block text-[10px] text-gray-500 font-mono uppercase mb-2">Track (赛道)</label>
                                    <select class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors appearance-none">
                                        <option>AI & LLM Application</option>
                                        <option>Web3 & Blockchain</option>
                                        <option>Smart City</option>
                                        <option>Open Innovation</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label class="block text-[10px] text-gray-500 font-mono uppercase mb-2">Description</label>
                                <textarea rows="3" class="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors resize-none">Connecting minds through code. An innovative approach to brain-computer interfaces using lightweight EEG headsets and WebBluetooth API.</textarea>
                            </div>

                            <div class="h-px w-full bg-white/5"></div>

                            <div class="space-y-4">
                                <div>
                                    <label class="block text-[10px] text-gray-500 font-mono uppercase mb-2">Repository URL (GitHub/GitLab)</label>
                                    <div class="flex gap-2">
                                        <div class="flex items-center justify-center w-12 bg-white/5 border border-white/10 rounded-xl text-gray-400">
                                            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
                                        </div>
                                        <input type="text" value="github.com/neo/neural-link" class="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-400 font-mono focus:outline-none focus:border-blue-500/50 transition-colors">
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-[10px] text-gray-500 font-mono uppercase mb-2">Deployment / Demo URL</label>
                                    <div class="flex gap-2">
                                        <div class="flex items-center justify-center w-12 bg-white/5 border border-white/10 rounded-xl text-gray-400">
                                            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                                        </div>
                                        <input type="text" value="https://neural-link-demo.vercel.app" class="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-blue-400 font-mono focus:outline-none focus:border-blue-500/50 transition-colors">
                                    </div>
                                </div>
                            </div>

                            <div class="pt-4 flex items-center justify-end gap-3">
                                <button class="px-5 py-3 text-sm text-gray-400 hover:text-white transition">保存草稿</button>
                                <button class="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-xl text-sm font-medium transition-all shadow-lg shadow-blue-900/20 flex items-center gap-2 group">
                                    <span>最终提交</span>
                                    <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="glass-premium rounded-2xl p-6 border border-white/10 opacity-75">
                         <div class="flex justify-between items-center mb-4">
                            <h3 class="text-sm font-medium text-white">Repository Activity</h3>
                            <span class="text-[10px] font-mono text-green-400 flex items-center gap-1">
                                <span class="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                SYNCED
                            </span>
                        </div>
                        <div class="space-y-3">
                            <div class="flex items-center gap-3 text-xs font-mono text-gray-500">
                                <span class="text-gray-400">c4f2a1</span>
                                <span>feat: implemented websocket connection</span>
                                <span class="ml-auto">2m ago</span>
                            </div>
                            <div class="flex items-center gap-3 text-xs font-mono text-gray-500">
                                <span class="text-gray-400">8b19d2</span>
                                <span>fix: memory leak in data buffer</span>
                                <span class="ml-auto">1h ago</span>
                            </div>
                            <div class="flex items-center gap-3 text-xs font-mono text-gray-500">
                                <span class="text-gray-400">92ca1f</span>
                                <span>init: project structure setup</span>
                                <span class="ml-auto">4h ago</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>

    </div>

    <script>
        // 默认为已组队状态，方便查看详情
        let hasTeam = true; 

        function toggleView() {
            hasTeam = !hasTeam;
            const noTeamView = document.getElementById('no-team-view');
            const hasTeamView = document.getElementById('has-team-view');

            if (hasTeam) {
                noTeamView.classList.add('hidden');
                hasTeamView.classList.remove('hidden');
            } else {
                hasTeamView.classList.add('hidden');
                noTeamView.classList.remove('hidden');
            }
        }

        // 初始化
        toggleView(); // 重置一次状态以确保正确显示
        
        // 模拟复制
        function copyCode() {
            alert("Invite Code Copied: BH-9X2Y");
        }
    </script>
</body>
</html>
```


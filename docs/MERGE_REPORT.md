# 分支合并报告 - ads / live-red-pocket / live-dashboard

> 生成时间: 2025-01-21
> 合并分支: `merge-features`
> 目标分支: `main`

---

## 📋 合并概述

本次合并将以下三个功能分支整合到一起：

| 分支名 | 主要功能 | 新增文件 |
|--------|----------|----------|
| `ads` | 广告系统 | `adService.ts`, `BuyAdModal.tsx`, `LiveAdSection.tsx`, `ad.ts` |
| `live-red-pocket` | 红包功能 | `RedPacketWidget.tsx`, `redPacketService.ts`, `redPacket.ts` |
| `live-dashboard` | 看板增强 + 数据校验 | URL校验函数、数据验证增强 |

---

## ✅ 已完成的工作

### 1. 分支合并

- ✅ 合并 `origin/ads` 分支 - 广告购买、展示、轮播功能
- ✅ 合并 `origin/live-red-pocket` 分支 - 红包检查、领取功能
- ✅ 合并 `origin/live-dashboard` 分支 - 数据校验增强

### 2. 冲突解决

主要冲突文件 `DashboardLivePage.tsx` 已手动合并，整合了：
- 广告功能 (`adService` + `Advertisement`)
- 红包组件 (`RedPacketWidget`)
- URL校验函数 (`isValidUrl`, `getSafeImageUrl`)
- 数据验证逻辑

### 3. 类型修复

- 修复 `LiveAdSection.tsx` 中字段名不一致的问题
  - `content_image_url` → `imageUrl`
  - `content_text` → `title`
  - `link_url` → `linkUrl`

### 4. 构建验证

- ✅ TypeScript 编译通过
- ✅ Vite 生产构建成功
- ✅ 开发服务器启动正常
- ✅ 页面路由和权限控制正常

---

## 🔧 后续需要调整的内容

根据后端重构文档 (`API_DOCUMENTATION(1).md`, `FRONTEND_WALLET_REFACTOR_REPORT.md`)，以下内容需要后续调整：

### 高优先级

#### 1. 排行榜 API 响应格式适配
**当前状态**: 使用 `RankItem { user_id, username, score, avatar }`
**后端文档**: 排行榜返回 `{ rank, name, value, trend }`

```typescript
// 需要更新的接口响应处理
interface RankItem {
  rank: number;        // 后端返回排名
  name: string;        // 团队名称（非用户名）
  avatar: string;
  value: number;       // BK总资产 或 投资回报率
  trend: "up" | "down" | "stable";
}
```

**调整建议**: 
- 更新 `DashboardLivePage.tsx` 中的 `RankItem` 接口
- 排行榜显示的是**团队**数据，不是用户数据

#### 2. 时间轴 API 适配
**当前状态**: 请求 `TimelineEvent[]` 列表
**后端文档**: 返回 `{ current_server_time, current_phase, next_phase }`

```typescript
// 后端实际返回格式
interface TimelineResponse {
  current_server_time: number;
  current_phase: TimelinePhase | null;
  next_phase: { name: string; start_time: number } | null;
}
```

**调整建议**:
- `fetchTimelineEvents` 应该改为 `fetchPhaseData`
- 使用 `PhaseData` 接口而非 `TimelineEvent[]`

#### 3. 广告 API 路径
**当前状态**: `/game/advertisements/current`
**后端文档**: `/api/v1/game/advertisements/current`

**调整建议**: 检查 `adService.ts` 中的 API 路径前缀是否正确

### 中优先级

#### 4. 钱包系统集成
根据 `FRONTEND_WALLET_REFACTOR_REPORT.md`，需要新增：

- **钱包总览页面**
  - 显示用户 BK 余额（`users.bk_balance`）
  - 显示团队 BK 余额（`teams.total_bk_balance`）

- **团队资金管理**
  - 用户→团队转账: `POST /api/transfer/user-to-team`
  - 团队→用户转账: `POST /api/transfer/team-to-user`（仅队长）

- **流水查询**
  - `GET /api/transfer/history?scope=user|team`

#### 5. 新增 API 服务
```typescript
// 建议新增 src/lib/api/transferService.ts
export const transferService = {
  userToTeam: (data: { team_id: number; amount: number; client_txn_id: string; memo?: string }) => 
    apiClient.post('/api/transfer/user-to-team', data),
    
  teamToUser: (data: { team_id: number; to_uid: number; amount: number; client_txn_id: string; memo?: string }) =>
    apiClient.post('/api/transfer/team-to-user', data),
    
  getHistory: (params: { scope: 'user' | 'team'; page?: number; size?: number }) =>
    apiClient.get('/api/transfer/history', { params }),
};
```

### 低优先级

#### 6. 数据验证增强
- 排行榜数据校验使用正确的字段名
- 时间轴数据校验
- 广告数据 URL 安全处理

---

## 📁 新增/修改的关键文件

### 新增文件
```
src/components/auth/AdminRoute.tsx          # 管理员路由保护
src/components/dashboard/RedPacketWidget.tsx # 红包组件
src/components/sections/BuyAdModal.tsx       # 广告购买弹窗
src/components/sections/LiveAdSection.tsx    # 首页广告展示
src/lib/api/adService.ts                    # 广告 API 服务
src/lib/api/redPacketService.ts             # 红包 API 服务
src/lib/api/adminService.ts                 # 管理员 API 服务
src/lib/api/tarotService.ts                 # 塔罗牌 API 服务
src/pages/DashboardLivePage.tsx             # 活动看板页面
src/pages/TarotPage.tsx                     # 塔罗牌游戏页面
src/pages/TarotPage.css                     # 塔罗牌样式
src/types/ad.ts                             # 广告类型定义
src/types/redPacket.ts                      # 红包类型定义
src/types/tarot.ts                          # 塔罗牌类型定义
```

### 修改文件
```
src/routes/AppRoutes.tsx                    # 新增路由 /live, /tarot
src/pages/dashboard/DashboardProjectPage.tsx # 集成广告购买
src/pages/dashboard/DashboardProfilePage.tsx # UI调整
src/stores/authStore.ts                     # 新增管理员状态
```

---

## 🚀 部署前检查清单

- [ ] 确认后端 API 已部署最新版本
- [ ] 验证 API 响应格式与前端期望一致
- [ ] 测试管理员登录后的页面访问
- [ ] 测试红包领取功能（需要后端创建红包活动）
- [ ] 测试广告购买功能（需要后端配置广告系统）
- [ ] 测试塔罗牌抽卡功能

---

## 📝 Git 提交历史

```
2f1ece5 fix: 修复LiveAdSection组件的字段名与类型定义不一致的问题
2265f03 merge: 合并live-dashboard分支 - 添加URL校验和数据验证增强
8221819 merge: 合并ads和live-red-pocket分支 - 集成广告功能和红包功能
8a51108 Merge remote-tracking branch 'origin/ads' into merge-features
```

---

## 🔍 API 对接差异对照表

| 功能 | 前端当前实现 | 后端文档规范 | 需要调整 |
|------|-------------|-------------|---------|
| 排行榜 | `/public/rankings` | `/api/public/rankings` | ⚠️ 检查 |
| 时间轴 | `/public/timeline/current` | `/api/public/timeline/current` | ⚠️ 检查 |
| 广告列表 | `/game/advertisements/current` | `/api/v1/game/advertisements/current` | ⚠️ 检查 |
| 红包检查 | `/api/v1/game/red-packet/check` | ✅ 一致 | - |
| 红包领取 | `/api/v1/game/red-packet/claim` | ✅ 一致 | - |
| 塔罗配置 | `/tarot/config` | ✅ 一致 | - |
| 塔罗抽卡 | `/tarot/draw` | ✅ 一致 | - |

---

**文档维护者**: AI Assistant  
**最后更新**: 2025-01-21


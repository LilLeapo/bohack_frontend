## 目标

前端以“**用户钱包（users.bk_balance）+ 团队钱包（teams.total_bk_balance）+ 系统金库（UID=899733）**”为唯一口径，完成钱包相关页面/流程重构。

本报告只讲前端需要怎么接、怎么展示、怎么做交互与错误处理。

---

## 核心概念（前端必须统一的口径）

- **用户钱包**：个人资产，字段 `users.bk_balance`（所有个人玩法：签到/红包/塔罗/P2P 都走它）
- **团队钱包**：团队资产，字段 `teams.total_bk_balance`（团队消费、团队排行榜走它）
- **系统金库**：特殊用户 UID=899733 的 `users.bk_balance`（仅管理员侧可管理，前端只感知“系统发放”）
- **队长**：`teams.leader_uid`（决定谁能从团队钱包转出）

---

## 你需要改/新增的前端页面与模块

### 1) 钱包总览（建议新增/重构）

展示两个余额：
- **我的BK余额（用户钱包）**：来自塔罗配置接口 `GET /tarot/config` 的 `userBalance`（最快复用现有接口）
- **团队BK余额（团队钱包）**：建议新增一个“我的团队信息”接口（当前后端暂未提供单独接口），短期可通过：
  - 调 `GET /api/v1/game/teams` 拉全量列表再筛自己的 team_id（不推荐但能跑）
  - 或由管理后台接口/后端后续补一个 `GET /api/v1/game/teams/me`

同时展示：
- 我是否加入团队（`team_id` 是否为空）
- 我是否队长（把团队的 `leader_uid` 与我自己的 uid 对比）

### 2) 团队资金管理（核心新增）

新增两种操作：

#### A. 用户 → 团队（充值/出资）
- 接口：`POST /api/transfer/user-to-team`
- 场景：团队成员把个人BK转入团队资金池
- 前端校验：
  - 必须已加入团队
  - amount > 0
  - `client_txn_id`：前端生成（建议：`team_deposit_${uid}_${Date.now()}`）
- 成功后更新：
  - 用户余额（user_balance）
  - 团队余额（team_balance）

#### B. 团队 → 用户（队长发放/报销）
- 接口：`POST /api/transfer/team-to-user`
- 场景：队长从团队资金池发钱给成员（报销/分红/奖励）
- 前端校验：
  - 必须队长
  - 接收方必须为团队成员（UI 只允许从成员列表里选择）
  - amount > 0
  - `client_txn_id`：前端生成（建议：`team_withdraw_${team_id}_${Date.now()}`）
- 成功后更新：
  - 接收方用户余额（user_balance：返回的是接收方余额）
  - 团队余额（team_balance）

### 3) “合并资产到团队”保留但降级为“高级/危险操作”

- 现状：`POST /api/v1/game/teams/merge-assets` 会清零所有成员个人钱包并转入团队钱包
- 建议前端：
  - UI 放在二级入口（例如“高级操作”）
  - 明确危险提示：**不可逆、会清零所有成员个人余额**
  - 增加二次确认（输入团队名/输入“确认合并”）

---

## 错误处理（前端最小兼容策略）

后端有两类错误来源：
- **统一 err(code/message)**：业务错误（如 40011 未加入团队、40201 余额不足）
- **HTTPException detail**：转账服务可能返回英文 detail（如 Insufficient balance / Only team leader…）

建议前端统一处理：
- 优先显示 `message`
- 否则显示 `detail`
- 再否则兜底“操作失败”

---

## 推荐的前端交互流程（最短闭环）

1. 登录后进入“钱包”页
2. 拉 `GET /tarot/config` 显示个人BK余额
3. 若用户已加入团队：
   - 显示团队余额、队长信息、成员列表
   - 显示“向团队转账”
   - 若用户是队长，显示“团队转账给成员”

---

## 需要后端配合的（可选优化，但不影响你先改前端）

- 增加 `GET /api/v1/game/teams/me`：返回我的团队信息（含 `team_balance/leader_uid/members`）
- 增加 `GET /api/transfer/history`：查询我的钱包流水（用户/团队维度）



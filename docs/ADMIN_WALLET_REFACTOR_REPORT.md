## 目标

管理后台以“**用户钱包（users.bk_balance）+ 团队钱包（teams.total_bk_balance）+ 系统金库（UID=899733）**”为唯一口径，完成运营与管控功能。

本报告聚焦后台需要做的页面、权限与操作流程。

---

## 管理员要理解的三种资金动作

### 1) 系统金库相关（运营资金池）
- **查询金库余额**：`GET /admin/game/treasury/balance`
- **向金库充值**：`POST /admin/game/treasury/deposit`
  - 这是“凭空创造BK”，会影响全局流通量

### 2) 发放到用户（个人钱包增加）
- **管理员发放BK**：`POST /admin/game/bk/issue`
  - 建议作为通用“奖励/纠错”入口

### 3) 团队资产相关（团队钱包）
团队钱包的日常管理应通过：
- **用户→团队转账**（成员出资）
- **团队→用户转账**（队长发放/报销）

管理后台通常不直接“改团队余额”，而是：
- 给团队成员发 BK（成员再转入团队）
- 或提供“队长代操作/代确认”工具（可选）

---

## 后台页面建议

### A. 钱包监控总览（建议新增）
- 全局指标：
  - 系统金库余额
  - 总流通量（`GlobalState.circulating_bk`）
- Top榜：
  - 团队财富榜（按 `teams.total_bk_balance`）
  - 个人财富榜（按 `users.bk_balance`，可用公共接口或直接后台查询）

### B. 用户钱包管理
核心能力：
- 查询用户列表（已有）
- 查看用户详情（建议加：显示 `bk_balance`）
- 管理员发放 BK（已有 `bk/issue`）
- 管理员为用户签到（已有 `/admin/users/{uid}/check-in`）

### C. 团队管理（已有列表建议补充字段）
建议在团队列表页显示：
- `team_id / team_name / leader_uid / total_bk_balance / 成员数`
- 快捷操作：
  - “复制队长UID”
  - “查看成员列表”
  - “查看团队流水”（如果后续加 history 接口）

### D. 资金流水审计（建议新增，基于 transactions 表）
你们现在 `transactions` 表包含：
- `from_uid / to_uid / team_id / amount / type / description / client_txn_id / status / created_at`

建议后台提供筛选：
- 按 team_id
- 按 uid（from 或 to）
- 按 type（CHECKIN / red_packet / TEAM_DEPOSIT / TEAM_WITHDRAW / spend_ad / merge / TRANSFER 等）
- 按时间范围

---

## 权限规则（后台需要解释给运营/客服的口径）

- **团队→用户转账**：仅队长可操作（leader_uid）
- **用户→团队转账**：团队成员自愿出资
- **合并资产（merge-assets）**：强操作，会清零所有成员个人钱包；目前仅 contestant 且必须是该团队成员可触发

---

## 常见运营场景与推荐做法

### 场景 1：给某队“补贴团队资金”
推荐：
1) 管理员对队长或指定成员 `bk/issue` 发 BK 到个人钱包
2) 由队长/成员通过 `user-to-team` 转入团队钱包

原因：可审计、权限清晰、不会绕开队长/团队治理。

### 场景 2：队长需要给成员报销
队长用 `team-to-user` 转账即可，后台只做引导与审计。

### 场景 3：误操作纠错
优先用管理员发放/扣回（目前只实现发放；扣回可后续加“管理员扣款”能力或通过“负向转账”不允许）

---

## 后续可选增强（不影响你先更新后台）

- 增加后台专用接口：
  - `GET /admin/transactions`（带筛选参数）
  - `GET /admin/teams/{team_id}`（含成员 + 余额 + 最近流水）
  - `POST /admin/teams/{team_id}/grant`（管理员给团队成员发放并自动转入团队：需要谨慎设计权限与审计）



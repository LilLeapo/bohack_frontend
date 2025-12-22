# 团队管理 API 文档

## 概述

团队管理系统允许参赛者创建团队、加入团队、管理团队资产。每个团队有独立的财务账户和项目管理功能。

### 基础信息

- **Base URL**: `http://localhost:8000`
- **API 前缀**: `/api/v1/game/teams`
- **认证方式**: Bearer Token (JWT)

---

## 数据模型

### Team 团队

```json
{
  "team_id": 1,
  "team_name": "创新团队",
  "leader_uid": 100001,
  "total_bk_balance": 1000.50,
  "current_valuation": 5000.00,
  "total_shares": 1000,
  "created_at": "2024-12-16T10:00:00"
}
```

### 字段说明

- `team_id`: 团队 ID（自增主键）
- `team_name`: 团队名称（唯一）
- `leader_uid`: 队长用户 ID
- `total_bk_balance`: 团队 BK 余额
- `current_valuation`: 当前估值
- `total_shares`: 总股份数
- `created_at`: 创建时间

---

## API 接口

### 1. 创建团队

创建一个新团队，创建者自动成为队长。

**接口**: `POST /api/v1/game/teams`

**权限**: 参赛者（contestant）

**请求头**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**:
```json
{
  "team_name": "创新团队"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "message": "OK",
  "data": {
    "team_id": 1,
    "team_name": "创新团队"
  }
}
```

**错误响应**:

- **403 Forbidden** - 只有参赛者可以创建团队
```json
{
  "code": 40301,
  "message": "只有参赛者可以创建团队"
}
```

- **422 Unprocessable Entity** - 团队名称为空
```json
{
  "code": 42201,
  "message": "team_name 不能为空"
}
```

- **409 Conflict** - 团队名称已存在
```json
{
  "code": 40901,
  "message": "团队已存在"
}
```

**示例**:
```bash
curl -X POST "http://localhost:8000/api/v1/game/teams" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "team_name": "创新团队"
  }'
```

**说明**:
- 创建团队时会自动创建一个初始项目 "Team Init Project"
- 创建者的 `team_id` 不会自动设置，需要调用加入团队接口

---

### 2. 加入团队

将当前用户加入指定团队。

**接口**: `POST /api/v1/game/teams/{team_id}/join`

**权限**: 参赛者（contestant）

**路径参数**:
- `team_id`: 团队 ID

**请求头**:
```
Authorization: Bearer <token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "message": "OK",
  "data": {
    "joined": true,
    "team_id": 1
  }
}
```

**错误响应**:

- **403 Forbidden** - 只有参赛者可以加入团队
```json
{
  "code": 40302,
  "message": "只有参赛者可以加入团队"
}
```

- **404 Not Found** - 团队不存在
```json
{
  "code": 40402,
  "message": "团队不存在"
}
```

- **403 Forbidden** - 团队队长不是参赛者
```json
{
  "code": 40303,
  "message": "该团队的队长不是参赛者，无法加入"
}
```

**示例**:
```bash
curl -X POST "http://localhost:8000/api/v1/game/teams/1/join" \
  -H "Authorization: Bearer <token>"
```

**说明**:
- 用户可以重复加入同一个团队（会更新 team_id）
- 加入团队后，用户的 `team_id` 字段会被更新

---

### 3. 查询所有团队

获取所有团队列表及其成员信息。

**接口**: `GET /api/v1/game/teams`

**权限**: 无需认证（公开接口）

**成功响应** (200):
```json
{
  "code": 0,
  "message": "OK",
  "data": [
    {
      "team_id": 1,
      "team_name": "创新团队",
      "leader_name": "张三",
      "current_valuation": 5000.0,
      "members": [
        {
          "uid": 100001,
          "username": "张三",
          "role": "contestant",
          "bk_balance": 50.0
        },
        {
          "uid": 100002,
          "username": "李四",
          "role": "contestant",
          "bk_balance": 30.0
        }
      ]
    },
    {
      "team_id": 2,
      "team_name": "技术团队",
      "leader_name": "王五",
      "current_valuation": 3000.0,
      "members": [
        {
          "uid": 100003,
          "username": "王五",
          "role": "contestant",
          "bk_balance": 100.0
        }
      ]
    }
  ]
}
```

**示例**:
```bash
curl -X GET "http://localhost:8000/api/v1/game/teams"
```

**说明**:
- 返回所有团队的详细信息
- 包含每个团队的成员列表
- 显示每个成员的个人 BK 余额
- 不包含团队的 `total_bk_balance`（团队余额）

---

### 4. 合并资产到团队

将团队所有成员的个人 BK 余额合并到团队账户。

**接口**: `POST /api/v1/game/teams/merge-assets`

**权限**: `contestant`（必须是该团队成员）

**请求头**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**请求体**:
```json
{
  "team_id": 1
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "message": "OK",
  "data": {
    "merged": true,
    "team_id": 1,
    "amount": 80.0
  }
}
```

**错误响应**:

- **404 Not Found** - 团队不存在
```json
{
  "code": 40403,
  "message": "团队不存在"
}
```

**示例**:
```bash
curl -X POST "http://localhost:8000/api/v1/game/teams/merge-assets" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "team_id": 1
  }'
```

**说明**:
- 将团队所有成员的 `bk_balance` 合并到团队的 `total_bk_balance`
- 成员的个人余额清零
- 创建 `type: "merge"` 的交易记录
- 只有参赛者且必须为该团队成员才可以触发合并（已加最小权限检查）
- **注意**：这是强操作（会清零成员个人钱包），推荐优先使用“用户→团队转账”逐笔充值方式管理团队资金

**交易记录**:
```json
{
  "from_uid": 100001,
  "to_uid": null,
  "team_id": 1,
  "amount": 50.0,
  "type": "merge",
  "description": "merge to team pool"
}
```

---

## 使用场景

### 场景 1: 创建团队并加入

```bash
# 1. 创建团队
curl -X POST "http://localhost:8000/api/v1/game/teams" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"team_name": "我的团队"}'

# 响应: {"code": 0, "data": {"team_id": 1, "team_name": "我的团队"}}

# 2. 加入自己创建的团队
curl -X POST "http://localhost:8000/api/v1/game/teams/1/join" \
  -H "Authorization: Bearer <token>"

# 响应: {"code": 0, "data": {"joined": true, "team_id": 1}}
```

---

### 场景 2: 查看所有团队并加入

```bash
# 1. 查看所有团队
curl -X GET "http://localhost:8000/api/v1/game/teams"

# 2. 选择一个团队加入
curl -X POST "http://localhost:8000/api/v1/game/teams/2/join" \
  -H "Authorization: Bearer <token>"
```

---

### 场景 3: 团队资产管理

```bash
# 1. 查看团队成员余额
curl -X GET "http://localhost:8000/api/v1/game/teams"

# 响应示例:
# {
#   "team_id": 1,
#   "members": [
#     {"uid": 100001, "username": "张三", "bk_balance": 50.0},
#     {"uid": 100002, "username": "李四", "bk_balance": 30.0}
#   ]
# }

# 2. 合并所有成员资产到团队
curl -X POST "http://localhost:8000/api/v1/game/teams/merge-assets" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"team_id": 1}'

# 响应: {"code": 0, "data": {"merged": true, "amount": 80.0}}

# 3. 再次查看，成员余额已清零
curl -X GET "http://localhost:8000/api/v1/game/teams"
```

---

## 业务规则

### 团队创建规则

1. 只有 `role = "contestant"` 的用户可以创建团队
2. 团队名称必须唯一
3. 创建团队时自动创建初始项目
4. 创建者成为队长（`leader_uid`）
5. 创建者需要手动调用加入接口才能设置 `team_id`

### 加入团队规则

1. 只有 `role = "contestant"` 的用户可以加入团队
2. 团队必须存在
3. 团队队长必须是参赛者
4. 用户可以切换团队（更新 `team_id`）
5. 没有退出团队的接口（只能切换到其他团队）

### 资产合并规则

1. 任何登录用户都可以触发合并
2. 合并所有 `team_id` 匹配的成员余额
3. 成员余额清零，团队余额增加
4. 创建交易记录用于审计
5. 合并操作不可逆

---

## 数据关系

### User 和 Team 的关系

```
User.team_id → Team.team_id (多对一)
Team.leader_uid → User.uid (一对一)
```

### 余额分布

```
个人余额: User.bk_balance
团队余额: Team.total_bk_balance
金库余额: User(uid=899733).bk_balance

总流通量 = Σ(User.bk_balance) + Σ(Team.total_bk_balance)
```

---

## 当前限制

### 缺少的功能

1. **查询单个团队详情** - 需要遍历列表
2. **更新团队信息** - 无法修改团队名称
3. **删除团队** - 无法删除团队
4. **离开团队** - 只能通过加入其他团队来切换
5. **踢出成员** - 队长无法移除成员
6. **转让队长** - 无法更换队长
7. **查询我的团队** - 需要遍历列表查找
8. **权限控制** - 合并资产没有权限检查

### 潜在问题

1. **创建团队后需要手动加入** - 用户体验不佳
2. **合并资产无权限控制** - 任何人都可以触发
3. **无法退出团队** - 用户被锁定在团队中
4. **团队名称不可修改** - 缺乏灵活性

---

## 错误码参考

| 错误码 | HTTP 状态码 | 说明 |
|--------|------------|------|
| 40301 | 403 | 只有参赛者可以创建团队 |
| 40302 | 403 | 只有参赛者可以加入团队 |
| 40303 | 403 | 团队队长不是参赛者 |
| 40402 | 404 | 团队不存在（加入时） |
| 40403 | 404 | 团队不存在（合并资产时） |
| 40901 | 409 | 团队名称已存在 |
| 42201 | 422 | 团队名称为空 |

---

## 测试建议

### 测试用例

1. **创建团队测试**
   - 参赛者创建团队 ✓
   - 非参赛者创建团队 ✗
   - 重复团队名称 ✗
   - 空团队名称 ✗

2. **加入团队测试**
   - 参赛者加入团队 ✓
   - 非参赛者加入团队 ✗
   - 加入不存在的团队 ✗
   - 切换团队 ✓

3. **资产合并测试**
   - 合并多个成员余额 ✓
   - 合并空余额 ✓
   - 验证交易记录 ✓

---

**团队管理 API 文档完成！** 🎉

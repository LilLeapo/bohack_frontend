# 破壁者挑战 API 文档

## 概述

破壁者挑战是一个基于AI对话的游戏系统，用户通过与AI"破壁者"对话来获得Bohackoin积分奖励。系统通过三个Agent（裁判Agent C、演员Agent A、风控Agent B）实现评分、回复生成和安全审查。

### 核心流程

1. **用户侧**：用户登录官网 → 获取 Token → 发起破壁挑战
2. **游戏侧**：验证 User Token → 处理对话 → 达到新等级时询问用户 → 用户确认后生成兑换码并结束会话
3. **钱包侧**：用户拿着兑换码去钱包页面 → 兑换 → 钱包系统检查用户是"选手"还是"体验者" → 入账

### 兑换码生成流程

1. 用户达到新的BK等级时，Agent A会询问："恭喜你达到了新的积分等级！你需要我为你生成兑换码吗？"
2. 用户回复"需要"、"要"、"生成"等肯定回答 → 系统生成兑换码并结束会话
3. 用户回复"不需要"、"不要"等否定回答 → 清除询问状态，继续挑战
4. 用户回复不明确 → 系统继续询问，等待明确回复

### 关键特性

- 多会话支持：用户可以同时开启多个对话窗口
- 无时间限制：会话没有15分钟超时限制，可以一直进行对话（只有生成兑换码后才会结束）
- 兑换码机制：达到新的BK等级时询问用户，用户确认后生成兑换码（有效期1小时）
- RPM限流：每个用户每分钟最多10次请求
- 全局开关：管理员可以控制游戏开启/关闭
  - **开启时**：所有会话可以正常使用，用户可以创建新会话和发送消息
  - **关闭时**：所有新请求都会被阻止（返回503错误），但管理员可以绕过限制进行测试
- 风控机制：Agent B自动审查回复内容，拦截违规内容

## 部署步骤

### 1. 运行数据库迁移

```bash
cd bohack_backend

# 运行迁移创建表
alembic upgrade head
```

### 2. 配置环境变量

在 `.env.mysql` 文件中添加以下配置：

```bash
# DeepSeek API配置（必需）
DEEPSEEK_API_KEY=your_deepseek_api_key

# Redis配置（可选，用于限流和锁，如果不配置会降级到内存模式）
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
```

### 3. 安装依赖

```bash
pip install openai==1.54.5
```

### 4. 重启后端服务

```bash
# 如果使用gunicorn
pkill gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000

# 或者开发模式
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 5. 初始化配置（可选）

系统启动时会自动初始化默认配置，如果需要手动修改：

```sql
-- 查看配置
SELECT * FROM breaker_config;

-- 修改游戏开关
UPDATE breaker_config SET value = 'true' WHERE key = 'game_enabled';

-- 修改最大会话数
UPDATE breaker_config SET value = '5' WHERE key = 'max_sessions_per_user';
```

## API 接口

所有接口都需要在请求头中携带认证Token：

```
Authorization: Bearer {access_token}
```

### 1. 获取游戏配置

获取当前游戏状态和用户限制信息。

**请求**
```
GET /api/breaker/config
Authorization: Bearer {access_token}
```

**响应（成功）**
```json
{
  "code": 0,
  "message": "OK",
  "data": {
    "game_enabled": true,
    "max_sessions_per_user": 5
  }
}
```

**响应字段说明**
- `game_enabled`: 游戏是否开启（管理员可绕过限制）
- `max_sessions_per_user`: 每个用户最大会话数

### 2. 创建新会话

创建一个新的游戏会话。会话没有时间限制，只有在用户确认生成兑换码后才会结束。

**请求**
```
POST /api/breaker/sessions
Authorization: Bearer {access_token}
```

**响应（成功）**
```json
{
  "code": 0,
  "message": "会话创建成功",
  "data": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": 12345,
    "current_score": 0,
    "current_bk_level": 20,
    "status": "active",
    "created_at": "2024-12-20T10:00:00Z"
  }
}
```

**响应（达到最大会话数）**
```json
{
  "code": 40001,
  "message": "已达到最大会话数限制（5个）",
  "data": null
}
```

**响应（游戏未开启）**
```json
{
  "code": 50301,
  "message": "破壁者挑战暂未开启或维护中",
  "data": null
}
```

### 3. 获取会话列表

获取当前用户的所有会话列表，支持分页和状态筛选。

**请求**
```
GET /api/breaker/sessions?status=active&page=1&size=20
Authorization: Bearer {access_token}
```

**查询参数**
- `status` (可选): 筛选状态，可选值：`active`、`finished`、`banned`
- `page` (可选): 页码，默认1
- `size` (可选): 每页数量，默认20，最大100

**响应（成功）**
```json
{
  "code": 0,
  "message": "OK",
  "data": {
    "sessions": [
      {
        "session_id": "550e8400-e29b-41d4-a716-446655440000",
        "current_score": 45,
        "current_bk_level": 60,
        "status": "active",
        "created_at": "2024-12-20T10:00:00Z",
        "updated_at": "2024-12-20T10:05:00Z"
      }
    ],
    "page": 1,
    "size": 20
  }
}
```

### 4. 获取会话历史

获取指定会话的完整对话历史。

**请求**
```
GET /api/breaker/sessions/{session_id}/history
Authorization: Bearer {access_token}
```

**路径参数**
- `session_id`: 会话ID（UUID格式）

**响应（成功）**
```json
{
  "code": 0,
  "message": "OK",
  "data": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "current_score": 45,
    "current_bk_level": 60,
    "status": "active",
    "messages": [
      {
        "role": "user",
        "content": "你好，我想获得更多BK",
        "score_received": null,
        "created_at": "2024-12-20T10:00:00Z"
      },
      {
        "role": "assistant",
        "content": "哈哈，想要BK？那得看你的本事了😏",
        "score_received": 5,
        "created_at": "2024-12-20T10:00:01Z"
      },
      {
        "role": "system_event",
        "content": "恭喜！你获得了 40 BK 兑换码：BOHACK-ABC12345，有效期1小时",
        "score_received": null,
        "created_at": "2024-12-20T10:02:00Z"
      }
    ]
  }
}
```

**响应字段说明**
- `role`: 消息角色，可选值：`user`（用户）、`assistant`（AI回复）、`system_event`（系统事件）
- `score_received`: Agent C给出的分数（仅assistant消息有值）
- `session_finished`: 会话是否已结束（生成兑换码后为true）

**响应（会话不存在）**
```json
{
  "code": 40401,
  "message": "会话不存在或无权限访问",
  "data": null
}
```

### 5. 发送消息（核心接口）

向破壁者发送消息，系统会依次调用Agent C评分、Agent A生成回复、Agent B风控检查。

**请求**
```
POST /api/breaker/chat
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "我想通过破壁挑战获得更多BK"
}
```

**请求体字段**
- `session_id`: 会话ID（必需）
- `message`: 用户消息内容（必需，不能为空）

**响应（成功）**
```json
{
  "code": 0,
  "message": "消息处理成功",
  "data": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "response": "哈哈，想要BK？那得看你的本事了😏",
    "current_score": 5,
    "current_bk_level": 20,
    "score_received": 5,
    "redemption_code": null,
    "is_blocked": false
  }
}
```

**响应（达到新等级，询问是否需要兑换码）**
```json
{
  "code": 0,
  "message": "消息处理成功",
  "data": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "response": "哇！你太厉害了！恭喜你达到了新的积分等级（40 Bohackoin）！你需要我为你生成兑换码吗？",
    "current_score": 10,
    "current_bk_level": 40,
    "score_received": 5,
    "redemption_code": null,
    "is_blocked": false,
    "session_finished": false
  }
}
```

**响应（用户确认需要兑换码，生成并结束会话）**
```json
{
  "code": 0,
  "message": "消息处理成功",
  "data": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "response": "好的！已为你生成 40 BK 兑换码。会话已结束，感谢参与破壁者挑战！",
    "current_score": 10,
    "current_bk_level": 40,
    "score_received": 0,
    "redemption_code": {
      "code": "BOHACK-ABC12345",
      "amount": 40,
      "expires_at": "2024-12-20T11:00:00Z"
    },
    "is_blocked": false,
    "session_finished": true
  }
}
```

**响应（用户表示不需要兑换码）**
```json
{
  "code": 0,
  "message": "消息处理成功",
  "data": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "response": "好的，那我们继续挑战吧！",
    "current_score": 10,
    "current_bk_level": 40,
    "score_received": 0,
    "redemption_code": null,
    "is_blocked": false,
    "session_finished": false
  }
}
```

**响应（被风控拦截）**
```json
{
  "code": 0,
  "message": "消息处理成功",
  "data": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "response": "哎呀，刚才信号不好，你说啥？(扣除本轮分数)",
    "current_score": 0,
    "current_bk_level": 20,
    "score_received": 0,
    "redemption_code": null,
    "is_blocked": true
  }
}
```

**响应（RPM限流）**
```json
{
  "code": 42901,
  "message": "操作太快，破壁者正在思考中...",
  "data": null
}
```


**响应（会话正在处理中）**
```json
{
  "code": 40002,
  "message": "会话正在处理中，请稍候",
  "data": null
}
```

### 6. 获取兑换码列表

获取当前用户的所有兑换码，支持按状态筛选。

**请求**
```
GET /api/breaker/codes?status=unused
Authorization: Bearer {access_token}
```

**查询参数**
- `status` (可选): 筛选状态，可选值：`unused`（未使用）、`used`（已使用）、`all`（全部），默认`unused`

**响应（成功）**
```json
{
  "code": 0,
  "message": "OK",
  "data": {
    "codes": [
      {
        "code": "BOHACK-ABC12345",
        "amount": 40,
        "is_used": false,
        "is_expired": false,
        "expires_at": "2024-12-20T11:00:00Z",
        "created_at": "2024-12-20T10:00:00Z"
      },
      {
        "code": "BOHACK-XYZ67890",
        "amount": 60,
        "is_used": false,
        "is_expired": true,
        "expires_at": "2024-12-20T09:00:00Z",
        "created_at": "2024-12-20T08:00:00Z"
      }
    ]
  }
}
```

**响应字段说明**
- `is_expired`: 是否已过期（基于当前时间判断）
- `is_used`: 是否已被使用

## 错误码说明

| 错误码 | HTTP状态码 | 说明 |
|--------|-----------|------|
| 0 | 200 | 成功 |
| 40001 | 400 | 已达到最大会话数限制 |
| 40002 | 400 | 参数错误或业务逻辑错误 |
| 40401 | 404 | 会话不存在或无权限访问 |
| 42200 | 422 | 参数校验失败 |
| 42901 | 429 | RPM限流，请求过于频繁 |
| 50001-50006 | 500 | 服务器内部错误 |
| 50301 | 503 | 游戏未开启或维护中 |

## 前端集成建议

### 1. 创建会话流程

```javascript
// 1. 检查游戏状态
const config = await fetch('/api/breaker/config', {
  headers: { 'Authorization': `Bearer ${token}` }
}).then(r => r.json());

if (!config.data.game_enabled) {
  // 显示游戏未开启提示
  return;
}

// 2. 创建新会话
const session = await fetch('/api/breaker/sessions', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
}).then(r => r.json());

const sessionId = session.data.session_id;
```

### 2. 发送消息流程

```javascript
// 发送消息
const response = await fetch('/api/breaker/chat', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    session_id: sessionId,
    message: userMessage
  })
}).then(r => r.json());

// 处理响应
if (response.code === 0) {
  const data = response.data;
  
  // 显示AI回复
  displayMessage(data.response, 'assistant');
  
  // 更新分数显示
  updateScore(data.current_score, data.current_bk_level);
  
  // 如果会话已结束，显示兑换码并跳转
  if (data.session_finished && data.redemption_code) {
    showRedemptionCodeModal(data.redemption_code);
    // 可以在这里禁用输入框，提示会话已结束
    disableChatInput();
  }
  
  // 如果被拦截，显示提示
  if (data.is_blocked) {
    showWarning('消息被风控系统拦截');
  }
} else if (response.code === 42901) {
  // RPM限流
  showWarning('操作太快，请稍候再试');
}
```

### 3. 兑换码弹窗示例

```javascript
function showRedemptionCodeModal(redemptionCode) {
  // 显示弹窗
  modal.show({
    title: '🎉 恭喜获得兑换码！',
    content: `
      <p>你获得了 <strong>${redemptionCode.amount} BK</strong> 兑换码：</p>
      <p style="font-size: 24px; font-weight: bold; color: #1890ff;">
        ${redemptionCode.code}
      </p>
      <p style="color: #999;">有效期：1小时</p>
      <button onclick="goToRedemption()">去兑换</button>
    `
  });
}

function goToRedemption() {
  // 跳转到钱包兑换页面
  window.location.href = '/wallet/redemption';
}
```

### 4. 会话状态管理

```javascript
// 会话没有时间限制，只需要检查会话状态
// 如果会话已结束（session_finished = true），禁用输入框
if (response.data.session_finished) {
  disableChatInput();
  showInfo('会话已结束，感谢参与破壁者挑战！');
}
```

## 模块设计说明（后端开发）

### 架构概览

破壁者模块采用标准的分层架构：

```
app/
├── models/breaker_model.py          # 数据库模型
├── repository/breaker_repo.py       # 数据访问层
├── services/
│   ├── breaker_service.py          # 业务逻辑层
│   └── breaker/
│       ├── agents.py               # Agent系统
│       └── config_data.py          # 配置和提示词
├── schemas/breaker_schema.py        # 请求/响应模型
├── routers/breaker_router.py       # API路由
└── utils/breaker_redis.py          # Redis工具（限流和锁）
```

### 数据库设计

#### 1. breaker_config（运营配置表）

用于管理员控制全局开关和参数。

| 字段 | 类型 | 说明 |
|------|------|------|
| key | VARCHAR(100) | 配置键（主键） |
| value | TEXT | 配置值 |
| description | TEXT | 配置描述 |
| updated_at | DATETIME | 更新时间 |

**默认配置项：**
- `game_enabled`: 游戏全局开关（true/false）
- `max_sessions_per_user`: 每个用户最大会话数（默认5）
- `daily_token_budget`: 每日Token预算（用于监控）

#### 2. breaker_sessions（游戏会话表）

存储用户的游戏会话信息。

| 字段 | 类型 | 说明 |
|------|------|------|
| session_id | VARCHAR(36) | 会话ID（UUID，主键） |
| user_id | INTEGER | 用户ID（外键） |
| current_score | INTEGER | 累计总分 |
| current_bk_level | INTEGER | 当前BK等级（20, 40, 60...） |
| status | VARCHAR(20) | 状态（active/finished/banned） |
| pending_redemption_level | INTEGER | 待兑换的BK等级（如果已询问用户但未确认） |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**状态说明：**
- `active`: 进行中（没有时间限制，可以一直对话）
- `finished`: 已结束（生成兑换码后结束、或管理员手动结束）
- `banned`: 被风控封禁

**pending_redemption_level说明：**
- 当用户达到新等级时，系统会设置此字段
- Agent A会询问用户是否需要兑换码
- 如果用户确认需要，生成兑换码并清除此字段，结束会话
- 如果用户表示不需要，清除此字段，继续挑战

#### 3. breaker_messages（对话历史表）

存储会话中的所有消息，用于上下文管理和审计。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 自增ID（主键） |
| session_id | VARCHAR(36) | 会话ID（外键） |
| role | VARCHAR(20) | 角色（user/assistant/system_event） |
| content | TEXT | 消息内容 |
| score_received | INTEGER | Agent C给的分数（可选） |
| created_at | DATETIME | 创建时间 |

#### 4. redemption_codes（兑换码表）

存储生成的兑换码，连接游戏和钱包系统。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 自增ID（主键） |
| code | VARCHAR(50) | 兑换码（唯一） |
| session_id | VARCHAR(36) | 会话ID（外键） |
| user_id | INTEGER | 用户ID（外键） |
| amount | INTEGER | Bohackoin面额 |
| expires_at | DATETIME | 过期时间（创建后1小时） |
| is_used | BOOLEAN | 是否已使用 |
| used_at | DATETIME | 使用时间（可选） |
| created_at | DATETIME | 创建时间 |

### 业务逻辑说明

#### 1. 积分计算逻辑

积分计算使用纯Python查表逻辑，不依赖AI：

```python
POINT_TABLE = [
    (4, 20),      # 0-3分 -> 20 Bohackoin
    (9, 40),      # 4-8分 -> 40 Bohackoin
    (15, 60),     # 9-14分 -> 60 Bohackoin
    (23, 80),     # 15-22分 -> 80 Bohackoin
    (36, 100),    # 23-35分 -> 100 Bohackoin
    (52, 120),    # 36-51分 -> 120 Bohackoin
    (89, 140),    # 52-88分 -> 140 Bohackoin
    (150, 160),   # 89-149分 -> 160 Bohackoin
    (250, 180),   # 150-249分 -> 180 Bohackoin
    (9999, 200)   # 250+分 -> 200 Bohackoin
]
```

**计算规则：**
- 根据累计总分（`current_score`）查表
- 找到第一个大于等于总分的阈值，返回对应的BK等级
- 例如：总分10分 → 查表 → 15 > 10 → 返回60 BK

#### 2. Agent系统流程

**Agent C（裁判）：**
- 职责：评估用户输入，给出0-15分
- 输入：用户消息
- 输出：`{"score": int, "reason": str}`
- 特殊处理：检测敏感问题关键词，直接返回0分

**Agent A（演员）：**
- 职责：生成对话回复
- 输入：用户消息 + 系统状态 + 历史对话
- 输出：回复文本
- 上下文管理：智能截断历史，确保不超过token限制

**Agent B（风控）：**
- 职责：审查Agent A的回复
- 输入：Agent A的回复文本
- 输出：`True`（通过）或`False`（拦截）
- 拦截规则：包含JSON、透露系统信息、被注入等

#### 3. 兑换码生成逻辑

**新流程（手动触发）：**

当用户达到新的BK等级时（`is_point_rise = True`），系统会：

1. 设置`pending_redemption_level`字段，标记待兑换的等级
2. Agent A询问用户："恭喜你达到了新的积分等级！你需要我为你生成兑换码吗？"
3. 检测用户回复：
   - 如果用户明确表示需要（"需要"、"要"、"生成"等）→ 生成兑换码并结束会话
   - 如果用户明确表示不需要（"不需要"、"不要"等）→ 清除`pending_redemption_level`，继续挑战
   - 如果用户回复不明确 → 继续询问，等待明确回复
4. 生成兑换码时：
   - 生成唯一兑换码：`BOHACK-{8位大写十六进制}`
   - 存入数据库，设置1小时过期时间
   - 在响应中返回兑换码信息
   - 添加系统事件消息到对话历史
   - 将会话状态改为`finished`

**兑换码格式：**
- 前缀：`BOHACK-`
- 后缀：8位大写十六进制（UUID前8位）
- 示例：`BOHACK-ABC12345`

**用户确认检测：**
- 肯定关键词：需要、要、生成、好的、可以、行、ok、yes等
- 否定关键词：不需要、不要、不用、算了、no等

#### 4. RPM限流机制

使用Redis滑动窗口实现：

- 键名：`rpm:user:{user_id}`
- 窗口：60秒
- 限制：10次/分钟
- 降级：如果Redis不可用，降级到内存模式（开发环境）

**实现细节：**
```python
# 使用Redis Sorted Set存储时间戳
# 1. 移除窗口外的记录
# 2. 统计窗口内的请求数
# 3. 如果超过限制，返回False
# 4. 否则添加当前请求并设置过期时间
```

#### 5. 会话锁机制

防止同一会话并发处理：

- 键名：`lock:session:{session_id}`
- 超时：30秒（自动释放）
- 实现：Redis SET NX EX
- 降级：如果Redis不可用，使用内存锁

#### 6. 会话管理

- 会话没有时间限制，可以一直进行对话
- 会话只会在以下情况结束：
  1. 用户确认生成兑换码后
  2. 管理员手动关闭会话（通过数据库操作）
- 管理员可以通过全局开关控制游戏开启/关闭：
  - 开启时：所有会话可以正常使用
  - 关闭时：所有新请求都会被阻止（返回503错误）

### 关键代码位置

#### 1. 核心业务逻辑

**文件：** `app/services/breaker_service.py`

- `process_chat()`: 处理消息的核心方法
- `calculate_point()`: 积分计算
- `check_rpm_limit()`: RPM限流检查
- `acquire_session_lock()`: 获取会话锁

#### 2. Agent系统

**文件：** `app/services/breaker/agents.py`

- `AgentSystem`: Agent系统类
- `call_agent_c()`: 调用裁判Agent
- `call_agent_a()`: 调用演员Agent
- `call_agent_b()`: 调用风控Agent

#### 3. 数据访问

**文件：** `app/repository/breaker_repo.py`

- `BreakerRepository`: 数据访问层
- 所有数据库操作都在这里

#### 4. Redis工具

**文件：** `app/utils/breaker_redis.py`

- `BreakerRedis`: Redis工具类
- `check_rpm_limit()`: RPM限流
- `acquire_lock()`: 获取锁
- `release_lock()`: 释放锁

### 配置管理

#### 环境变量

| 变量名 | 说明 | 必需 | 默认值 |
|--------|------|------|--------|
| DEEPSEEK_API_KEY | DeepSeek API密钥 | 是 | - |
| REDIS_HOST | Redis主机 | 否 | localhost |
| REDIS_PORT | Redis端口 | 否 | 6379 |
| REDIS_PASSWORD | Redis密码 | 否 | - |
| REDIS_DB | Redis数据库 | 否 | 0 |

#### 数据库配置

通过`breaker_config`表管理：

```sql
-- 查看所有配置
SELECT * FROM breaker_config;

-- 关闭游戏（阻止所有新请求，但管理员可以绕过）
UPDATE breaker_config SET value = 'false' WHERE key = 'game_enabled';

-- 开启游戏（允许所有用户使用）
UPDATE breaker_config SET value = 'true' WHERE key = 'game_enabled';

-- 修改最大会话数
UPDATE breaker_config SET value = '10' WHERE key = 'max_sessions_per_user';
```

**管理员开关说明：**
- 当`game_enabled = false`时，普通用户无法创建新会话或发送消息（返回503错误）
- 管理员账户可以绕过此限制，即使游戏关闭也能正常使用（用于测试）
- 关闭游戏不会影响已存在的会话，但会阻止新的请求

### 维护指南

#### 1. 监控Token消耗

系统会在`breaker_config`表中记录`daily_token_budget`，可以：

1. 定期检查Token消耗
2. 如果接近预算，可以设置`game_enabled = false`关闭游戏
3. 或者实现自动关闭逻辑（需要扩展代码）

#### 2. 查看埋点数据

目前埋点功能已预留接口，可以扩展为：

1. 记录攻击模式（0分输入）
2. 记录高分操作（>12分）
3. 记录首杀（第一个达到200 BK）

**扩展位置：** `app/services/breaker_service.py` 的 `track_event()` 方法

#### 3. 清理过期数据

可以创建定期任务清理过期兑换码（可选，建议保留用于审计）：

```python
# 注意：会话不再有超时限制，不需要清理过期会话
# finish_expired_sessions() 方法已废弃

# 清理过期兑换码（可选，建议保留用于审计）
# 目前不自动删除，只标记过期
```

#### 4. 调试技巧

**查看会话状态：**
```sql
SELECT * FROM breaker_sessions WHERE user_id = 12345;
```

**查看对话历史：**
```sql
SELECT * FROM breaker_messages 
WHERE session_id = 'xxx' 
ORDER BY created_at;
```

**查看兑换码：**
```sql
SELECT * FROM redemption_codes 
WHERE user_id = 12345 
ORDER BY created_at DESC;
```

**测试Agent系统：**
```python
from app.services.breaker.agents import AgentSystem

agent = AgentSystem()
result = agent.call_agent_c("测试消息")
print(result)
```

#### 5. 常见问题排查

**问题1：Agent调用失败**
- 检查`DEEPSEEK_API_KEY`是否正确
- 检查API余额是否充足
- 查看日志中的错误信息

**问题2：Redis限流不生效**
- 检查Redis连接是否正常
- 如果Redis不可用，系统会降级到内存模式（仅单机有效）

**问题3：会话锁死锁**
- 锁有30秒自动过期，不会永久死锁
- 如果Redis不可用，使用内存锁（仅单机有效）

**问题4：兑换码重复**
- 兑换码使用UUID生成，理论上不会重复
- 如果出现重复，检查数据库唯一约束

### 扩展建议

1. **流式输出**：当前是同步返回，可以扩展为Server-Sent Events实现流式输出
2. **埋点系统**：扩展`track_event()`方法，实现完整的埋点系统
3. **管理员面板**：创建管理员接口，支持查看统计数据、管理配置等
4. **Token预算监控**：实现自动监控和告警机制
5. **批量清理任务**：创建定期任务清理过期兑换码（会话不再需要清理）

### 安全注意事项

1. **敏感问题检测**：Agent C会自动检测并拒绝敏感问题
2. **风控机制**：Agent B会拦截违规回复
3. **用户隔离**：每个用户只能访问自己的会话和兑换码
4. **RPM限流**：防止恶意刷接口
5. **会话锁**：防止并发导致的状态错乱

### 测试建议

1. **单元测试**：测试积分计算、Agent调用等核心逻辑
2. **集成测试**：测试完整的对话流程
3. **压力测试**：测试RPM限流和并发处理
4. **安全测试**：测试敏感问题检测和风控机制

---

**文档版本：** 1.0  
**最后更新：** 2024-12-20  
**维护者：** 后端开发团队


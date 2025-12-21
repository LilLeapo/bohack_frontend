# BoHack 后端 API 完整文档

> 版本: 2.0  
> 基础 URL: `http://www.bohack.top`  
> 更新时间: 2025-01-20

---

## 📋 目录

- [1. 概述](#1-概述)
- [2. 认证机制](#2-认证机制)
- [3. 钱包系统](#3-钱包系统)
  - [3.1 钱包类型](#31-钱包类型)
  - [3.2 钱包使用规则](#32-钱包使用规则)
  - [3.3 用户角色与权限](#33-用户角色与权限)
- [4. 数据库表结构](#4-数据库表结构)
- [5. API 接口](#5-api-接口)
  - [5.1 认证接口 (Auth)](#51-认证接口-auth)
  - [5.2 用户接口 (User)](#52-用户接口-user)
  - [5.3 项目接口 (Project)](#53-项目接口-project)
  - [5.4 报名接口 (Registration)](#54-报名接口-registration)
  - [5.5 文件上传接口 (Upload)](#55-文件上传接口-upload)
  - [5.6 游戏接口 (Game)](#56-游戏接口-game)
  - [5.7 团队接口 (Team)](#57-团队接口-team)
  - [5.8 转账接口 (Transfer)](#58-转账接口-transfer)
  - [5.9 破壁者接口 (Breaker)](#59-破壁者接口-breaker)
  - [5.10 塔罗牌接口 (Tarot)](#510-塔罗牌接口-tarot)
  - [5.11 红包接口 (Red Packet)](#511-红包接口-red-packet)
  - [5.12 成就接口 (Achievement)](#512-成就接口-achievement)
  - [5.13 广告接口 (Advertisement)](#513-广告接口-advertisement)
  - [5.14 公共接口 (Public)](#514-公共接口-public)
  - [5.15 管理员接口 (Admin)](#515-管理员接口-admin)
- [6. 错误代码](#6-错误代码)
- [7. 响应格式](#7-响应格式)

---

## 1. 概述

### 技术栈
- **框架**: FastAPI
- **数据库**: MySQL / SQLite
- **认证**: JWT (Bearer Token)
- **ORM**: SQLAlchemy 2.0
- **数据验证**: Pydantic v2

### API 特性
- ✅ RESTful 设计
- ✅ JWT 认证
- ✅ 统一响应格式
- ✅ 完整的错误处理
- ✅ 自动 API 文档 (`/docs`)

---

## 2. 认证机制

### JWT Token 类型

| Token 类型    | 有效期  | 用途              |
| ------------- | ------- | ----------------- |
| Access Token  | 30 分钟 | 访问受保护资源    |
| Refresh Token | 7 天    | 刷新 Access Token |

### 认证方式

在请求头中添加：

```http
Authorization: Bearer <access_token>
```

### 权限级别

- **普通用户**: 可访问 `/auth`, `/user`, `/project`, `/registration`, `/upload`, `/api/v1/game`, `/api/v1/game/teams`, `/api/transfer`, `/api/breaker`, `/tarot`, `/api/v1/game/red-packet`, `/api/v1/achievements`, `/api/v1/game/advertisements`, `/api/public` 接口
- **管理员**: 额外可访问 `/admin/*` 接口（需 `isAdmin = true`）

---

## 3. 钱包系统

### 3.1 钱包类型

BoHack 系统中有**三种独立的钱包**，它们各自有不同的用途和操作规则：

#### 3.1.1 用户钱包 (User Wallet)

- **字段**: `users.bk_balance` (DECIMAL(10, 2))
- **所有者**: 个人用户
- **用途**: 
  - 个人消费（塔罗牌抽卡、P2P转账）
  - 个人收入（签到奖励、红包领取、管理员发放）
  - 个人资产存储
- **特点**:
  - 每个用户独立拥有
  - 用户可以直接操作自己的钱包
  - 不受团队影响（即使加入团队，个人钱包仍然独立）

#### 3.1.2 团队钱包 (Team Wallet)

- **字段**: `teams.total_bk_balance` (DECIMAL(10, 2))
- **所有者**: 团队（Team）
- **用途**:
  - 团队消费（购买广告）
  - 团队资产存储
  - 团队投资和运营
- **特点**:
  - 每个团队独立拥有
  - 只有 `contestant` 角色可以创建/加入团队
  - 团队成员的个人钱包可以合并到团队钱包（通过"合并资产"功能）
  - 团队钱包由团队统一管理，用于团队活动

#### 3.1.3 系统金库 (System Treasury)

- **字段**: `users.bk_balance` (UID: 899733, username: "test1")
- **所有者**: 系统
- **用途**:
  - 系统发放BK的源头（签到奖励、红包活动）
  - 系统运营资金池
  - 管理员充值和管理
- **特点**:
  - 固定UID: 899733
  - 只能通过管理员接口操作
  - 所有系统发放的BK都从这里转出
  - 管理员可以充值金库（凭空创造BK，增加流通量）

### 3.2 钱包使用规则

#### 3.2.1 用户钱包使用场景

| 操作 | 钱包类型 | 说明 |
|------|---------|------|
| 签到 | 用户钱包 | 系统金库 → 用户钱包（根据角色发放：contestant=100 BK, experiencer=50 BK） |
| 塔罗牌抽卡 | 用户钱包 | 用户钱包扣除费用，可能获得奖励返回用户钱包 |
| P2P转账 | 用户钱包 | 用户钱包 → 用户钱包 |
| 领取红包 | 用户钱包 | 系统金库 → 用户钱包 |
| 管理员发放BK | 用户钱包 | 系统金库 → 用户钱包（管理员操作） |

#### 3.2.2 团队钱包使用场景

| 操作 | 钱包类型 | 说明 |
|------|---------|------|
| 购买广告 | 团队钱包 | 团队钱包扣除费用（价格 = 基础价格 × DDF × 20分钟） |
| 合并资产 | 团队钱包 | 团队成员个人钱包 → 团队钱包（一次性操作） |
| 团队奖励 | 团队钱包 | 系统金库 → 团队钱包（管理员操作，如触发团队红包事件） |

#### 3.2.3 系统金库使用场景

| 操作 | 钱包类型 | 说明 |
|------|---------|------|
| 用户签到 | 系统金库 | 系统金库 → 用户钱包 |
| 创建红包活动 | 系统金库 | 从系统金库预扣总金额，用户领取时再转出 |
| 管理员发放BK | 用户钱包 | 凭空创造BK → 用户钱包（不经过系统金库） |
| 管理员充值金库 | 系统金库 | 凭空创造BK，增加流通量 |

### 3.3 用户角色与权限

#### 3.3.1 角色定义

| 角色 | 说明 | 签到奖励 | 组队权限 | 其他权限 |
|------|------|---------|---------|---------|
| `visitor` | 待审核（默认角色） | ❌ 不能签到 | ❌ 不能创建/加入团队 | 可以注册、登录、查看 |
| `contestant` | 参赛者（审核通过） | ✅ 100 BK | ✅ 可以创建/加入团队 | 可以购买广告、参与所有游戏 |
| `experiencer` | 体验者（审核未通过） | ✅ 50 BK | ❌ 不能创建/加入团队 | 可以参与个人游戏（塔罗牌、红包等） |

#### 3.3.2 权限矩阵

| 功能 | visitor | experiencer | contestant | admin |
|------|---------|--------------|------------|-------|
| 注册/登录 | ✅ | ✅ | ✅ | ✅ |
| 签到 | ❌ | ✅ (50 BK) | ✅ (100 BK) | ✅ (可绕过时间检查) |
| 塔罗牌抽卡 | ✅ | ✅ | ✅ | ✅ |
| P2P转账 | ✅ | ✅ | ✅ | ✅ |
| 领取红包 | ✅ | ✅ | ✅ | ✅ |
| 创建团队 | ❌ | ❌ | ✅ | ✅ |
| 加入团队 | ❌ | ❌ | ✅ | ✅ |
| 购买广告 | ❌ | ❌ | ✅ | ✅ |
| 合并资产到团队 | ❌ | ❌ | ✅ | ✅ |
| 管理员操作 | ❌ | ❌ | ❌ | ✅ |

#### 3.3.3 钱包操作权限

| 钱包类型 | 查看权限 | 操作权限 |
|---------|---------|---------|
| 用户钱包 | 自己 | 自己（扣除/增加） |
| 团队钱包 | 团队成员 | 团队成员（扣除，需团队余额充足） |
| 系统金库 | 管理员 | 管理员（充值、查询） |

---

## 4. 数据库表结构

### 3.1 User（用户表）

```sql
CREATE TABLE users (
    uid INTEGER PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    passwordHash VARCHAR(255) NOT NULL,
    avatarUrl VARCHAR(500),
    bio TEXT,
    phone VARCHAR(32),
    isAdmin BOOLEAN DEFAULT FALSE NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'visitor',
    bk_balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    team_id INTEGER,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_team_id (team_id),
    FOREIGN KEY (team_id) REFERENCES teams(team_id)
);
```

| 字段         | 类型         | 约束                    | 说明                         |
| ------------ | ------------ | ----------------------- | ---------------------------- |
| uid          | INTEGER      | PK, INDEX               | 用户唯一ID（自定义算法生成） |
| username     | VARCHAR(50)  | UNIQUE, NOT NULL        | 用户名                       |
| email        | VARCHAR(255) | UNIQUE, NOT NULL        | 邮箱地址                     |
| passwordHash | VARCHAR(255) | NOT NULL                | Bcrypt 加密密码              |
| avatarUrl    | VARCHAR(500) | NULL                    | 头像 URL                     |
| bio          | TEXT         | NULL                    | 个人简介                     |
| phone        | VARCHAR(32)  | NULL                    | 手机号                       |
| isAdmin      | BOOLEAN      | NOT NULL, DEFAULT=false | 是否管理员                   |
| role         | VARCHAR(20)  | NOT NULL, DEFAULT='visitor' | 用户角色：visitor（待审核）、contestant（参赛者）、experiencer（体验者） |
| bk_balance   | DECIMAL(10,2)| NOT NULL, DEFAULT=0.00  | BoHack币余额                 |
| team_id      | INTEGER      | NULL, FK                | 所属团队ID                   |
| createdAt    | DATETIME     | NOT NULL                | 创建时间（UTC）              |
| updatedAt    | DATETIME     | NOT NULL                | 更新时间（UTC）              |

**role 字段说明**:
- `visitor` - 待审核（默认角色，不能签到，不能组队）
- `contestant` - 参赛者（审核通过，签到获得100 BK，可以组队）
- `experiencer` - 体验者（审核未通过，签到获得50 BK，不能组队）

**bk_balance 字段说明**:
- 这是**用户个人钱包**，存储用户的个人BK余额
- 即使加入团队，个人钱包仍然独立存在
- 可以通过"合并资产"功能将个人钱包余额转移到团队钱包

---

### 4.2 Team（团队表）

```sql
CREATE TABLE teams (
    team_id INTEGER PRIMARY KEY AUTO_INCREMENT,
    team_name VARCHAR(100) UNIQUE NOT NULL,
    leader_uid INTEGER NOT NULL,
    total_bk_balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    current_valuation DECIMAL(12, 2) NOT NULL DEFAULT 1000.00,
    total_shares INTEGER NOT NULL DEFAULT 1000,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (leader_uid) REFERENCES users(uid),
    INDEX idx_leader_uid (leader_uid)
);
```

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| team_id | INTEGER | PK, AUTO_INCREMENT | 团队唯一ID |
| team_name | VARCHAR(100) | UNIQUE, NOT NULL | 团队名称 |
| leader_uid | INTEGER | NOT NULL, FK | 队长用户ID |
| **total_bk_balance** | **DECIMAL(10,2)** | **NOT NULL, DEFAULT=0.00** | **团队钱包余额** |
| current_valuation | DECIMAL(12,2) | NOT NULL, DEFAULT=1000.00 | 当前估值 |
| total_shares | INTEGER | NOT NULL, DEFAULT=1000 | 总股份数 |
| created_at | DATETIME | NOT NULL | 创建时间（UTC） |

**total_bk_balance 字段说明**:
- 这是**团队钱包**，存储团队的BK余额
- 用于团队消费（如购买广告）
- 可以通过"合并资产"功能从团队成员的个人钱包转入

---

## 5. API 接口

> **钱包类型标识说明**:
> - 💰 **用户钱包**: 使用 `users.bk_balance`
> - 🏢 **团队钱包**: 使用 `teams.total_bk_balance`
> - 🏛️ **系统金库**: 使用 `users.bk_balance` (UID: 899733)
> - ➡️ **转账方向**: 显示资金流向

### 5.1 认证接口 (Auth)

#### 5.1.1 发送验证码

```http
POST /auth/send-verification-code
Content-Type: application/json
```

**请求体**:
```json
{
  "email": "user@example.com"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "expire_in": 300
  },
  "message": "验证码已发送"
}
```

**错误响应**:
- `409 Conflict` - 邮箱已注册
- `429 Too Many Requests` - 发送过于频繁

---

#### 5.1.2 用户注册

```http
POST /auth/register
Content-Type: application/json
```

**请求体**:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword123",
  "verification_code": "123456"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "uid": 1234567890,
    "username": "john_doe",
    "email": "john@example.com"
  },
  "message": "注册成功"
}
```

---

#### 5.1.3 用户登录

```http
POST /auth/login
Content-Type: application/json
```

**请求体**（支持用户名或邮箱登录）:
```json
{
  "username": "john_doe",
  "password": "SecurePassword123"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer"
  },
  "message": "登录成功"
}
```

---

#### 5.1.4 忘记密码 - 发送验证码

```http
POST /auth/forgot-password/send-code
Content-Type: application/json
```

**请求体**:
```json
{
  "email": "user@example.com"
}
```

---

#### 5.1.5 忘记密码 - 重置密码

```http
POST /auth/forgot-password/reset
Content-Type: application/json
```

**请求体**:
```json
{
  "email": "user@example.com",
  "verification_code": "123456",
  "new_password": "NewSecurePassword123"
}
```

---

#### 5.1.6 用户签到

```http
POST /auth/check-in
Content-Type: application/json
Authorization: Bearer <access_token>
```

> **钱包类型**: 🏛️ **系统金库** ➡️ 💰 **用户钱包**  
> **权限要求**: `contestant` 或 `experiencer`（`visitor` 不能签到）  
> **资金流向**: 系统金库 → 用户钱包

**请求体**:
```json
{
  "qr_data": "BoHack_1234567890_1734567890000"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "uid": 1234567890,
    "username": "john_doe",
    "role": "contestant",
    "initial_bk": 100.00,
    "new_balance": 100.00,
    "checked_in_at": "2025-12-20T10:30:00"
  },
  "message": "签到成功"
}
```

**业务逻辑**:
- 必须登录，只能为自己签到（二维码中的uid必须与当前登录用户一致）
- 只有 `contestant` 和 `experiencer` 可以签到，`visitor` 不能签到
- 每个用户只能签到一次
- 管理员可以绕过比赛开始时间检查
- **钱包操作**:
  - 从系统金库（UID: 899733）转出BK到用户钱包
  - `contestant` 角色：发放 100 BK
  - `experiencer` 角色：发放 50 BK
  - 更新全局流通量（`GlobalState.circulating_bk`）

---

### 5.2 用户接口 (User)

> **认证要求**: 所有接口需要 Bearer Token

#### 5.2.1 获取用户信息

```http
GET /user/info/{uid}
Authorization: Bearer <access_token>
```

**路径参数**:
- `uid`: 用户ID

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "uid": 1234567890,
    "username": "john_doe",
    "avatarUrl": "http://www.bohack.top/uploads/avatar.jpg"
  }
}
```

---

#### 5.2.2 获取个人资料

```http
GET /user/profile
Authorization: Bearer <access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "uid": 1234567890,
    "username": "john_doe",
    "email": "john@example.com",
    "avatarUrl": "http://www.bohack.top/uploads/avatar.jpg",
    "bio": "Full-stack developer",
    "phone": "+86 138 0000 0000",
    "createdAt": "2024-01-15T10:30:00",
    "updatedAt": "2024-11-20T15:45:00"
  }
}
```

---

#### 5.2.3 更新个人资料

```http
PUT /user/profile
Authorization: Bearer <access_token>
Content-Type: application/json
```

**请求体**（所有字段可选）:
```json
{
  "name": "John Doe Updated",
  "bio": "Updated bio information",
  "phone": "+86 138 1234 5678",
  "avatarUrl": "http://www.bohack.top/uploads/new-avatar.jpg"
}
```

---

### 5.3 项目接口 (Project)

> **认证要求**: 所有接口需要 Bearer Token

#### 5.3.1 创建项目

```http
POST /project
Authorization: Bearer <access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "title": "My Awesome Project",
  "description": "This is a detailed description of my project...",
  "repoUrl": "https://github.com/johndoe/awesome-project",
  "demoUrl": "https://awesome-project.demo.com",
  "attachment_ids": [101, 102, 103]
}
```

---

#### 5.3.2 获取我的项目列表

```http
GET /project/my
Authorization: Bearer <access_token>
```

---

#### 5.3.3 获取项目详情

```http
GET /project/{projectId}
Authorization: Bearer <access_token>
```

---

### 5.4 报名接口 (Registration)

> **认证要求**: 所有接口需要 Bearer Token

#### 5.4.1 提交报名

```http
POST /registration
Authorization: Bearer <access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "note": "I am very interested in participating in this event...",
  "attachment_ids": [201, 202]
}
```

---

#### 5.4.2 查询报名状态

```http
GET /registration/status
Authorization: Bearer <access_token>
```

---

### 5.5 文件上传接口 (Upload)

> **认证要求**: 需要 Bearer Token

#### 5.5.1 上传图片

```http
POST /upload/image?context=registration
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

**查询参数**:
- `context`: 上传上下文，枚举值：`registration` 或 `project`

**表单数据**:
- `file`: 文件对象（图片）

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "attachment_id": 301,
    "url": "http://www.bohack.top/uploads/abc123-def456.jpg",
    "size": 245678,
    "mime": "image/jpeg",
    "key": "abc123-def456.jpg",
    "originalFilename": "my-photo.jpg"
  }
}
```

---

### 5.6 游戏接口 (Game)

> **认证要求**: 部分接口需要 Bearer Token

#### 5.6.1 获取游戏状态

```http
GET /api/v1/game/state
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "circulating_bk": 10000.00,
    "ddf": 1.5,
    "active_events": []
  }
}
```

---

#### 5.6.2 获取排行榜

```http
GET /api/v1/game/leaderboard?type=wealth
```

> **认证要求**: 无需认证（公开接口）

**查询参数**:
- `type`: 排行榜类型，枚举值：`wealth`（财富榜）、`investment_roi`（投资回报率榜）

**成功响应** (200):
```json
{
  "code": 0,
  "data": [
    {
      "rank": 1,
      "team_name": "创新团队",
      "value": 5000.00
    }
  ]
}
```

**说明**:
- `wealth` 类型：按团队钱包余额（`teams.total_bk_balance`）排序
- `investment_roi` 类型：按投资回报率排序（ROI = (reward - invested) / invested）

---

### 5.7 团队接口 (Team)

> **认证要求**: 所有接口需要 Bearer Token

#### 5.7.1 创建团队

```http
POST /api/v1/game/teams
Authorization: Bearer <access_token>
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
  "data": {
    "team_id": 1,
    "team_name": "创新团队"
  }
}
```

**业务逻辑**:
- 只有 `contestant` 角色可以创建团队
- 创建团队时会自动创建一个初始项目

---

#### 5.7.2 加入团队

```http
POST /api/v1/game/teams/{team_id}/join
Authorization: Bearer <access_token>
```

**路径参数**:
- `team_id`: 团队ID

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "joined": true,
    "team_id": 1
  }
}
```

**业务逻辑**:
- 只有 `contestant` 角色可以加入团队
- 团队队长必须是 `contestant` 角色

---

#### 5.7.3 获取团队列表

```http
GET /api/v1/game/teams
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": [
    {
      "team_id": 1,
      "team_name": "创新团队",
      "leader_name": "john_doe",
      "current_valuation": 5000.00,
      "members": [
        {
          "uid": 1234567890,
          "username": "john_doe",
          "role": "contestant",
          "bk_balance": 100.00
        }
      ]
    }
  ]
}
```

---

#### 5.7.4 合并资产到团队

```http
POST /api/v1/game/teams/merge-assets
Authorization: Bearer <access_token>
Content-Type: application/json
```

> **钱包类型**: 💰 **用户钱包** ➡️ 🏢 **团队钱包**  
> **权限要求**: `contestant`（必须是团队成员）  
> **资金流向**: 团队成员个人钱包 → 团队钱包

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
  "data": {
    "merged": true,
    "team_id": 1,
    "amount": 500.00
  }
}
```

**业务逻辑**:
- 将团队成员的个人BK余额（`users.bk_balance`）合并到团队钱包（`teams.total_bk_balance`）
- 所有团队成员的余额会被清零，转入团队钱包
- 这是一次性操作，合并后个人钱包余额为0
- 只有 `contestant` 角色可以执行此操作，且必须是该团队成员
- **注意**：这是强操作（会清零成员个人钱包），推荐优先使用“用户→团队转账”逐笔充值的方式管理团队资金

---

#### 5.7.5 获取我的团队信息（含团队钱包余额）

```http
GET /api/v1/game/teams/me
Authorization: Bearer <access_token>
```

> **钱包类型**: 🏢 **团队钱包**（仅查询余额）  
> **权限要求**: 已加入团队的用户  

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "team_id": 1,
    "team_name": "创新团队",
    "leader_uid": 1234567890,
    "leader_name": "john_doe",
    "total_bk_balance": 1050.00,
    "current_valuation": 5000.00,
    "members": [
      {
        "uid": 1234567890,
        "username": "john_doe",
        "role": "contestant",
        "bk_balance": 100.00
      }
    ],
    "is_leader": true
  },
  "message": "操作成功"
}
```

**错误响应**:
- `400 Bad Request` - 未加入任何团队（code=40011）
- `404 Not Found` - 团队不存在（code=40405）

### 5.8 转账接口 (Transfer)

> **认证要求**: 需要 Bearer Token

#### 5.8.1 P2P 转账

```http
POST /api/transfer/p2p
Authorization: Bearer <access_token>
Content-Type: application/json
```

> **钱包类型**: 💰 **用户钱包** ➡️ 💰 **用户钱包**  
> **权限要求**: 所有已登录用户  
> **资金流向**: 发送方用户钱包 → 接收方用户钱包

**请求体**:
```json
{
  "to_uid": 9876543210,
  "amount": 50.00,
  "client_txn_id": "txn_1234567890",
  "memo": "转账备注"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "txn_id": 12345,
    "current_balance": 450.00
  },
  "message": "操作成功"
}
```

**业务逻辑**:
- 从发送方的用户钱包（`users.bk_balance`）扣除金额
- 增加到接收方的用户钱包（`users.bk_balance`）
- 检查发送方余额是否充足
- 创建交易记录（`Transaction` 表）
- 返回发送方当前余额

---

#### 5.8.2 用户 → 团队 转账（团队充值）

```http
POST /api/transfer/user-to-team
Authorization: Bearer <access_token>
Content-Type: application/json
```

> **钱包类型**: 💰 **用户钱包** ➡️ 🏢 **团队钱包**  
> **权限要求**: `contestant`（必须已加入团队）  
> **资金流向**: 当前用户个人钱包 → 自己所在团队钱包

**请求体**:
```json
{
  "team_id": 1,
  "amount": 50.00,
  "client_txn_id": "team_deposit_1234567890_001",
  "memo": "给团队充值"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "txn_id": 12346,
    "user_balance": 400.00,
    "team_balance": 1050.00,
    "status": "SUCCESS"
  },
  "message": "操作成功"
}
```

**业务逻辑**:
- 只能向自己所在团队充值（`current_user.team_id == team_id`）
- 从用户钱包（`users.bk_balance`）扣除金额
- 增加到团队钱包（`teams.total_bk_balance`）
- 创建交易记录（`Transaction`: `from_uid=current_user.uid, to_uid=null, team_id=team_id, type=TEAM_DEPOSIT`）
- 支持幂等（`client_txn_id` 全局唯一）

---

#### 5.8.3 团队 → 用户 转账（队长发放/报销）

```http
POST /api/transfer/team-to-user
Authorization: Bearer <access_token>
Content-Type: application/json
```

> **钱包类型**: 🏢 **团队钱包** ➡️ 💰 **用户钱包**  
> **权限要求**: `contestant` 且 **必须是队长**（`teams.leader_uid == current_user.uid`）  
> **资金流向**: 团队钱包 → 团队成员个人钱包

**请求体**:
```json
{
  "team_id": 1,
  "to_uid": 9876543210,
  "amount": 20.00,
  "client_txn_id": "team_withdraw_1_002",
  "memo": "报销"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "txn_id": 12347,
    "user_balance": 120.00,
    "team_balance": 1030.00,
    "status": "SUCCESS"
  },
  "message": "操作成功"
}
```

**业务逻辑**:
- 只能操作自己所在团队的钱包（`current_user.team_id == team_id`）
- 仅队长可从团队钱包转出
- 接收方必须为团队成员（`to_uid` 对应用户的 `team_id == team_id`）
- 从团队钱包（`teams.total_bk_balance`）扣除金额
- 增加到用户钱包（`users.bk_balance`）
- 创建交易记录（`Transaction`: `from_uid=null, to_uid=to_uid, team_id=team_id, type=TEAM_WITHDRAW`）
- 支持幂等（`client_txn_id` 全局唯一）

---

#### 5.8.4 查询流水（个人/团队）

```http
GET /api/transfer/history?scope=user&page=1&size=20
Authorization: Bearer <access_token>
```

> **说明**: 基于 `transactions` 表查询流水。  
> - `scope=user`: 返回与当前用户相关的流水（`from_uid` 或 `to_uid` 命中）  
> - `scope=team`: 返回与团队相关的流水（`team_id` 命中），必须是团队成员  

**查询参数**:
- `scope`: `user` 或 `team`（默认 `user`）
- `team_id`: 团队ID（`scope=team` 时可选，默认使用当前用户的 `team_id`）
- `types`: 类型筛选，逗号分隔（可选），例如 `TEAM_DEPOSIT,TEAM_WITHDRAW,TRANSFER`
- `page`: 页码（默认 1）
- `size`: 每页条数（默认 20，最大 100）

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "scope": "team",
    "page": 1,
    "size": 20,
    "total": 2,
    "list": [
      {
        "txn_id": 12347,
        "from_uid": null,
        "to_uid": 9876543210,
        "team_id": 1,
        "amount": 20.00,
        "type": "TEAM_WITHDRAW",
        "description": "报销",
        "status": "SUCCESS",
        "created_at": "2025-12-21T12:00:00"
      }
    ]
  },
  "message": "操作成功"
}
```

**错误响应**:
- `400 Bad Request` - `scope` 参数不合法（code=40001）
- `400 Bad Request` - 未加入任何团队（scope=team 时，code=40011）
- `403 Forbidden` - 只能查询自己所在团队的流水（code=40301）
- `404 Not Found` - 团队不存在（code=40405）

### 5.9 破壁者接口 (Breaker)

> **认证要求**: 所有接口需要 Bearer Token

#### 5.9.1 获取游戏配置

```http
GET /api/breaker/config
Authorization: Bearer <access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "game_enabled": true,
    "max_sessions_per_user": 5
  }
}
```

---

#### 5.9.2 创建会话

```http
POST /api/breaker/sessions
Authorization: Bearer <access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "session_id": "session_abc123",
    "created_at": "2025-01-20T10:00:00"
  },
  "message": "会话创建成功"
}
```

---

#### 5.9.3 获取会话列表

```http
GET /api/breaker/sessions?status=active&page=1&size=20
Authorization: Bearer <access_token>
```

**查询参数**:
- `status`: 会话状态（可选），值：`active`、`completed`、`all`
- `page`: 页码（默认 1）
- `size`: 每页数量（默认 20，最大 100）

---

#### 5.9.4 获取会话历史

```http
GET /api/breaker/sessions/{session_id}/history
Authorization: Bearer <access_token>
```

---

#### 5.9.5 发送消息

```http
POST /api/breaker/chat
Authorization: Bearer <access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "session_id": "session_abc123",
  "message": "你好，破壁者"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "reply": "你好，我是破壁者...",
    "current_level": 1,
    "total_bk": 10.00
  },
  "message": "消息处理成功"
}
```

---

#### 5.9.6 获取兑换码

```http
GET /api/breaker/codes?status=unused
Authorization: Bearer <access_token>
```

**查询参数**:
- `status`: 兑换码状态（可选），值：`unused`、`used`、`all`

---

### 5.10 塔罗牌接口 (Tarot)

> **认证要求**: 所有接口需要 Bearer Token

#### 5.10.1 获取塔罗牌配置

> **钱包类型**: 💰 **用户钱包**（仅查询余额）  
> **权限要求**: 所有已登录用户

```http
GET /tarot/config
Authorization: Bearer <access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "spinCost": 10.00,
    "userBalance": 100.00,
    "unlockedCards": [1, 2, 3],
    "cards": [
      {
        "id": 1,
        "weight": 0.5,
        "prize": 0,
        "prizeText": "谢谢参与"
      }
    ]
  }
}
```

---

#### 5.10.2 抽卡

> **钱包类型**: 💰 **用户钱包**（扣除费用，可能获得奖励）  
> **权限要求**: 所有已登录用户  
> **资金流向**: 用户钱包扣除费用，可能获得BK奖励返回用户钱包

```http
POST /tarot/draw
Authorization: Bearer <access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "cost": 10.00
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "cardId": 1,
    "prize": 20,
    "prizeType": "bk",
    "newBalance": 110.00,
    "isNewCard": true
  },
  "message": "抽卡成功"
}
```

**业务逻辑**:
- 从用户钱包（`users.bk_balance`）扣除抽卡费用（默认10 BK）
- 如果抽到BK奖励，直接增加到用户钱包
- 记录抽卡历史
- 更新用户已解锁卡牌列表

---

#### 5.10.3 获取抽卡历史

```http
GET /tarot/history
Authorization: Bearer <access_token>
```

---

### 5.11 红包接口 (Red Packet)

> **认证要求**: 所有接口需要 Bearer Token

#### 5.11.1 检查红包

> **钱包类型**: 🏛️ **系统金库** ➡️ 💰 **用户钱包**（仅查询，不扣费）  
> **权限要求**: 所有已登录用户

```http
GET /api/v1/game/red-packet/check
Authorization: Bearer <access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "has_active": true,
    "event_id": 1,
    "type": "random",
    "remaining_packets": 45,
    "remaining_amount": 180.5,
    "total_packets": 50,
    "user_claimed": false,
    "expires_at": "2024-12-16T11:00:00"
  }
}
```

**无活跃红包时的响应** (200):
```json
{
  "code": 0,
  "data": {
    "has_active": false
  }
}
```

**字段说明**:
- `type`: 红包类型，`random`（随机金额）或 `fixed`（固定金额）
- `user_claimed`: 当前用户是否已领取过该红包

---

#### 5.11.2 领取红包

> **钱包类型**: 🏛️ **系统金库** ➡️ 💰 **用户钱包**  
> **权限要求**: 所有已登录用户  
> **资金流向**: 系统金库 → 用户钱包

```http
POST /api/v1/game/red-packet/claim
Authorization: Bearer <access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "success": true,
    "event_id": 1,
    "amount": 4.5,
    "message": "恭喜获得 4.5 BK！"
  }
}
```

**失败响应** (200):
```json
{
  "code": 0,
  "data": {
    "success": false,
    "amount": 0,
    "message": "红包已抢完"
  }
}
```

**业务逻辑**:
- 从系统金库（UID: 899733）转出随机金额到用户钱包
- 每个用户每个红包活动只能领取一次
- 使用乐观锁机制防止并发问题
- 创建交易记录和领取记录
- 如果红包已抢完或用户已领取过，返回 `success: false`

---

#### 5.11.3 获取我的红包记录

```http
GET /api/v1/game/red-packet/my-claims
Authorization: Bearer <access_token>
```

---

### 5.12 成就接口 (Achievement)

#### 5.12.1 获取成就列表

```http
GET /api/v1/achievements?owner_id=1234567890&type=wealth
```

**查询参数**:
- `owner_id`: 筛选特定用户/团队的成就（可选）
- `type`: 筛选特定类型的成就（可选）

**成功响应** (200):
```json
{
  "code": 0,
  "data": [
    {
      "achievement_id": 1,
      "type": "wealth",
      "title": "财富新星",
      "description": "个人BK余额达到100",
      "owner_id": 1234567890,
      "owner_type": "user",
      "status": "unlocked",
      "unlocked_at": "2025-01-20T10:00:00"
    }
  ]
}
```

---

### 5.13 广告接口 (Advertisement)

> **认证要求**: 所有接口需要 Bearer Token  
> **注意**: 广告系统使用**团队钱包**（`teams.total_bk_balance`）扣费；用户的 `users.balance` 为历史遗留字段（ads 分支），不作为 BoHack BK 体系的正式钱包。

#### 5.13.1 获取广告报价

```http
GET /api/v1/game/advertisements/quote
Authorization: Bearer <access_token>
```

> **钱包类型**: 💰 **用户钱包**（仅查询，不扣费）  
> **权限要求**: 所有已登录用户（通常由参赛者在组队后购买）

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "unit_price": 10.00,
    "fixed_duration": 20,
    "total_cost": 200.00,
    "ddf": 1.5
  }
}
```

**说明**:
- 单价计算：`unit_price = Base_Price × DDF`（Base_Price 默认 10.00 BK/分钟，可通过管理员配置 `ad_base_price` 调整）
- 固定时长：20 分钟
- 总价：`total_cost = unit_price × 20`
- `ddf`: 当前动态难度因子（Dynamic Difficulty Factor）

---

#### 5.13.2 购买广告

```http
POST /api/v1/game/advertisements
Authorization: Bearer <access_token>
Content-Type: application/json
```

> **钱包类型**: 🏢 **团队钱包**（扣除费用）  
> **权限要求**: `contestant`（必须已加入团队）  
> **资金流向**: 团队钱包扣除费用

**请求体**:
```json
{
  "content_text": "我们的项目很棒！",
  "content_image_url": "http://www.bohack.top/uploads/ad.jpg",
  "projectId": 123
}
```

**字段说明**:
- `content_text` (必填): 广告文本内容，1-50字符
- `content_image_url` (可选): 广告图片URL
- `projectId` (可选): 关联的项目ID，如果不提供，会自动使用用户的第一个项目

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "ad_id": 1,
    "cost": 200.00,
    "duration_minutes": 20,
    "end_time": "2025-01-20T10:20:00",
    "message": "广告购买成功"
  }
}
```

**业务逻辑**:
- 从团队钱包（`teams.total_bk_balance`）扣除广告费用（单位：BK）
- 固定时长：20 分钟
- 单价计算：`unit_price = Base_Price × DDF`（Base_Price 默认 10.00 BK/分钟，可由管理员配置 `ad_base_price` 调整）
- 总价：`total_cost = unit_price × 20`
- 创建广告记录，状态为 "ON"
- 如果团队余额不足，返回 402 错误

**错误响应**:
- `402 Payment Required` - 余额不足
- `404 Not Found` - 未找到关联项目

**注意**: BoHack BK 的正式钱包字段为 `users.bk_balance`（用户钱包）与 `teams.total_bk_balance`（团队钱包），请避免在新逻辑中使用 `users.balance`。

---

#### 5.13.3 获取当前广告

```http
GET /api/v1/game/advertisements/current
```

> **认证要求**: 无需认证（公开接口）

**成功响应** (200):
```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "title": "我们的项目很棒！",
      "imageUrl": "http://www.bohack.top/uploads/ad.jpg",
      "linkUrl": "https://project.demo.com",
      "impressions": 100,
      "clicks": 10
    }
  ]
}
```

**说明**:
- 返回当前有效的广告（状态为 "ON" 且未过期）
- 按权重（weight）和创建时间排序
- 公开接口，无需认证

---

#### 5.13.4 记录广告曝光

```http
POST /api/v1/game/advertisements/{ad_id}/impression
```

> **认证要求**: 无需认证（公开接口）

**说明**: 记录广告曝光次数，自动增加 `impressions` 字段

---

#### 5.13.5 记录广告点击

```http
POST /api/v1/game/advertisements/{ad_id}/click
```

> **认证要求**: 无需认证（公开接口）

**说明**: 记录广告点击次数，自动增加 `clicks` 字段

---

### 5.14 公共接口 (Public)

> **认证要求**: 无需认证

#### 5.14.1 获取当前时间轴

```http
GET /api/public/timeline/current
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "current_server_time": 1705744800000,
    "current_phase": {
      "id": "phase_coding",
      "name": "Coding & Focus Time",
      "description": "专注编码时间",
      "start_time": 1705744800000,
      "end_time": 1705759200000,
      "type": "coding"
    },
    "next_phase": {
      "name": "Demo Time",
      "start_time": 1705759200000
    }
  }
}
```

---

#### 5.14.2 获取排行榜

```http
GET /api/public/rankings?type=wealth&limit=20
```

> **认证要求**: 无需认证（公开接口）

**查询参数**:
- `type`: 排行榜类型，枚举值：`wealth`（财富榜）、`investment`（投资回报率榜），必填
- `limit`: 返回数量限制（默认 20，最大 100）

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "rank": 1,
        "name": "创新团队",
        "avatar": "",
        "value": 5000,
        "trend": "stable"
      }
    ]
  }
}
```

**说明**:
- `wealth` 类型：按团队钱包余额（`teams.total_bk_balance`）排序
- `investment` 类型：按投资回报率排序（ROI百分比）
- `trend` 字段：目前固定返回 "stable"，未来可能实现趋势计算

---

#### 5.14.3 获取看板配置

```http
GET /api/public/dashboard/config
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "sponsors": [
      {
        "id": 1,
        "name": "TechCorp",
        "logo": "https://example.com/logo.png",
        "tier": "gold"
      }
    ]
  }
}
```

---

### 5.15 管理员接口 (Admin)

> **认证要求**: 需要管理员权限（`isAdmin = true`）

#### 5.15.1 管理员健康检查

```http
GET /admin/ping
Authorization: Bearer <admin_access_token>
```

---

#### 5.15.2 获取统计数据

```http
GET /admin/stats
Authorization: Bearer <admin_access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "total_users": 1523,
    "total_projects": 456,
    "total_registrations": 789,
    "pending_registrations": 45,
    "approved_registrations": 620,
    "rejected_registrations": 124
  }
}
```

---

#### 5.15.3 报名管理

##### 获取报名列表

```http
GET /admin/registrations?status=pending&page=1
Authorization: Bearer <admin_access_token>
```

##### 获取报名详情

```http
GET /admin/registrations/{registrationId}
Authorization: Bearer <admin_access_token>
```

##### 审核报名

```http
PUT /admin/registrations/{registrationId}/audit?status=approved&role=contestant
Authorization: Bearer <admin_access_token>
```

**查询参数**:
- `status`: 审核状态，枚举值：`approved`、`rejected`、`pending`
- `role` (可选): 用户角色，枚举值：`visitor`、`contestant`、`experiencer`

**业务逻辑**:
- 如果提供了 `role` 参数，使用指定的角色
- 如果未提供 `role` 参数，根据审核状态自动设置：
  - `approved` → 自动设置为 `contestant`
  - `rejected` → 自动设置为 `experiencer`
  - `pending` → 保持原角色不变

##### 更新报名备注

```http
PUT /admin/registrations/{registrationId}?note=Updated note content
Authorization: Bearer <admin_access_token>
```

##### 删除报名

```http
DELETE /admin/registrations/{registrationId}
Authorization: Bearer <admin_access_token>
```

##### 管理员创建报名

```http
POST /admin/registrations
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "uid": 1234567890,
  "note": "Admin created registration for user",
  "attachment_ids": [301, 302]
}
```

---

#### 5.15.4 用户管理

##### 获取用户列表

```http
GET /admin/users?page=1
Authorization: Bearer <admin_access_token>
```

##### 更新用户角色

```http
PUT /admin/users/{uid}/role?role=contestant
Authorization: Bearer <admin_access_token>
```

##### 管理员为用户签到

```http
POST /admin/users/{uid}/check-in
Authorization: Bearer <admin_access_token>
```

**业务逻辑**:
- 不检查比赛开始时间
- 不需要二维码
- 根据用户角色自动发放初始BK

---

#### 5.15.5 项目管理

##### 获取项目列表

```http
GET /admin/projects?page=1&page_size=20
Authorization: Bearer <admin_access_token>
```

##### 获取项目详情

```http
GET /admin/projects/{projectId}
Authorization: Bearer <admin_access_token>
```

##### 更新项目

```http
PUT /admin/projects/{projectId}
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**（所有字段可选）:
```json
{
  "title": "Updated Project Title",
  "description": "Updated description",
  "repoUrl": "https://github.com/new-repo",
  "demoUrl": "https://new-demo.com"
}
```

##### 删除项目

```http
DELETE /admin/projects/{projectId}
Authorization: Bearer <admin_access_token>
```

##### 标记项目为优秀

```http
PUT /api/v1/admin/projects/{project_id}/mark-excellent
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "is_excellent": true
}
```

---

#### 5.15.6 游戏管理

##### 发放BK

```http
POST /admin/game/bk/issue
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

> **钱包类型**: 💰 **用户钱包**（凭空创造BK）  
> **权限要求**: 管理员  
> **资金流向**: 凭空创造 → 用户钱包（不经过系统金库）

**请求体**:
```json
{
  "to_uid": 1234567890,
  "amount": 100.00,
  "reason": "奖励"
}
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "issued": true,
    "to_uid": 1234567890,
    "amount": 100.00
  }
}
```

**业务逻辑**:
- 直接增加用户钱包余额（`users.bk_balance`），不经过系统金库
- 更新全局流通量（`GlobalState.circulating_bk`）
- 创建交易记录（`from_uid=None`，表示凭空创造）
- 这是一个通用接口，不检查签到状态，也不检查角色
- 如果需要为用户签到，建议使用 `/admin/users/{uid}/check-in` 接口

---

##### 更新游戏配置

```http
PUT /admin/game/config
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "ddf_base_bk": 1.0,
  "ad_base_price": 10.0
}
```

**字段说明**:
- `ddf_base_bk` (可选): DDF 基础值，用于计算动态难度因子
- `ad_base_price` (可选): 广告基础单价（BK/分钟），默认 10.0

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "ddf_base_bk": "1.0",
    "ad_base_price": "10.0"
  }
}
```

**说明**: 至少需要提供一个可更新的配置项

---

##### 设置比赛开始时间

```http
PUT /admin/game/competition-start-time
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "start_time": "2024-12-20T10:00:00"
}
```

---

##### 获取比赛开始时间

```http
GET /admin/game/competition-start-time
Authorization: Bearer <admin_access_token>
```

---

##### 触发事件

```http
POST /admin/game/events/trigger
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

> **钱包类型**: 🏛️ **系统金库** ➡️ 💰 **用户钱包** + 🏢 **团队钱包**  
> **权限要求**: 管理员  
> **资金流向**: 系统金库 → 团队成员用户钱包 + 团队钱包（剩余部分）

**请求体**:
```json
{
  "event_type": "red_packet",
  "payload": {
    "team_id": 1,
    "total_amount": 200.0
  }
}
```

**业务逻辑**:
- 将总金额平均分配给团队成员（用户钱包）
- 剩余的小数部分转入团队钱包
- 更新全局流通量

---

#### 5.15.7 红包管理

##### 创建红包活动

```http
POST /admin/game/red-packet/create
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

> **钱包类型**: 🏛️ **系统金库**（预扣总金额）  
> **权限要求**: 管理员  
> **资金流向**: 从系统金库预扣总金额，用户领取时再转出

**请求体**:
```json
{
  "total_amount": 200.0,
  "total_packets": 50,
  "expires_in_minutes": 30,
  "type": "random"
}
```

**字段说明**:
- `total_amount` (必填): 红包总金额
- `total_packets` (可选): 红包数量，默认 100
- `expires_in_minutes` (可选): 过期时间（分钟）
- `type` (可选): 红包类型，`random`（随机金额）或 `fixed`（固定金额），默认 `random`

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "event_id": 1,
    "total_amount": 200.0,
    "total_packets": 50,
    "status": "active",
    "type": "random",
    "expires_at": "2024-12-16T11:00:00",
    "created_at": "2024-12-16T10:30:00"
  },
  "message": "红包创建成功"
}
```

**业务逻辑**:
- 检查系统金库余额是否充足
- 创建红包活动记录（状态为 "active"）
- 用户领取时从系统金库转出到用户钱包
- 红包金额从系统金库预扣（实际领取时才转出）

---

##### 获取红包活动列表

```http
GET /admin/game/red-packet/events
Authorization: Bearer <admin_access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": [
    {
      "event_id": 1,
      "total_amount": 200.0,
      "remaining_amount": 180.5,
      "total_packets": 50,
      "remaining_packets": 45,
      "status": "active",
      "created_by": "admin",
      "created_at": "2024-12-16T10:30:00",
      "expires_at": "2024-12-16T11:00:00"
    }
  ]
}
```

**说明**: 返回最近50条红包活动记录，按创建时间倒序排列

---

##### 获取红包活动统计

```http
GET /admin/game/red-packet/events/{event_id}/statistics
Authorization: Bearer <admin_access_token>
```

**路径参数**:
- `event_id`: 红包活动ID

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "event_id": 1,
    "total_amount": 200.0,
    "claimed_amount": 19.5,
    "remaining_amount": 180.5,
    "total_packets": 50,
    "claimed_packets": 5,
    "remaining_packets": 45,
    "average_amount": 3.9
  }
}
```

---

#### 5.15.8 金库管理

##### 查询金库余额

```http
GET /admin/game/treasury/balance
Authorization: Bearer <admin_access_token>
```

**成功响应** (200):
```json
{
  "code": 0,
  "data": {
    "treasury_uid": 899733,
    "treasury_username": "test1",
    "balance": 10000.00
  }
}
```

---

##### 向金库充值

```http
POST /admin/game/treasury/deposit
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "amount": 1000.0,
  "reason": "初始充值"
}
```

---

##### 查询金库交易记录

```http
GET /admin/game/treasury/transactions
Authorization: Bearer <admin_access_token>
```

---

#### 5.15.9 团队管理

##### 获取团队列表

```http
GET /admin/teams
Authorization: Bearer <admin_access_token>
```

---

#### 5.15.10 阶段管理

##### 创建阶段

```http
POST /admin/phases
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "id": "phase_coding",
  "name": "Coding & Focus Time",
  "description": "专注编码时间",
  "start_time": "2024-12-20T10:00:00",
  "end_time": "2024-12-20T14:00:00",
  "type": "coding"
}
```

---

##### 获取阶段列表

```http
GET /admin/phases
Authorization: Bearer <admin_access_token>
```

---

##### 更新阶段

```http
PUT /admin/phases/{phase_id}
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

---

##### 删除阶段

```http
DELETE /admin/phases/{phase_id}
Authorization: Bearer <admin_access_token>
```

---

#### 5.15.11 赞助商管理

##### 创建赞助商

```http
POST /admin/sponsors
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "name": "TechCorp",
  "logo": "https://example.com/logo.png",
  "tier": "gold"
}
```

**tier 取值**: `gold`、`silver`、`bronze`

---

##### 获取赞助商列表

```http
GET /admin/sponsors
Authorization: Bearer <admin_access_token>
```

---

##### 更新赞助商

```http
PUT /admin/sponsors/{sponsor_id}
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

---

##### 删除赞助商

```http
DELETE /admin/sponsors/{sponsor_id}
Authorization: Bearer <admin_access_token>
```

---

#### 5.15.12 成就管理

##### 计算成就

```http
POST /api/v1/admin/achievements/compute
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

**请求体**:
```json
{
  "scope": "all",
  "lock": false,
  "achievement_type": null
}
```

**scope 取值**: `all`（计算所有成就）、`specific_type`（计算特定类型）

---

##### 标记破壁先锋成就

```http
POST /api/v1/admin/achievements/breaker-pioneer/{team_id}
Authorization: Bearer <admin_access_token>
```

---

##### 锁定成就

```http
POST /api/v1/admin/achievements/lock?achievement_type=wealth
Authorization: Bearer <admin_access_token>
```

---

#### 5.15.13 文件管理

##### 获取用户上传文件列表

```http
GET /admin/uploads/{uid}/list?context=registration
Authorization: Bearer <admin_access_token>
```

---

## 6. 错误代码

| 错误代码 | HTTP 状态码 | 说明                              |
| -------- | ----------- | --------------------------------- |
| 0        | 200         | 成功                              |
| 40001    | 400         | 一般错误请求                      |
| 40002    | 400         | 注册失败（验证码错误/用户已存在） |
| 40003    | 400         | 密码重置失败                      |
| 40004    | 400         | 签到失败                          |
| 40005    | 400         | 报名创建失败（附件问题）          |
| 40007    | 400         | 审核状态无效                      |
| 40008    | 400         | 管理员创建报名失败                |
| 40009    | 400         | 角色值无效                        |
| 40011    | 400         | 未加入任何团队                    |
| 40012    | 400         | 团队暂无成员                      |
| 40101    | 401         | 登录失败（用户名/密码错误）       |
| 40201    | 402         | 团队余额不足                      |
| 40301    | 403         | 只有参赛者可以创建团队            |
| 40302    | 403         | 只有参赛者可以加入团队            |
| 40303    | 403         | 团队队长不是参赛者                |
| 40401    | 404         | 项目不存在                        |
| 40402    | 404         | 报名不存在                        |
| 40403    | 404         | 报名记录不存在                    |
| 40404    | 404         | 项目不存在（管理员操作）          |
| 40405    | 404         | 团队不存在                        |
| 40406    | 404         | 用户不存在                        |
| 40407    | 404         | 用户不存在                        |
| 40408    | 404         | 红包活动不存在                    |
| 40409    | 404         | 系统金库账号不存在                |
| 40901    | 409         | 邮箱已被注册                      |
| 40902    | 409         | 用户名已被占用                    |
| 40903    | 409         | 用户已提交报名                    |
| 40904    | 409         | 阶段ID已存在                      |
| 42201    | 422         | 未提供用户名或邮箱                |
| 42202    | 422         | 内容不能为空                      |
| 42203    | 422         | 参数不合法                        |
| 42204    | 422         | 至少提供一个可更新的配置项        |
| 42205    | 422         | 不支持的事件类型                  |
| 42206    | 422         | 参数不合法                        |
| 42207    | 422         | 缺少必填参数                      |
| 42208    | 422         | 参数格式错误                      |
| 42209    | 422         | 参数格式错误                      |
| 42210    | 422         | 缺少必填参数                      |
| 42211    | 422         | tier 值无效                       |
| 42901    | 429         | 验证码发送过于频繁                |
| 50001    | 500         | 服务器内部错误                    |
| 50002    | 500         | 创建会话失败                      |
| 50003    | 500         | 获取会话列表失败                  |
| 50004    | 500         | 项目更新失败                      |
| 50005    | 500         | 项目删除失败                      |
| 50006    | 500         | 报名操作失败                      |
| 50007    | 500         | 更新失败                          |
| 50008    | 500         | 创建失败                          |
| 50301    | 503         | 破壁者挑战暂未开启或维护中        |

---

## 7. 响应格式

### 6.1 统一响应结构

所有 API 响应均采用以下格式：

```json
{
  "code": 0,
  "data": { },
  "message": "操作成功"
}
```

**字段说明**:
- `code`: 错误代码，0 表示成功，非 0 表示错误
- `data`: 响应数据，可以是对象、数组或 null
- `message`: 提示信息，成功时可为 null

### 6.2 成功响应示例

```json
{
  "code": 0,
  "data": {
    "uid": 1234567890,
    "username": "john_doe"
  },
  "message": "操作成功"
}
```

### 6.3 错误响应示例

```json
{
  "code": 40101,
  "data": null,
  "message": "用户名或密码错误"
}
```

---

## 附录

### A. 时间格式

所有时间字段采用 ISO 8601 格式（UTC 时区）：

```
2024-12-03T20:55:00
```

### B. 环境变量配置

关键环境变量（`.env.mysql` 文件）：

```ini
# JWT 配置
SECURITY_KEY=<至少32字符>
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# 数据库
DATABASE_URL=mysql+pymysql://user:pass@host:3306/db?charset=utf8mb4

# 文件上传
UPLOAD_DIR=uploads/
PUBLIC_BASE_URL=http://www.bohack.top
MAX_UPLOAD_SIZE=10485760

# 邮件服务
MAIL_USERNAME=noreply@bohack.top
MAIL_PASSWORD=<password>
MAIL_SERVER=smtp.feishu.cn
MAIL_PORT=465

# 验证码
VERIFICATION_CODE_EXPIRE_MINUTES=5
VERIFICATION_CODE_MIN_INTERVAL_SECONDS=60

# DeepSeek API（破壁者）
DEEPSEEK_API_KEY=your_deepseek_api_key

# Redis（可选，用于限流）
REDIS_URL=redis://localhost:6379/0
```

### C. 自动 API 文档

访问以下 URL 查看自动生成的交互式文档：

- **Swagger UI**: `http://www.bohack.top/docs`
- **ReDoc**: `http://www.bohack.top/redoc`

---

**文档版本**: v2.0  
**最后更新**: 2025-01-20  
**维护者**: BoHack Team

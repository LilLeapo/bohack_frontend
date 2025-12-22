# 直播看板页面 API 接口文档

## 概述

本文档描述了 `/live` 直播看板页面所需的所有后端接口。该页面用于实时展示活动进度、排行榜和赞助商信息。

**基础URL:** `/api/public`

**认证:** 所有接口均为公开接口，无需认证（但前端可能会传递 token，后端可忽略）

---

## 接口列表

### 1. 获取当前时间轴状态

#### 功能描述
获取活动当前进行中的阶段信息、下一阶段信息以及服务器当前时间。用于显示倒计时、进度条和阶段描述。

#### 接口信息
- **URL:** `/public/timeline/current`
- **方法:** `GET`
- **轮询频率:** 30秒
- **是否需要认证:** 否

#### 请求参数
无

#### 响应格式

**成功响应 (200 OK):**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "current_server_time": 1734192000000,
    "current_phase": {
      "id": "phase_coding",
      "name": "Coding & Focus Time",
      "description": "专注编码时间，创造你的作品！",
      "start_time": 1734192000000,
      "end_time": 1734206400000,
      "type": "coding"
    },
    "next_phase": {
      "name": "投资市场开放",
      "start_time": 1734206400000
    }
  }
}
```

**字段说明:**

| 字段路径 | 类型 | 必填 | 说明 |
|---------|------|------|------|
| `code` | number | 是 | 状态码，0表示成功 |
| `message` | string | 是 | 响应消息 |
| `data.current_server_time` | number | 是 | 服务器当前时间戳（毫秒） |
| `data.current_phase` | object \| null | 是 | 当前阶段信息，null表示无当前阶段 |
| `data.current_phase.id` | string | 是 | 阶段唯一标识符 |
| `data.current_phase.name` | string | 是 | 阶段名称（显示在页面中央） |
| `data.current_phase.description` | string | 是 | 阶段描述（显示在名称下方） |
| `data.current_phase.start_time` | number | 是 | 阶段开始时间戳（毫秒） |
| `data.current_phase.end_time` | number | 是 | 阶段结束时间戳（毫秒） |
| `data.current_phase.type` | string | 是 | 阶段类型，如：`coding`、`break`、`presentation`、`investment` 等 |
| `data.next_phase` | object \| null | 是 | 下一阶段信息，null表示无下一阶段 |
| `data.next_phase.name` | string | 是 | 下一阶段名称 |
| `data.next_phase.start_time` | number | 是 | 下一阶段开始时间戳（毫秒） |

**错误响应:**
```json
{
  "code": 500,
  "message": "服务器内部错误"
}
```

**样例数据:**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "current_server_time": 1734192000000,
    "current_phase": {
      "id": "phase_coding",
      "name": "Coding & Focus Time",
      "description": "专注编码时间，创造你的作品！",
      "start_time": 1734192000000,
      "end_time": 1734206400000,
      "type": "coding"
    },
    "next_phase": {
      "name": "投资市场开放",
      "start_time": 1734206400000
    }
  }
}
```

**业务逻辑说明:**
- `current_server_time` 用于前端计算时间偏移，确保倒计时准确
- 前端会根据 `current_phase.end_time` 和服务器时间计算倒计时
- 当 `current_phase` 为 null 时，前端会显示 "Loading..." 或默认状态
- `next_phase` 为 null 时，前端显示 "TBD"

---

### 2. 获取财富排行榜

#### 功能描述
获取团队 BK（虚拟货币）总资产排行榜，按资产从高到低排序。用于显示在页面左侧的"赛博大亨榜"。

#### 接口信息
- **URL:** `/public/rankings`
- **方法:** `GET`
- **轮询频率:** 15秒
- **是否需要认证:** 否

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `type` | string | 是 | 排行榜类型，固定值：`wealth` |
| `limit` | number | 否 | 返回数量限制，默认20，最大100 |

**请求示例:**
```
GET /public/rankings?type=wealth&limit=20
```

#### 响应格式

**成功响应 (200 OK):**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "rank": 1,
        "name": "Neural Ninjas",
        "avatar": "https://example.com/avatars/neural-ninjas.png",
        "value": 15400,
        "trend": "up"
      },
      {
        "rank": 2,
        "name": "Quantum Coders",
        "avatar": "",
        "value": 12800,
        "trend": "stable"
      },
      {
        "rank": 3,
        "name": "Cyber Phoenix",
        "avatar": "https://example.com/avatars/cyber-phoenix.png",
        "value": 11200,
        "trend": "up"
      }
    ]
  }
}
```

**字段说明:**

| 字段路径 | 类型 | 必填 | 说明 |
|---------|------|------|------|
| `code` | number | 是 | 状态码，0表示成功 |
| `message` | string | 是 | 响应消息 |
| `data.list` | array | 是 | 排行榜列表，按 rank 升序排列 |
| `data.list[].rank` | number | 是 | 排名，从1开始 |
| `data.list[].name` | string | 是 | 团队名称 |
| `data.list[].avatar` | string | 是 | 团队头像URL，空字符串表示无头像 |
| `data.list[].value` | number | 是 | BK总资产数值（整数） |
| `data.list[].trend` | string | 是 | 趋势：`up`（上升）、`down`（下降）、`stable`（稳定） |

**错误响应:**
```json
{
  "code": 400,
  "message": "参数错误：type必须为wealth或investment"
}
```

**样例数据:**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "rank": 1,
        "name": "Neural Ninjas",
        "avatar": "https://cdn.example.com/avatars/neural-ninjas.png",
        "value": 15400,
        "trend": "up"
      },
      {
        "rank": 2,
        "name": "Quantum Coders",
        "avatar": "",
        "value": 12800,
        "trend": "stable"
      },
      {
        "rank": 3,
        "name": "Cyber Phoenix",
        "avatar": "https://cdn.example.com/avatars/cyber-phoenix.png",
        "value": 11200,
        "trend": "up"
      },
      {
        "rank": 4,
        "name": "Binary Stars",
        "avatar": "",
        "value": 9800,
        "trend": "down"
      },
      {
        "rank": 5,
        "name": "Data Dragons",
        "avatar": "https://cdn.example.com/avatars/data-dragons.png",
        "value": 8500,
        "trend": "up"
      }
    ]
  }
}
```

**业务逻辑说明:**
- 排行榜按 `value` 从高到低排序
- `trend` 字段用于显示趋势图标（▲上升、▼下降、─稳定）
- `avatar` 为空字符串时，前端会显示团队名称的首字母作为头像
- 前端会为前3名显示特殊样式（金色、青色边框等）

---

### 3. 获取投资排行榜

#### 功能描述
获取投资回报率排行榜，按投资回报率从高到低排序。用于显示在页面左侧的"独具慧眼榜"。

#### 接口信息
- **URL:** `/public/rankings`
- **方法:** `GET`
- **轮询频率:** 15秒
- **是否需要认证:** 否

#### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `type` | string | 是 | 排行榜类型，固定值：`investment` |
| `limit` | number | 否 | 返回数量限制，默认20，最大100 |

**请求示例:**
```
GET /public/rankings?type=investment&limit=20
```

#### 响应格式

**成功响应 (200 OK):**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "rank": 1,
        "name": "Investor Alpha",
        "avatar": "https://example.com/avatars/investor-alpha.png",
        "value": 285,
        "trend": "up"
      },
      {
        "rank": 2,
        "name": "Shark Tank",
        "avatar": "",
        "value": 210,
        "trend": "up"
      },
      {
        "rank": 3,
        "name": "Bull Market",
        "avatar": "",
        "value": 175,
        "trend": "stable"
      }
    ]
  }
}
```

**字段说明:**

| 字段路径 | 类型 | 必填 | 说明 |
|---------|------|------|------|
| `code` | number | 是 | 状态码，0表示成功 |
| `message` | string | 是 | 响应消息 |
| `data.list` | array | 是 | 排行榜列表，按 rank 升序排列 |
| `data.list[].rank` | number | 是 | 排名，从1开始 |
| `data.list[].name` | string | 是 | 团队/投资者名称 |
| `data.list[].avatar` | string | 是 | 头像URL，空字符串表示无头像 |
| `data.list[].value` | number | 是 | 投资回报率百分比（整数），如 285 表示 +285% |
| `data.list[].trend` | string | 是 | 趋势：`up`（上升）、`down`（下降）、`stable`（稳定） |

**错误响应:**
```json
{
  "code": 400,
  "message": "参数错误：type必须为wealth或investment"
}
```

**样例数据:**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "rank": 1,
        "name": "Investor Alpha",
        "avatar": "https://cdn.example.com/avatars/investor-alpha.png",
        "value": 285,
        "trend": "up"
      },
      {
        "rank": 2,
        "name": "Shark Tank",
        "avatar": "",
        "value": 210,
        "trend": "up"
      },
      {
        "rank": 3,
        "name": "Bull Market",
        "avatar": "",
        "value": 175,
        "trend": "stable"
      },
      {
        "rank": 4,
        "name": "Golden Eye",
        "avatar": "https://cdn.example.com/avatars/golden-eye.png",
        "value": 142,
        "trend": "down"
      },
      {
        "rank": 5,
        "name": "Profit Prophet",
        "avatar": "",
        "value": 128,
        "trend": "up"
      }
    ]
  }
}
```

**业务逻辑说明:**
- 排行榜按 `value`（投资回报率）从高到低排序
- `value` 为百分比数值，前端会显示为 `+{value}%` 格式
- `trend` 字段用于显示趋势图标
- 前端会为前3名显示特殊样式

---

### 4. 获取看板配置（赞助商信息）

#### 功能描述
获取直播看板页面的配置信息，主要包括赞助商列表。赞助商信息会在页面右侧轮播展示。

#### 接口信息
- **URL:** `/public/dashboard/config`
- **方法:** `GET`
- **轮询频率:** 60秒
- **是否需要认证:** 否

#### 请求参数
无

#### 响应格式

**成功响应 (200 OK):**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "sponsors": [
      {
        "id": 1,
        "name": "TechCorp",
        "logo": "https://example.com/sponsors/techcorp-logo.png",
        "tier": "gold"
      },
      {
        "id": 2,
        "name": "InnovateLab",
        "logo": "https://example.com/sponsors/innovate-lab-logo.png",
        "tier": "gold"
      },
      {
        "id": 3,
        "name": "FutureFund",
        "logo": "",
        "tier": "silver"
      }
    ]
  }
}
```

**字段说明:**

| 字段路径 | 类型 | 必填 | 说明 |
|---------|------|------|------|
| `code` | number | 是 | 状态码，0表示成功 |
| `message` | string | 是 | 响应消息 |
| `data.sponsors` | array | 是 | 赞助商列表 |
| `data.sponsors[].id` | number | 是 | 赞助商唯一ID |
| `data.sponsors[].name` | string | 是 | 赞助商名称 |
| `data.sponsors[].logo` | string | 是 | Logo图片URL，空字符串表示无Logo |
| `data.sponsors[].tier` | string | 是 | 赞助等级：`gold`（金牌）、`silver`（银牌）、`bronze`（铜牌） |

**错误响应:**
```json
{
  "code": 500,
  "message": "服务器内部错误"
}
```

**样例数据:**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "sponsors": [
      {
        "id": 1,
        "name": "TechCorp",
        "logo": "https://cdn.example.com/sponsors/techcorp-logo.png",
        "tier": "gold"
      },
      {
        "id": 2,
        "name": "InnovateLab",
        "logo": "https://cdn.example.com/sponsors/innovate-lab-logo.png",
        "tier": "gold"
      },
      {
        "id": 3,
        "name": "FutureFund",
        "logo": "",
        "tier": "silver"
      },
      {
        "id": 4,
        "name": "StartupHub",
        "logo": "https://cdn.example.com/sponsors/startup-hub-logo.png",
        "tier": "bronze"
      }
    ]
  }
}
```

**业务逻辑说明:**
- 前端会每10秒自动轮播切换赞助商
- `logo` 为空字符串时，前端会显示赞助商名称的首字母
- `tier` 字段用于显示不同颜色的标签（gold=金色，silver=银色，bronze=橙色）
- 赞助商列表可以为空数组，前端会显示默认占位内容

---

## 通用响应格式

所有接口遵循统一的响应格式：

```json
{
  "code": number,      // 状态码：0=成功，非0=失败
  "message": string,   // 响应消息
  "data": object       // 响应数据（成功时）
}
```

### 状态码说明

| code | 说明 |
|------|------|
| 0 | 成功 |
| 400 | 请求参数错误 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 轮询说明

前端会对以下接口进行定时轮询：

| 接口 | 轮询间隔 | 说明 |
|------|---------|------|
| `/public/timeline/current` | 30秒 | 时间轴和倒计时需要实时更新 |
| `/public/rankings?type=wealth` | 15秒 | 排行榜需要频繁更新以保持实时性 |
| `/public/rankings?type=investment` | 15秒 | 排行榜需要频繁更新以保持实时性 |
| `/public/dashboard/config` | 60秒 | 配置信息更新频率较低 |

**建议:**
- 后端可以考虑实现缓存机制，减少数据库查询压力
- 对于排行榜接口，建议使用 Redis 等缓存，15秒更新一次缓存即可
- 时间轴接口建议使用缓存，30秒更新一次即可

---

## 错误处理

### 网络错误
当接口无法访问时，前端会显示 "Offline" 标识，并使用 Mock 数据作为降级方案。

### 数据为空
- `current_phase` 为 `null` 时，前端显示 "Loading..."
- `next_phase` 为 `null` 时，前端显示 "TBD"
- 排行榜列表为空数组时，前端显示空状态
- 赞助商列表为空数组时，前端显示默认占位内容

---

## 数据验证要求

### 时间戳
- 所有时间戳必须为毫秒级 Unix 时间戳（13位数字）
- `end_time` 必须大于 `start_time`
- `current_server_time` 应该尽可能接近服务器真实时间

### 排行榜
- `rank` 必须从1开始，连续递增
- `value` 必须为非负整数
- `trend` 只能是 `"up"`、`"down"` 或 `"stable"` 之一

### 赞助商
- `tier` 只能是 `"gold"`、`"silver"` 或 `"bronze"` 之一
- `id` 必须唯一且为正整数

---

## 测试建议

### 测试用例

1. **时间轴接口测试**
   - 测试有当前阶段的情况
   - 测试无当前阶段的情况（`current_phase: null`）
   - 测试无下一阶段的情况（`next_phase: null`）
   - 测试时间戳的准确性

2. **排行榜接口测试**
   - 测试 `type=wealth` 参数
   - 测试 `type=investment` 参数
   - 测试无效的 `type` 参数
   - 测试 `limit` 参数边界值（0, 1, 20, 100, 101）
   - 测试空列表返回

3. **配置接口测试**
   - 测试有赞助商的情况
   - 测试无赞助商的情况（空数组）
   - 测试不同 `tier` 值

### 性能要求
- 所有接口响应时间应 < 500ms
- 支持至少 100 并发请求
- 排行榜接口建议使用数据库索引优化查询

---

## 注意事项

1. **CORS 配置**: 确保后端允许前端域名进行跨域请求
2. **时间同步**: `current_server_time` 的准确性直接影响倒计时功能
3. **数据一致性**: 排行榜数据应保证实时性和准确性
4. **图片资源**: Logo 和头像 URL 应使用 HTTPS，确保安全加载
5. **缓存策略**: 建议对排行榜数据进行适当缓存，平衡实时性和性能

---

## 联系信息

如有疑问，请联系前端开发团队。

**文档版本:** v1.0  
**最后更新:** 2025-12-14

# BoHack Ad System - Backend Implementation Spec (FastAPI)

本文档旨在为后端开发提供精准的接口定义、数据模型变更及业务逻辑说明，确保前后端无缝对接。

## 1. 核心业务逻辑 (Business Logic)

### 1.1 定价机制 (Pricing)
- **Unit Price**: `Base_Price * DDF` (DDF = Current_Circulation / DDF_Base)
- **Fixed Duration**: 严格固定为 **20分钟**。
- **Total Cost**: `Unit_Price * 20`。

### 1.2 轮播逻辑 (Rotation)
- **筛选**: `status == 'ON'` AND `start_time <= NOW <= end_time`。
- **排序**: 
  1. `weight` DESC (权重高优先)
  2. `created_at` DESC (最新优先)

---

## 2. 数据库变更 (Database Schema)

建议使用 SQLAlchemy / Tortoise ORM 模型定义。

### Table: `advertisements`

| Field | Type | Default | Nullable | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | Integer | PK | No | Auto Increment |
| `content_text` | String(255) | - | No | Max 50 chars enforced on logic |
| `content_image_url` | String(512) | - | Yes | Optional image URL |
| `team_id` | Integer | - | No | FK to Teams |
| `start_time` | DateTime | NOW | No | UTC |
| `end_time` | DateTime | - | No | `start_time + 20min` |
| `status` | String(10) | 'ON' | No | Enum: 'ON', 'OFF' |
| `weight` | Integer | 1 | No | Priority (10=Pinned, 1=Normal) |
| `impressions` | Integer | 0 | No | Analytics counter |
| `clicks` | Integer | 0 | No | Analytics counter |
| `created_at` | DateTime | NOW | No | |

---

## 3. API 接口定义 (FastAPI)

Base URL: `/api/v1`

### 3.1 获取当前有效广告 (Get Active Ads)
*   **Endpoint**: `GET /game/advertisements/current`
*   **Description**: 获取当前需轮播的广告列表。
*   **Logic**: 
    *   Query `status='ON'` AND `end_time >= NOW`.
    *   Order by `weight DESC`, `created_at DESC`.
*   **Response Model**: `List[AdvertisementSchema]`

```python
class AdvertisementSchema(BaseModel):
    id: int
    content_text: str
    content_image_url: Optional[str]
    team_id: int
    link_url: Optional[str]
    start_time: datetime
    end_time: datetime
    status: str
    weight: int
```

### 3.2 获取广告报价 (Get Quote)
*   **Endpoint**: `GET /game/advertisements/quote`
*   **Description**: 前端轮询或弹窗打开时调用，获取当前一口价。
*   **Response Model**:

```python
class AdQuoteResponse(BaseModel):
    unit_price: float  # e.g., 10.0
    fixed_duration: int = 20
    total_cost: float  # unit_price * 20
```

### 3.3 购买广告 (Buy Ad)
*   **Endpoint**: `POST /game/advertisements`
*   **Auth**: Requires `Contestant` role.
*   **Request Model**:

```python
class BuyAdRequest(BaseModel):
    content_text: str = Field(..., max_length=50)
    content_image_url: Optional[str] = None
    # No duration field! Backend enforces 20 min.
```

*   **Logic**:
    1. Calculate `current_unit_price` & `total_cost`.
    2. Check Team Balance >= `total_cost`.
    3. Deduct Balance.
    4. Create Ad: `start_time=NOW`, `end_time=NOW+timedelta(minutes=20)`.
*   **Response Model**:

```python
class BuyAdResponse(BaseModel):
    ad_id: int
    cost: float
    duration_minutes: int = 20
    end_time: datetime
```

### 3.4 数据上报 (Analytics) - *Fire & Forget*
*   **Endpoint**: `POST /game/advertisements/{ad_id}/impression`
    *   **Logic**: `UPDATE advertisements SET impressions = impressions + 1 WHERE id = ad_id`
*   **Endpoint**: `POST /game/advertisements/{ad_id}/click`
    *   **Logic**: `UPDATE advertisements SET clicks = clicks + 1 WHERE id = ad_id`

---

## 4. 管理员接口 (Admin - Optional but Recommended)

*   `PATCH /admin/advertisements/{ad_id}`
    *   Body: `{"status": "OFF"}` (下架)
    *   Body: `{"weight": 10}` (置顶)

## 5. Pydantic Models for Reference

```python
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class AdBase(BaseModel):
    content_text: str
    content_image_url: Optional[str] = None

class AdCreate(AdBase):
    pass

class AdPublic(AdBase):
    id: int
    team_id: int
    start_time: datetime
    end_time: datetime
    status: str
    weight: int
    
    class Config:
        orm_mode = True
```

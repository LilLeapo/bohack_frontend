# API 集成完成总结

## ✅ 已完成的工作

### 1. 基础设施搭建
- ✅ 安装 axios (使用 pnpm)
- ✅ 创建类型定义 (`src/types/api.ts`)
- ✅ 创建环境配置 (`.env` 和 `.env.production`)
- ✅ 创建 API 客户端 (`src/lib/api/client.ts`)
  - 自动添加 Bearer token
  - 统一错误处理
  - 401 自动跳转登录

### 2. 状态管理
- ✅ 创建 Zustand Auth Store (`src/stores/authStore.ts`)
  - 管理用户信息和 token
  - 支持从 localStorage 恢复状态
  - 提供 login/logout 方法

### 3. API 服务层
- ✅ Auth Service (`src/lib/api/authService.ts`)
  - 发送验证码
  - 用户注册
  - 用户登录（支持邮箱或用户名）
  - 获取用户信息

- ✅ Registration Service (`src/lib/api/registrationService.ts`)
  - 提交报名
  - 获取报名状态

### 4. 页面更新

#### SignupPage (注册账号)
- ✅ 添加用户名字段
- ✅ 添加验证码字段和发送功能
- ✅ 60秒倒计时
- ✅ 集成真实 API
- ✅ 注册成功后跳转到登录页
- ✅ 错误消息显示

#### LoginPage (登录)
- ✅ 支持邮箱或用户名登录
- ✅ 集成真实 API
- ✅ 登录成功后获取用户信息
- ✅ 存储 token 到 auth store
- ✅ 跳转到报名页面
- ✅ 错误消息显示

#### ProtectedRoute (路由保护)
- ✅ 使用 auth store 验证
- ✅ 检查 token 是否存在
- ✅ 未登录自动跳转到登录页

#### RegisterPage (黑客松报名)
- ✅ 检查是否已报名
- ✅ 已报名显示状态信息
- ✅ 自动填充用户邮箱
- ✅ 字段映射到 API 格式：
  - `teamName` ← fullName
  - `leader` ← needTeam === "no"
  - `note` ← 合并所有详细信息
- ✅ 集成真实 API
- ✅ 成功/错误消息显示

## 📁 文件结构

```
src/
├── types/
│   └── api.ts                          # API 类型定义
├── lib/
│   └── api/
│       ├── client.ts                   # Axios 客户端
│       ├── authService.ts              # 认证服务
│       └── registrationService.ts      # 报名服务
├── stores/
│   └── authStore.ts                    # 认证状态管理
├── pages/
│   ├── SignupPage.tsx                  # ✅ 已更新
│   ├── LoginPage.tsx                   # ✅ 已更新
│   └── RegisterPage.tsx                # ✅ 已更新
├── components/
│   └── auth/
│       └── ProtectedRoute.tsx          # ✅ 已更新
├── .env                                # 开发环境配置
└── .env.production                     # 生产环境配置
```

## 🔧 环境配置

### 开发环境 (.env)
```
VITE_API_BASE_URL=http://39.107.158.136:8000
```

### 生产环境 (.env.production)
```
VITE_API_BASE_URL=https://bohack.top
```

## 🚀 用户流程

### 1. 注册流程
1. 访问 `/signup`
2. 输入用户名和邮箱
3. 点击"发送验证码"（60秒倒计时）
4. 输入验证码、密码、确认密码
5. 提交注册
6. 注册成功后 3 秒自动跳转到登录页

### 2. 登录流程
1. 访问 `/login`
2. 输入邮箱或用户名 + 密码
3. 提交登录
4. 登录成功后自动获取用户信息
5. 存储 token 和用户信息到 store
6. 跳转到报名页面 `/register`

### 3. 报名流程
1. 必须先登录（ProtectedRoute 保护）
2. 访问 `/register`
3. 自动检查是否已报名
4. 如果已报名，显示报名状态
5. 如果未报名，显示报名表单
6. 填写详细信息
7. 提交报名（字段自动映射到 API 格式）
8. 显示成功消息

## 🔐 认证机制

- **Token 类型**: JWT Bearer Token
- **存储位置**: localStorage (access_token, refresh_token, user)
- **自动添加**: API 客户端自动在请求头添加 `Authorization: Bearer {token}`
- **401 处理**: 自动清除 token 并跳转到登录页

## 📝 字段映射 (RegisterPage)

前端表单 → API 格式：

```javascript
{
  teamName: fullName,           // 姓名作为团队名
  leader: needTeam === "no",    // 不需要队友 = 是队长
  note: `
    角色: ${role}
    经验: ${experience}
    联系方式: ${phone}

    技术栈/专长:
    ${techStack}

    参赛动机:
    ${motivation}
  `
}
```

## ⚠️ 注意事项

1. **开发环境验证码**: 在开发环境中，验证码会在控制台显示
2. **Token 刷新**: 当前未实现 token 自动刷新，需要后续添加
3. **错误处理**: 所有 API 错误都会显示在页面上
4. **重复报名**: 系统会自动检查并阻止重复报名

## 🧪 测试建议

- [ ] 测试注册流程（发送验证码、注册）
- [ ] 测试登录流程（邮箱登录、用户名登录）
- [ ] 测试未登录访问报名页（应跳转到登录页）
- [ ] 测试报名流程
- [ ] 测试重复报名（应显示已报名状态）
- [ ] 测试错误处理（网络错误、API 错误）
- [ ] 测试 token 过期（401 自动跳转）

## 📚 API 文档参考

详细 API 文档请查看: `API.md`

## 🎉 完成状态

所有 Phase 1-3 的任务已完成：
- ✅ Phase 1: 核心认证
- ✅ Phase 2: 用户注册
- ✅ Phase 3: 黑客松报名

Phase 4（用户资料管理、项目提交、图片上传）暂未实施，可根据需要后续添加。

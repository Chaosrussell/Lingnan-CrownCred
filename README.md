# Score Chain Frontend - 链上成绩与激励管理平台

一个基于 Next.js、Chakra UI v3、Wagmi 和以太坊区块链的教育激励平台前端应用。

## 🚀 功能特性

### 核心模块
- **成绩录入** - 单条/批量导入成绩，自动校验奖励规则
- **成绩查询与认证** - 链上成绩验证和报告导出
- **LNTC 奖励发放** - 自动或手动奖励发放，透明可追溯
- **兑换商城** - NFT 与实体商品兑换
- **个人中心** - 资产管理、档案管理和授权管理

### 技术特点
- ✅ Web3 钱包集成（Wagmi + MetaMask）
- ✅ 智能合约交互
- ✅ 链上事件推送
- ✅ 权限管理与访问控制
- ✅ 批量数据导入（Excel）
- ✅ 响应式设计

## 📦 项目结构

```
├── pages/                    # Next.js 页面
│   ├── index.tsx            # 首页 - 平台概览
│   ├── admin.tsx            # 管理员页面
│   ├── score-entry.tsx      # 成绩录入中心
│   └── _app.tsx             # 全局配置
├── components/              # React 组件
│   ├── Navbar.tsx           # 导航栏
│   ├── walletButton.tsx     # 钱包连接按钮
│   ├── access/              # 权限相关组件
│   │   └── PermissionGate.tsx
│   └── score-entry/         # 成绩录入相关组件
│       ├── SingleEntryForm.tsx
│       ├── BatchUploadPanel.tsx
│       └── EntryHistory.tsx
├── contexts/                # React Context
│   └── ChainContext.tsx     # 区块链全局状态
├── hooks/                   # 自定义 Hooks
│   └── useToast.ts          # Toast 通知
├── types/                   # TypeScript 类型
├── config/                  # 配置文件
└── styles/                  # 全局样式
```

## 🛠️ 技术栈

- **框架**: Next.js 16.0.3
- **UI 库**: Chakra UI v3.29.0
- **区块链**: Wagmi v2.19.4, Ethers v5.8.0
- **状态管理**: React Context, TanStack React Query
- **表单验证**: React Hook Form, Yup
- **数据处理**: XLSX（Excel 操作）
- **样式**: Chakra UI tokens
- **语言**: TypeScript

## 📋 快速开始

### 前置条件
- Node.js 18+
- npm 或 yarn
- MetaMask 或其他 Web3 钱包

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建生产版本
```bash
npm run build
npm start
```

### 代码检查
```bash
npm run lint
```

## 🔧 环境配置

在项目根目录创建 `.env.local` 文件：

```env
# 授权的钱包地址（逗号分隔）
NEXT_PUBLIC_AUTHORIZED_WALLETS=0x1111111111111111111111111111111111111111,0x2222222222222222222222222222222222222222

# 合约地址
NEXT_PUBLIC_SCORE_MANAGER_ADDRESS=0x...
NEXT_PUBLIC_REWARD_DISTRIBUTOR_ADDRESS=0x...
```

## 📖 使用说明

### 1. 登录系统
打开网页时会自动弹出登录界面，必须登录后才能使用功能。

**测试账号：**

**管理员账号：**
- 用户名: `admin` / 密码: `admin123`
- 用户名: `manager` / 密码: `manager123`

**学生账号：**
- 用户名: `student1` / 密码: `student123`
- 用户名: `student2` / 密码: `student123`
- 用户名: `test` / 密码: `test`

**注意：**
- 未登录用户只能浏览页面内容，无法使用任何功能
- 登录状态会保存在浏览器本地存储中，刷新页面后保持登录
- 可以在导航栏查看当前登录状态和退出登录

### 2. 连接钱包
点击导航栏右上角的"连接钱包"按钮，使用 MetaMask 连接。

### 3. 角色切换
使用导航栏的角色下拉菜单切换：
- **学生** - 查看个人成绩和奖励
- **管理员** - 录入和管理成绩
- **第三方** - 成绩查询和认证

### 4. 成绩录入
- **单条录入**: 填写表单直接提交
- **批量导入**: 上传 Excel 文件，支持自动校验
- **注意**: 成绩录入功能需要管理员角色登录

### 5. 兑换商城
连接钱包后可以使用 LNTC 兑换 NFT 或实体商品。

## 🔐 权限管理

系统通过多层权限控制保障安全：

### 登录认证
- **登录弹窗**: 打开网页时自动弹出，必须登录才能使用功能
- **功能保护**: 通过 `FeatureGuard` 组件限制未登录用户访问功能页面
- **角色验证**: 根据用户角色（管理员/学生）控制功能访问权限

### 钱包权限
系统通过 `PermissionGate` 组件控制访问：
- 检查钱包连接状态
- 验证地址是否在授权列表
- 提供清晰的权限提示

### 权限层级
1. **登录状态**: 未登录用户只能浏览，无法使用功能
2. **用户角色**: 管理员可访问管理功能，学生可访问学生功能
3. **钱包授权**: 特定功能需要连接授权钱包地址

## 📝 主要组件说明

### LoginModal（登录弹窗）
- 打开网页时自动弹出
- 支持管理员和学生两种角色登录
- 不允许关闭，必须登录才能继续

### AuthContext（认证上下文）
- 管理用户登录状态
- 提供登录/退出功能
- 持久化登录状态到 localStorage

### FeatureGuard（功能保护）
- 检查用户登录状态
- 验证用户角色权限
- 未登录或权限不足时显示提示

### Navbar（导航栏）
- 显示应用 Logo
- 角色切换下拉菜单
- 显示登录状态和用户名
- 退出登录按钮
- 钱包连接按钮

### WalletButton（钱包按钮）
- 连接/断开钱包
- 显示缩写地址
- 自动检测连接状态

### SingleEntryForm（单条录入表单）
- 实时成绩验证
- 自动奖励判定
- 表单状态管理

### BatchUploadPanel（批量导入面板）
- Excel 文件解析
- 数据校验
- 预览和确认

### EntryHistory（操作记录）
- 展示链上交易记录
- 支持 Etherscan 链接
- 交易状态跟踪

## 🚧 后续改进

- [ ] 集成真实的合约 ABI
- [ ] 完成链上交易逻辑
- [ ] 实现完整的 Toast 通知
- [ ] 添加分页和搜索功能
- [ ] 优化移动端体验
- [ ] 国际化支持（i18n）
- [ ] 深色模式支持

## 📄 许可证

MIT

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

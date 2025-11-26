# Lingnan CrownCred 项目架构说明

> 本文档用于绘制系统架构图，详细说明了系统的各个层级、组件和交互关系。

## 一、系统概述

**项目名称**: Lingnan CrownCred (原 Score Chain)  
**项目类型**: 基于区块链的教育激励管理平台  
**技术栈**: Next.js 16 + React 19 + TypeScript + Wagmi + Ethers.js + Chakra UI v3  
**区块链网络**: Sepolia 测试网

---

## 二、系统分层架构

### 2.1 展示层 (Presentation Layer)

#### 页面 (Pages)
- **首页** (`pages/index.tsx`)
  - 平台概览
  - 模块导航卡片
  - 功能展示
  
- **成绩录入中心** (`pages/score-entry.tsx`)
  - 单条录入表单
  - 批量导入面板
  - 成绩查询
  
- **个人中心** (`pages/profile.tsx`)
  - 用户信息展示
  - 成绩档案
  - 奖励记录
  - A课程列表
  
- **兑换商城** (`pages/shop.tsx`)
  - NFT商品展示
  - 实体商品展示
  - 商品兑换
  
- **NFT铸造** (`pages/nft-mint.tsx`)
  - NFT资格检查
  - NFT铸造功能
  
- **领取奖励** (`pages/claim.tsx`)
  - 链上奖励领取
  
- **管理员面板** (`pages/admin.tsx`)
  - A成绩记录管理

#### 组件层 (Components)
```
components/
├── access/              # 权限控制组件
│   ├── FeatureGuard.tsx      # 功能访问保护
│   └── PermissionGate.tsx    # 钱包权限门禁
├── score-entry/         # 成绩录入组件
│   ├── SingleEntryForm.tsx   # 单条录入表单
│   ├── BatchUploadPanel.tsx  # 批量导入面板
│   ├── EntryHistory.tsx      # 操作历史
│   └── ScoreQuery.tsx        # 成绩查询
├── shop/                # 商城组件
│   ├── ProductCard.tsx       # 商品卡片
│   └── AddProductForm.tsx    # 添加商品表单
├── Navbar.tsx           # 导航栏
├── LoginModal.tsx       # 登录弹窗
├── walletButton.tsx     # 钱包连接按钮
├── ClaimButton.tsx      # 领取奖励按钮
├── NFTMintButton.tsx    # NFT铸造按钮
└── NetworkChecker.tsx   # 网络检查器
```

---

### 2.2 业务逻辑层 (Business Logic Layer)

#### Context Providers (全局状态管理)
```
contexts/
├── AuthContext.tsx          # 用户认证上下文
│   ├── 登录/登出功能
│   ├── 用户角色管理
│   └── 登录状态持久化
├── ChainContext.tsx         # 区块链上下文
│   ├── 角色状态管理
│   └── 合约实例准备
├── ScoreContext.tsx         # 成绩管理上下文
│   ├── 成绩数据存储
│   ├── 成绩查询功能
│   └── 成绩CRUD操作
├── RewardContext.tsx        # 奖励管理上下文
│   ├── 奖励记录存储
│   ├── 奖励查询功能
│   └── 奖励计算逻辑
├── ShopContext.tsx          # 商城上下文
│   ├── 商品数据管理
│   └── 商品CRUD操作
└── I18nContext.tsx          # 国际化上下文
    ├── 中英文切换
    └── 翻译文本管理
```

#### 服务层 (Services)
```
services/
└── dataStore.ts            # 数据存储服务
    ├── JSON文件加载
    ├── localStorage管理
    ├── A成绩记录管理
    └── 数据验证与持久化
```

#### 工具层 (Utils)
```
utils/
└── gradeUtils.ts           # 成绩工具函数
    ├── 分数转字母等级
    ├── 奖励计算逻辑
    └── NFT资格判定
```

---

### 2.3 数据访问层 (Data Access Layer)

#### API Routes (Next.js API)
```
pages/api/
├── a_students/
│   └── write.ts           # A成绩写入API
├── wallet/
│   └── address.ts         # 钱包地址API
└── hello.ts               # 测试API
```

#### 数据存储
- **前端存储**: localStorage (缓存、临时数据)
- **静态数据**: `/public/data/*.json` (初始数据)
- **链上存储**: 以太坊区块链 (成绩、奖励记录)

---

### 2.4 区块链交互层 (Blockchain Layer)

#### 钱包集成
- **Wagmi v2.19.4**: React Hooks for Ethereum
- **MetaMask**: 浏览器钱包插件
- **网络**: Sepolia 测试网

#### 智能合约交互
```
合约列表:
├── GroupNFT_Improved.sol     # NFT铸造合约
├── AutoTokenDistributor      # 自动代币分发合约
└── NFTShop                   # NFT商城合约
```

#### 合约调用流程
1. **钱包连接** → `useAccount()` Hook
2. **网络检查** → 验证是否为 Sepolia 网络
3. **合约调用** → `useWriteContract()` Hook
4. **交易确认** → `useWaitForTransactionReceipt()` Hook
5. **状态更新** → 更新UI和本地状态

---

## 三、核心功能模块架构

### 3.1 用户认证与权限模块

```
┌─────────────────────────────────────┐
│         LoginModal (登录弹窗)        │
│  - 用户名/密码验证                   │
│  - 角色选择 (admin/student/third)    │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│       AuthContext (认证上下文)       │
│  - isAuthenticated                  │
│  - userRole                         │
│  - username                         │
│  - login() / logout()               │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   FeatureGuard (功能保护组件)        │
│  - 检查登录状态                      │
│  - 验证角色权限                      │
│  - 未授权时显示提示                  │
└─────────────────────────────────────┘
```

### 3.2 成绩管理模块

```
┌─────────────────────────────────────┐
│     成绩录入页面 (score-entry)       │
├─────────────────────────────────────┤
│  ┌──────────────────────────────┐  │
│  │  SingleEntryForm             │  │
│  │  - 单条成绩录入               │  │
│  │  - 实时验证                   │  │
│  └──────────────┬───────────────┘  │
│  ┌──────────────┴───────────────┐  │
│  │  BatchUploadPanel            │  │
│  │  - Excel批量导入             │  │
│  │  - 数据校验                  │  │
│  └──────────────┬───────────────┘  │
└─────────────────┼───────────────────┘
                  │
                  ▼
┌─────────────────────────────────────┐
│       ScoreContext (成绩上下文)      │
│  - scores[]                         │
│  - addScore()                       │
│  - searchScores()                   │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│    dataStore.ts (数据服务)           │
│  - localStorage                     │
│  - JSON文件                         │
└─────────────────────────────────────┘
```

### 3.3 区块链交互模块

```
┌─────────────────────────────────────┐
│      Wagmi Config (钱包配置)         │
│  - Sepolia 网络                     │
│  - Injected 连接器                  │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      useAccount() Hook              │
│  - address                          │
│  - isConnected                      │
│  - chainId                          │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   useWriteContract() Hook           │
│  - writeContract()                  │
│  - 交易哈希获取                     │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   useWaitForTransactionReceipt()    │
│  - 交易确认等待                     │
│  - 状态更新                         │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      智能合约 (Sepolia 链)           │
│  - GroupNFT                         │
│  - AutoTokenDistributor             │
│  - NFTShop                          │
└─────────────────────────────────────┘
```

### 3.4 NFT铸造模块

```
┌─────────────────────────────────────┐
│      NFT铸造页面 (nft-mint)          │
│  - 成绩信息展示                      │
│  - NFT资格检查                       │
│  - 等级选择 (NFT1/NFT2/NFT3)         │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│    NFTMintButton 组件                │
│  - 钱包连接检查                      │
│  - 网络验证                          │
│  - 资格验证                          │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   gradeUtils.calculateCumulative()   │
│  - 计算累计奖励                      │
│  - NFT资格判定                       │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   GroupNFT_Improved.sol              │
│  - mint() 函数                       │
│  - 自动分配 tokenId                  │
│  - 自动分配 URI                      │
└─────────────────────────────────────┘
```

---

## 四、数据流架构

### 4.1 用户登录流程
```
用户打开页面
    ↓
LoginModal 自动弹出
    ↓
输入用户名/密码/角色
    ↓
AuthContext.login()
    ↓
dataStore.fetchStudentsFromFile() / fetchAdminsFromFile()
    ↓
验证成功 → 保存到 localStorage
    ↓
更新 AuthContext 状态
    ↓
隐藏 LoginModal，显示主界面
```

### 4.2 成绩录入流程
```
管理员登录
    ↓
进入成绩录入页面
    ↓
填写/导入成绩数据
    ↓
SingleEntryForm / BatchUploadPanel
    ↓
数据验证
    ↓
ScoreContext.addScore()
    ↓
保存到 localStorage
    ↓
(可选) 调用智能合约上链
    ↓
显示成功提示
```

### 4.3 NFT铸造流程
```
学生登录
    ↓
连接钱包 (MetaMask)
    ↓
进入NFT铸造页面
    ↓
检查成绩和NFT资格
    ↓
选择NFT等级
    ↓
点击铸造按钮
    ↓
NFTMintButton.handleMint()
    ↓
useWriteContract({ mint() })
    ↓
等待交易确认
    ↓
更新UI状态
```

### 4.4 商品兑换流程
```
学生登录 + 连接钱包
    ↓
浏览商城商品
    ↓
选择商品并点击兑换
    ↓
ProductCard.handleRedeem()
    ↓
检查库存和余额
    ↓
调用智能合约 redeemNFT()
    ↓
支付代币 (value: price)
    ↓
等待交易确认
    ↓
更新商品库存和用户资产
```

---

## 五、状态管理架构

### 5.1 全局状态提供者层级
```
_app.tsx
  └─ ChakraProvider (UI主题)
      └─ WagmiConfig (区块链配置)
          └─ QueryClientProvider (数据查询)
              └─ I18nProvider (国际化)
                  └─ AuthProvider (认证)
                      └─ ShopProvider (商城)
                          └─ ScoreProvider (成绩)
                              └─ RewardProvider (奖励)
                                  └─ ChainProvider (区块链)
                                      └─ AppContent
                                          └─ 各页面组件
```

### 5.2 状态存储位置

| 数据类型 | 存储位置 | 说明 |
|---------|---------|------|
| 用户登录状态 | localStorage + AuthContext | 持久化登录 |
| 成绩数据 | localStorage + ScoreContext | 本地缓存 |
| 奖励记录 | localStorage + RewardContext | 本地缓存 |
| 商品数据 | ShopContext (内存) | 运行时状态 |
| 初始数据 | `/public/data/*.json` | 静态JSON文件 |
| 链上数据 | 以太坊区块链 | 永久存储 |

---

## 六、技术栈详解

### 6.1 前端框架
- **Next.js 16.0.3**: React全栈框架
  - 服务端渲染 (SSR)
  - 静态站点生成 (SSG)
  - API Routes
  
### 6.2 UI框架
- **Chakra UI v3.29.0**: React组件库
  - 响应式设计
  - 主题系统
  - 无障碍支持

### 6.3 区块链集成
- **Wagmi v2.19.4**: React Hooks for Ethereum
  - `useAccount()`: 钱包账户
  - `useWriteContract()`: 合约写入
  - `useReadContract()`: 合约读取
  - `useWaitForTransactionReceipt()`: 交易确认
  
- **Ethers.js v5.8.0**: 以太坊工具库
  - 单位转换 (wei ↔ ether)
  - 合约ABI处理

### 6.4 状态管理
- **React Context API**: 全局状态
- **TanStack React Query v5**: 服务器状态管理

### 6.5 数据处理
- **XLSX v0.18.5**: Excel文件解析
- **date-fns v4.1.0**: 日期处理

---

## 七、安全与权限架构

### 7.1 权限层级

```
Level 1: 未登录用户
  - 只能浏览页面内容
  - 无法使用任何功能

Level 2: 已登录用户
  - 根据角色分配权限
  - 学生: 查看成绩、兑换商品
  - 管理员: 录入成绩、管理商品
  - 第三方: 查询成绩、验证认证

Level 3: 钱包授权
  - 特定功能需要连接授权钱包
  - 成绩录入需要授权地址
  - NFT操作需要钱包签名
```

### 7.2 权限控制组件

- **FeatureGuard**: 检查登录状态和角色
- **PermissionGate**: 检查钱包连接和授权
- **AuthContext**: 管理认证状态

---

## 八、部署架构

### 8.1 开发环境
```
本地开发服务器 (localhost:3000)
  ├─ Next.js Dev Server
  ├─ Hot Reload
  └─ 本地JSON数据
```

### 8.2 生产环境建议
```
CDN/静态托管
  ├─ Next.js Build (静态导出)
  ├─ Vercel/Netlify 部署
  └─ API Routes (可选)

区块链网络
  └─ Sepolia 测试网
      ├─ 智能合约部署
      └─ RPC节点连接
```

---

## 九、架构图绘制要点

### 9.1 系统整体架构图
- **展示层**: 用户界面组件
- **业务逻辑层**: Context、Services、Utils
- **数据访问层**: API Routes、localStorage
- **区块链层**: Wagmi、智能合约

### 9.2 数据流图
- 用户操作 → 组件 → Context → Service → 存储/区块链
- 区块链事件 → Hook → Context → 组件 → UI更新

### 9.3 模块关系图
- 认证模块 ← → 其他所有模块
- 成绩模块 → 奖励模块 → NFT模块
- 商城模块 ← → 奖励模块

### 9.4 状态管理图
- Provider嵌套层级
- Context之间的依赖关系
- 状态更新流程

---

## 十、关键文件清单

### 核心配置文件
- `package.json` - 依赖管理
- `tsconfig.json` - TypeScript配置
- `next.config.ts` - Next.js配置
- `pages/_app.tsx` - 全局应用配置

### 主要页面
- `pages/index.tsx` - 首页
- `pages/score-entry.tsx` - 成绩录入
- `pages/profile.tsx` - 个人中心
- `pages/shop.tsx` - 商城
- `pages/nft-mint.tsx` - NFT铸造
- `pages/claim.tsx` - 领取奖励

### 核心服务
- `services/dataStore.ts` - 数据存储服务
- `contexts/*.tsx` - 全局状态管理
- `utils/gradeUtils.ts` - 业务逻辑工具

---

## 附录：技术术语说明

- **Wagmi**: React Hooks for Ethereum，简化Web3交互
- **ABI**: Application Binary Interface，合约接口定义
- **Sepolia**: 以太坊测试网络
- **Provider**: React Context提供者，用于全局状态
- **Hook**: React Hooks，函数式组件状态和副作用管理
- **RPC**: Remote Procedure Call，远程过程调用（区块链节点通信）

---

*本文档最后更新: 2024年*


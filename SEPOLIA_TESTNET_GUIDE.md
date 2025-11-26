# Sepolia 测试网使用指南

## 🔧 问题：MetaMask 显示主网而不是测试网

如果您在测试网部署了合约，但 MetaMask 显示的是主网（Ethereum Mainnet），需要切换到 Sepolia 测试网络。

## ✅ 解决方案

### 方法 1：使用前端自动切换（推荐）

系统已集成自动网络检测和切换功能：

1. **连接钱包后**，如果检测到网络不正确，页面顶部会显示红色警告框
2. **点击"切换到 Sepolia 测试网"按钮**，MetaMask 会弹出网络切换确认
3. **在 MetaMask 中确认切换**，钱包会自动切换到 Sepolia 测试网络

### 方法 2：手动在 MetaMask 中切换

如果自动切换失败，可以手动切换：

1. **打开 MetaMask 扩展**
2. **点击网络选择器**（通常显示当前网络名称，如 "Ethereum Mainnet"）
3. **选择 "Sepolia"** 测试网络
4. 如果列表中没有 Sepolia，点击"添加网络"或"显示测试网络"

### 方法 3：添加 Sepolia 网络到 MetaMask

如果 MetaMask 中没有 Sepolia 网络，可以手动添加：

**网络信息：**
- **网络名称**: Sepolia
- **RPC URL**: https://sepolia.infura.io/v3/YOUR_INFURA_KEY
  或使用公共 RPC: https://rpc.sepolia.org
- **链 ID**: 11155111
- **货币符号**: ETH
- **区块浏览器**: https://sepolia.etherscan.io

## 💰 获取 Sepolia 测试网 ETH

在测试网上进行交易仍需要支付 Gas 费用，但使用的是**测试网 ETH**（免费获取），不是主网 ETH。

### 测试网水龙头（Faucet）

1. **Sepolia Faucet**
   - https://sepoliafaucet.com/
   - 需要 GitHub 账号或 Twitter 账号

2. **Alchemy Sepolia Faucet**
   - https://sepoliafaucet.com/
   - 需要 Alchemy 账号（免费注册）

3. **Infura Sepolia Faucet**
   - https://www.infura.io/faucet/sepolia
   - 需要 Infura 账号

4. **Chainlink Faucet**
   - https://faucets.chain.link/sepolia
   - 需要邮箱验证

### 获取步骤

1. 访问任一水龙头网站
2. 输入您的钱包地址（Sepolia 测试网地址）
3. 完成验证（可能需要登录 GitHub/Twitter 或邮箱验证）
4. 等待几分钟，测试网 ETH 会发送到您的钱包
5. 通常每次可以获取 0.1-0.5 Sepolia ETH

## 🔍 如何确认网络是否正确

### 在 MetaMask 中检查

1. 打开 MetaMask
2. 查看网络名称，应该显示 **"Sepolia"**
3. 查看 Chain ID，应该是 **11155111**

### 在前端页面检查

1. 连接钱包后，页面顶部会显示网络检查组件
2. 如果网络正确，不会显示任何警告
3. 如果网络不正确，会显示红色警告框和切换按钮

## ⚠️ 重要提示

1. **测试网 ETH 是免费的**，但需要从水龙头获取
2. **主网 ETH 是真实的**，需要购买，不要在主网上测试
3. **确保合约地址正确**，测试网和主网的合约地址是不同的
4. **Gas 费用**：即使在测试网，也需要支付 Gas 费用（使用测试网 ETH）

## 🛠️ 前端网络检查功能

系统已集成以下功能：

- ✅ 自动检测当前网络
- ✅ 网络不匹配时显示警告
- ✅ 一键切换到 Sepolia 测试网
- ✅ 按钮自动禁用（网络不正确时）
- ✅ 显示当前网络信息

## 📝 合约地址（Sepolia 测试网）

- **NFT1 合约**: `0x2B3A3F6355C000220717df78F666f59513f90145`
- **NFT2 合约**: `0x88D21FD751428EdCE814baf8794fc406732dA97b`
- **NFT3 合约**: `0x34Ca605dd6E0E658C2946A4f4c552A7733f7be38`
- **自动分发合约**: `0x3AAa6867a78D0913ea5e0e07d7F17B4570d34d76`

## 🔗 有用的链接

- **Sepolia 区块浏览器**: https://sepolia.etherscan.io
- **Sepolia 网络信息**: https://chainlist.org/chain/11155111
- **MetaMask 下载**: https://metamask.io/download/





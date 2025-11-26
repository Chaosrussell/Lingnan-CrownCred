# NFT 自动铸造功能使用说明

## 📋 功能概述

已实现自动化的 NFT 铸造功能，用户只需点击按钮即可自动铸造 NFT，无需手动填写地址和 URI。

### ✨ 主要特性

1. **自动获取钱包地址**：使用当前连接的 MetaMask 钱包地址
2. **自动分配 tokenId**：合约自动递增 tokenId，不会重置
3. **自动生成 URI**：合约根据 tokenId 自动生成 tokenURI
4. **一键铸造**：点击按钮即可完成所有操作

## 🚀 快速开始

### 1. 配置合约地址

在项目根目录的 `.env.local` 文件中添加合约地址：

```env
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=0x你的合约地址
```

### 2. 访问 Mint 页面

启动开发服务器后，访问：
```
http://localhost:3000/nft-mint
```

### 3. 连接钱包并铸造

1. 点击导航栏右上角的"连接钱包"按钮
2. 在 MetaMask 中确认连接
3. 在 Mint 页面点击"铸造 NFT"按钮
4. 在 MetaMask 中确认交易
5. 等待交易确认，NFT 将自动铸造到你的钱包

## 📁 文件说明

### 核心组件

- **`components/NFTMintButton.tsx`**：NFT 铸造按钮组件
  - 自动调用合约的 `safeMint` 函数
  - 自动使用当前连接的钱包地址
  - 处理交易状态和错误提示

- **`pages/nft-mint.tsx`**：NFT 铸造页面
  - 提供完整的用户界面
  - 显示钱包连接状态
  - 显示合约信息和使用说明

### 合约文件

- **`contracts/GroupNFT_Improved.sol`**：改进版合约（推荐使用）
  - 添加了 `getNextTokenId()` 公共函数，可以查询下一个 tokenId
  - 添加了 `getTotalSupply()` 公共函数，可以查询总供应量
  - 其他功能与原合约相同

## 🔧 合约说明

### 原版合约（nft1/nft2/nft3.sol）

- ✅ 支持自动递增 tokenId
- ✅ 支持自动生成 URI
- ❌ 无法直接读取 tokenId 计数器（私有变量）

### 改进版合约（GroupNFT_Improved.sol）

- ✅ 支持自动递增 tokenId
- ✅ 支持自动生成 URI
- ✅ 可以查询下一个 tokenId
- ✅ 可以查询总供应量

**建议使用改进版合约**，这样可以：
- 在前端显示下一个 tokenId
- 在铸造成功后显示实际的 tokenId
- 提供更好的用户体验

## 💻 使用方法

### 在页面中使用 NFTMintButton 组件

```tsx
import { NFTMintButton } from "../components/NFTMintButton";

function MyPage() {
  const contractAddress = "0x你的合约地址" as `0x${string}`;

  const handleMintSuccess = (tokenId: number, txHash: string) => {
    console.log("NFT 铸造成功:", { tokenId, txHash });
    // 可以在这里添加额外的逻辑
  };

  return (
    <NFTMintButton 
      contractAddress={contractAddress}
      onMintSuccess={handleMintSuccess}
    />
  );
}
```

### 组件 Props

- `contractAddress` (必需): 合约地址，类型为 `0x${string}`
- `onMintSuccess` (可选): 铸造成功后的回调函数
  - 参数：`tokenId: number`（如果合约支持则为实际 tokenId，否则为 -1）
  - 参数：`txHash: string`（交易哈希）

## 🔍 工作原理

1. **用户点击按钮** → 触发 `handleMint` 函数
2. **检查钱包连接** → 确保已连接 MetaMask
3. **调用合约函数** → 使用 `writeContract` 调用 `safeMint(address)`
4. **自动传递地址** → 使用当前连接的钱包地址 `address`
5. **合约自动处理**：
   - 获取当前 `_tokenIdCounter` 值作为 tokenId
   - 递增 `_tokenIdCounter`
   - 根据 tokenId 生成 URI
   - 铸造 NFT 到指定地址
6. **等待交易确认** → 使用 `useWaitForTransactionReceipt` 监听交易状态
7. **显示结果** → 成功或失败提示

## ⚠️ 注意事项

1. **Gas 费用**：确保钱包中有足够的 ETH 支付 Gas 费用
2. **网络配置**：确保 MetaMask 连接到正确的网络（Sepolia 测试网）
3. **合约地址**：确保合约地址正确，且合约已部署
4. **权限**：确保合约的 `safeMint` 函数是公开的（`public`）

## 🐛 故障排除

### 按钮无法点击

- 检查是否已连接钱包
- 检查 MetaMask 是否已安装
- 查看浏览器控制台是否有错误

### 交易失败

- 检查钱包余额是否足够支付 Gas
- 检查网络是否正确
- 检查合约地址是否正确
- 查看 MetaMask 中的错误信息

### 无法显示 tokenId

- 如果使用原版合约，无法直接读取 tokenId（这是正常的）
- 建议使用改进版合约（`GroupNFT_Improved.sol`）
- 或者通过监听 Transfer 事件来获取 tokenId

## 📝 合约 ABI

如果需要在其他地方使用，这里是完整的 ABI：

```json
[
  {
    "inputs": [{"internalType": "address", "name": "to", "type": "address"}],
    "name": "safeMint",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "tokenId", "type": "uint256"}],
    "name": "tokenURI",
    "outputs": [{"internalType": "string", "name": "", "type": "string"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getNextTokenId",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalSupply",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
]
```

## 🎉 完成！

现在你可以：
1. 访问 `/nft-mint` 页面
2. 连接钱包
3. 点击按钮自动铸造 NFT

所有操作都是自动化的，无需手动输入任何信息！


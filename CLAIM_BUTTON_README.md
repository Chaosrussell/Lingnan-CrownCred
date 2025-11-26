# Claim 按钮组件使用说明

## 📋 功能概述

`ClaimButton` 是一个通用的智能合约调用组件，用于调用合约的 `claim()` 函数。支持多种函数签名和参数配置。

## 🚀 快速开始

### 基本使用（无参数 claim）

```tsx
import { ClaimButton } from "../components/ClaimButton";

function MyPage() {
  const contractAddress = "0x你的合约地址" as `0x${string}`;

  return (
    <ClaimButton 
      contractAddress={contractAddress}
      buttonText="领取奖励"
    />
  );
}
```

### 自动使用当前地址（claim(address to)）

```tsx
<ClaimButton 
  contractAddress={contractAddress}
  useCurrentAddress={true}
  buttonText="领取到我的钱包"
/>
```

### 带自定义参数（claim(uint256 amount)）

```tsx
<ClaimButton 
  contractAddress={contractAddress}
  args={[BigInt(1000)]} // 领取 1000 个代币
  buttonText="领取 1000 代币"
/>
```

### 带地址和金额（claim(address to, uint256 amount)）

```tsx
<ClaimButton 
  contractAddress={contractAddress}
  args={["0x接收地址", BigInt(1000)]}
  buttonText="领取到指定地址"
/>
```

### 自定义 ABI

如果你的合约的 `claim` 函数签名不同，可以自定义 ABI：

```tsx
const customAbi = [
  {
    inputs: [
      { internalType: "address", name: "recipient", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" }
    ],
    name: "claim",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

<ClaimButton 
  contractAddress={contractAddress}
  abi={customAbi}
  args={["0x接收地址", BigInt(1)]}
  buttonText="领取 NFT"
/>
```

## 📝 Props 说明

| 属性 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| `contractAddress` | `0x${string}` | ✅ | - | 智能合约地址 |
| `args` | `readonly unknown[]` | ❌ | `[]` | claim 函数的参数数组 |
| `abi` | `typeof claimAbi` | ❌ | 默认 ABI | 自定义合约 ABI |
| `buttonText` | `string` | ❌ | `"领取"` | 按钮显示的文本 |
| `useCurrentAddress` | `boolean` | ❌ | `false` | 是否自动使用当前连接的钱包地址 |
| `onClaimSuccess` | `(txHash: string) => void` | ❌ | - | 领取成功后的回调函数 |
| `onClaimError` | `(error: Error) => void` | ❌ | - | 领取失败后的回调函数 |

## 🔧 支持的函数签名

组件默认支持以下 `claim` 函数签名：

1. **无参数**: `claim()`
2. **带地址**: `claim(address to)`
3. **带金额**: `claim(uint256 amount)`

如果你的合约使用其他签名，请使用 `abi` 属性自定义。

## 💡 使用示例

### 示例 1: 简单的代币领取

```tsx
function TokenClaimPage() {
  const contractAddress = "0x..." as `0x${string}`;

  const handleSuccess = (txHash: string) => {
    console.log("领取成功:", txHash);
    // 可以在这里更新 UI、刷新余额等
  };

  return (
    <Box>
      <Heading>领取代币</Heading>
      <ClaimButton 
        contractAddress={contractAddress}
        useCurrentAddress={true}
        buttonText="领取代币"
        onClaimSuccess={handleSuccess}
      />
    </Box>
  );
}
```

### 示例 2: 领取指定数量的代币

```tsx
function ClaimAmountPage() {
  const contractAddress = "0x..." as `0x${string}`;
  const [amount, setAmount] = useState(1000);

  return (
    <Box>
      <Input 
        type="number" 
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
      />
      <ClaimButton 
        contractAddress={contractAddress}
        args={[BigInt(amount)]}
        buttonText={`领取 ${amount} 个代币`}
      />
    </Box>
  );
}
```

### 示例 3: 领取到指定地址

```tsx
function ClaimToAddressPage() {
  const contractAddress = "0x..." as `0x${string}`;
  const recipientAddress = "0x接收地址";

  return (
    <ClaimButton 
      contractAddress={contractAddress}
      args={[recipientAddress]}
      buttonText="领取到指定地址"
    />
  );
}
```

## ⚠️ 注意事项

1. **Gas 费用**: 确保钱包中有足够的 ETH 支付 Gas 费用
2. **网络配置**: 确保 MetaMask 连接到正确的网络
3. **合约地址**: 确保合约地址正确，且合约已部署
4. **函数签名**: 确保 ABI 中的函数签名与合约实际函数匹配
5. **参数类型**: 注意参数类型，地址使用字符串，数字使用 `BigInt`

## 🔍 工作原理

1. **用户点击按钮** → 触发 `handleClaim` 函数
2. **检查钱包连接** → 确保已连接 MetaMask
3. **准备参数** → 根据 `useCurrentAddress` 和 `args` 准备函数参数
4. **调用合约函数** → 使用 `writeContract` 调用 `claim` 函数
5. **等待交易确认** → 使用 `useWaitForTransactionReceipt` 监听交易状态
6. **显示结果** → 成功或失败提示

## 🐛 故障排除

### 交易失败

- 检查合约地址是否正确
- 检查函数签名是否匹配
- 检查参数类型和数量是否正确
- 查看 MetaMask 中的错误信息

### 参数错误

- 确保地址格式正确（0x 开头，42 个字符）
- 确保数字使用 `BigInt` 类型
- 检查参数顺序是否与合约函数签名一致

## 📚 相关文档

- [Wagmi 文档](https://wagmi.sh/)
- [Viem 文档](https://viem.sh/)
- [Next.js 文档](https://nextjs.org/docs)


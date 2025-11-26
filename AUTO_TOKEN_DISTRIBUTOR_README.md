# AutoTokenDistributor 合约使用说明

## 📋 合约概述

`AutoTokenDistributor` 是一个自动分发 ERC20 代币的智能合约，允许用户通过调用 `claim()` 函数领取预设数量的代币。每个地址只能领取一次。

## 🔗 合约地址

**合约地址**: `0x3AAa6867a78D0913ea5e0e07d7F17B4570d34d76`

## 📝 合约功能

### 主要函数

1. **`claim()`** - 用户领取代币
   - 无参数
   - 每个地址只能调用一次
   - 自动将预设数量的代币转移到调用者地址

2. **`claimed(address)`** - 查询地址是否已领取
   - 参数：用户地址
   - 返回：`bool` - true 表示已领取，false 表示未领取

3. **`claimAmount()`** - 查询可领取的代币数量
   - 无参数
   - 返回：`uint256` - 每个用户可以领取的代币数量（以 wei 为单位）

4. **`token()`** - 查询代币合约地址
   - 无参数
   - 返回：`address` - ERC20 代币合约地址

### 管理员函数（仅合约所有者）

1. **`setClaimAmount(uint256 amount)`** - 设置每个用户可以领取的代币数量
2. **`withdrawTokens(uint256 amount)`** - 提取代币到合约所有者地址

## 🚀 前端调用方式

### 1. 在页面中使用

```tsx
import { ClaimButton } from "../components/ClaimButton";

function ClaimPage() {
  const contractAddress = "0x3AAa6867a78D0913ea5e0e07d7F17B4570d34d76" as `0x${string}`;

  return (
    <ClaimButton 
      contractAddress={contractAddress}
      buttonText="领取奖励"
      onClaimSuccess={(txHash) => {
        console.log("领取成功:", txHash);
      }}
      onClaimError={(error) => {
        console.error("领取失败:", error);
      }}
    />
  );
}
```

### 2. 直接使用 wagmi hooks

```tsx
import { useWriteContract, useReadContract, useAccount } from "wagmi";

const autoTokenDistributorAbi = [
  {
    inputs: [],
    name: "claim",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "claimed",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "claimAmount",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

function MyComponent() {
  const { address, isConnected } = useAccount();
  const contractAddress = "0x3AAa6867a78D0913ea5e0e07d7F17B4570d34d76" as `0x${string}`;
  
  // 读取是否已领取
  const { data: hasClaimed } = useReadContract({
    address: contractAddress,
    abi: autoTokenDistributorAbi,
    functionName: "claimed",
    args: address ? [address] : undefined,
  });

  // 读取可领取数量
  const { data: claimAmount } = useReadContract({
    address: contractAddress,
    abi: autoTokenDistributorAbi,
    functionName: "claimAmount",
  });

  // 调用 claim 函数
  const { writeContract } = useWriteContract();

  const handleClaim = () => {
    writeContract({
      address: contractAddress,
      abi: autoTokenDistributorAbi,
      functionName: "claim",
    });
  };

  return (
    <div>
      {claimAmount && (
        <p>可领取: {Number(claimAmount) / 1e18} 代币</p>
      )}
      {hasClaimed ? (
        <p>已领取</p>
      ) : (
        <button onClick={handleClaim} disabled={!isConnected}>
          领取奖励
        </button>
      )}
    </div>
  );
}
```

## 📊 合约 ABI

完整的合约 ABI 已集成在 `ClaimButton` 组件中，包括：

```typescript
const autoTokenDistributorAbi = [
  // claim 函数（无参数）
  {
    inputs: [],
    name: "claim",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // 读取 claimed 状态
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "claimed",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  // 读取 claimAmount
  {
    inputs: [],
    name: "claimAmount",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  // 读取代币合约地址
  {
    inputs: [],
    name: "token",
    outputs: [{ internalType: "contract IERC20", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
] as const;
```

## 🔄 工作流程

1. **用户连接钱包** - 使用 MetaMask 或其他 Web3 钱包
2. **检查领取状态** - 前端自动调用 `claimed(address)` 检查是否已领取
3. **显示可领取数量** - 前端调用 `claimAmount()` 显示可领取的代币数量
4. **用户点击领取** - 调用 `claim()` 函数
5. **MetaMask 确认** - 用户确认交易并支付 Gas 费用
6. **代币自动发放** - 合约自动将代币转移到用户地址
7. **更新状态** - 前端刷新领取状态，显示"已领取"

## ⚠️ 注意事项

1. **每个地址只能领取一次** - 合约使用 `mapping(address => bool) public claimed` 来跟踪领取状态
2. **需要足够的 Gas** - 用户需要支付 ETH 作为 Gas 费用
3. **代币数量由管理员设置** - 通过 `setClaimAmount()` 函数设置
4. **合约需要有足够的代币余额** - 合约需要持有足够的 ERC20 代币才能分发

## 🛠️ 管理员操作

### 设置领取数量

```solidity
// 在 Remix 或其他工具中调用
setClaimAmount(1000000000000000000); // 1 个代币（18 位小数）
```

### 提取代币

```solidity
// 提取代币到所有者地址
withdrawTokens(1000000000000000000); // 提取 1 个代币
```

## 📱 前端功能

`ClaimButton` 组件已集成以下功能：

- ✅ 自动检查用户是否已领取
- ✅ 显示可领取的代币数量
- ✅ 防止重复领取（按钮自动禁用）
- ✅ 交易状态提示（等待确认、确认中、成功/失败）
- ✅ 错误处理和用户提示
- ✅ 交易成功后自动刷新状态

## 🔍 测试建议

1. 使用测试网络（如 Sepolia）部署合约
2. 确保合约有足够的代币余额
3. 测试首次领取功能
4. 测试重复领取（应该失败）
5. 测试不同地址的领取功能





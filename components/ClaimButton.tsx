import { Button, Box, Text, Stack, Badge } from "@chakra-ui/react";
import { useWriteContract, useWaitForTransactionReceipt, useAccount, useReadContract } from "wagmi";
import { sepolia } from "wagmi/chains";
import { useToast } from "../hooks/useToast";
import { useI18n } from "../contexts/I18nContext";
import { useAuth } from "../contexts/AuthContext";
import { verifyWalletAddress } from "../services/dataStore";
import { useEffect, useState } from "react";

// AutoTokenDistributor 合约 ABI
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
  // 读取 claimAmount（每个用户可以领取的代币数量）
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
  // TokenDistributed 事件
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "to", type: "address" },
      { indexed: false, internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "TokenDistributed",
    type: "event",
  },
] as const;

// 保留旧的通用 ABI 以兼容
const claimAbi = [
  {
    inputs: [],
    name: "claim",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

interface ClaimButtonProps {
  contractAddress: `0x${string}`;
  /**
   * claim 函数的参数
   * - 如果 claim() 无参数，传 undefined 或 []
   * - 如果 claim(address to)，传 [address]
   * - 如果 claim(uint256 amount)，传 [amount]
   * - 如果 claim(address to, uint256 amount)，传 [address, amount]
   */
  args?: readonly unknown[];
  /**
   * Custom ABI (if the contract's claim signature differs). Use a loose type
   * because we support multiple ABI shapes at runtime.
   */
  abi?: any;
  /**
   * 按钮文本
   */
  buttonText?: string;
  /**
   * 是否自动使用当前连接的钱包地址作为参数
   * 如果为 true，且 claim 函数需要 address 参数，会自动使用当前地址
   */
  useCurrentAddress?: boolean;
  /**
   * 交易成功后的回调
   */
  onClaimSuccess?: (txHash: string) => void;
  /**
   * 交易失败后的回调
   */
  onClaimError?: (error: Error) => void;
  /**
   * 是否禁用按钮
   */
  disabled?: boolean;
}

export function ClaimButton({
  contractAddress,
  args = [],
  abi = autoTokenDistributorAbi, // default AutoTokenDistributor ABI
  buttonText = "Claim",
  useCurrentAddress = false,
  onClaimSuccess,
  onClaimError,
  disabled = false,
}: ClaimButtonProps) {
  const toast = useToast();
  const { t } = useI18n();
  const { username, userRole } = useAuth();
  const { isConnected, address, chainId } = useAccount();
  const [hasShownError, setHasShownError] = useState(false);
  const [hasShownSuccess, setHasShownSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // 检查是否在正确的网络（Sepolia）
  const isCorrectNetwork = chainId === sepolia.id;

  // 调用合约的 claim 函数
  const { writeContract, data: txHash, error, isPending, reset } = useWriteContract();

  // 等待交易确认
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // 读取用户是否已领取
  const { data: hasClaimed, refetch: refetchClaimed } = useReadContract({
    address: contractAddress,
    abi: autoTokenDistributorAbi,
    functionName: "claimed",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && isConnected,
    },
  });

  // 读取可领取的代币数量
  const { data: claimAmount } = useReadContract({
    address: contractAddress,
    abi: autoTokenDistributorAbi,
    functionName: "claimAmount",
    query: {
      enabled: !!contractAddress && contractAddress !== "0x0000000000000000000000000000000000000000",
    },
  });

  // 处理 claim 操作
  const handleClaim = async () => {
    if (!isConnected || !address) {
      toast({
        title: "Please connect your wallet",
        description: "MetaMask connection is required to claim",
        status: "warning",
        duration: 3000,
      });
      return;
    }

    // 检查网络
    if (!isCorrectNetwork) {
      toast({
        title: "Wrong network",
        description: "Please switch to the Sepolia test network.",
        status: "error",
        duration: 5000,
      });
      return;
    }

    // 检查是否已领取
    if (hasClaimed) {
      toast({
        title: "Already claimed",
        description: "This address has already claimed the reward. One claim per address.",
        status: "warning",
        duration: 3000,
      });
      return;
    }

    // 验证钱包地址（仅对学生用户）
    if (userRole === "student" && username) {
      setIsVerifying(true);
      try {
        const verifyResult = await verifyWalletAddress(username, address);
        
        if (!verifyResult.success) {
          setErrorMessage(verifyResult.message);
          setIsVerifying(false);
          return;
        }
      } catch (error) {
        console.error("Error verifying wallet address:", error);
        setErrorMessage("验证钱包地址时出错，请重试");
        setIsVerifying(false);
        return;
      } finally {
        setIsVerifying(false);
      }
    }

    // 重置状态
    setHasShownError(false);
    setHasShownSuccess(false);
    setErrorMessage(null);
    reset();

    // 准备函数参数
    let functionArgs: readonly unknown[] = args;

    // If requested, try to inject the current address as the first arg
    if (useCurrentAddress && address) {
      const claimFunction = Array.isArray(abi) ? (abi as any).find((f: any) => f.name === "claim") : undefined;
      if (claimFunction && Array.isArray(claimFunction.inputs) && claimFunction.inputs.length > 0) {
        const firstParam = claimFunction.inputs[0];
        if (firstParam && firstParam.type === "address") {
          functionArgs = [address, ...args] as readonly unknown[];
        } else if (args.length === 0) {
          console.warn("claim function expects parameters but none were provided. Check the contract ABI.");
        }
      }
    }

    // Call the contract's claim function. Always pass an args array (may be empty).
    writeContract({
      address: contractAddress,
      abi: abi,
      functionName: "claim",
      args: functionArgs as any,
    });
  };

  // 处理错误
  useEffect(() => {
    if (error && !hasShownError) {
      setHasShownError(true);
      
      // 检查是否是用户拒绝交易
      const isUserRejected = 
        error.message?.includes("User rejected") ||
        error.message?.includes("User denied") ||
        error.message?.includes("user rejected") ||
        error.message?.includes("user denied") ||
        error.name === "UserRejectedRequestError" ||
        (error as any).code === 4001;

      if (isUserRejected) {
        // 用户拒绝交易，不显示 toast，只在界面上显示错误消息
        const userRejectedMessage = "领取失败：您已取消交易签名";
        setErrorMessage(userRejectedMessage);
        
        // 调用错误回调
        if (onClaimError) {
          onClaimError(error instanceof Error ? error : new Error(userRejectedMessage));
        }
      } else {
        // 其他错误，显示 toast 并在界面上显示错误消息
        const errorMessage = error.message || "领取失败，请检查网络连接和 Gas 费用";
        setErrorMessage(errorMessage);
        
        toast({
          title: "领取失败",
          description: errorMessage,
          status: "error",
          duration: 5000,
        });

        // 调用错误回调
        if (onClaimError) {
          onClaimError(error instanceof Error ? error : new Error(errorMessage));
        }
      }
    }
  }, [error, hasShownError, toast, onClaimError]);

  // 处理交易成功
  useEffect(() => {
    if (isConfirmed && txHash && !hasShownSuccess) {
      setHasShownSuccess(true);
      // 清除错误消息
      setErrorMessage(null);
      
      // 刷新领取状态
      refetchClaimed();
      
      const amountText = claimAmount ? ` ${Number(claimAmount) / 1e18} tokens` : "";
      toast({
        title: "Claim successful!",
        description: `Transaction succeeded. Received${amountText}. Hash: ${txHash.slice(0, 10)}...${txHash.slice(-8)}`,
        status: "success",
        duration: 6000,
      });

      // 调用成功回调
      if (onClaimSuccess) {
        onClaimSuccess(txHash);
      }
    }
  }, [isConfirmed, txHash, hasShownSuccess, onClaimSuccess, toast, claimAmount, refetchClaimed]);

  const isLoading = isPending || isConfirming;

  return (
    <Box>
      <Stack gap={3}>
        {/* 显示可领取数量 */}
        {claimAmount && (
          <Box p={3} bg="blue.50" borderRadius="md" borderWidth="1px" borderColor="blue.200">
              <Text fontSize="sm" color="blue.800" fontWeight="medium">
                Claimable amount: {Number(claimAmount) / 1e18} tokens
              </Text>
            </Box>
        )}

        {/* 显示领取状态 */}
        {hasClaimed && (
          <Box p={3} bg="yellow.50" borderRadius="md" borderWidth="1px" borderColor="yellow.200">
            <Badge colorScheme="yellow" mb={2}>Claimed</Badge>
            <Text fontSize="sm" color="yellow.800">
              You have already claimed the reward. One claim per address.
            </Text>
          </Box>
        )}

        {/* 提示信息 */}
        <Text fontSize="sm" color="gray.600">
          Click the button to claim; the transaction will be executed on-chain.
        </Text>

        {/* 显示成功信息 */}
        {hasShownSuccess && (
          <Box p={3} bg="green.50" borderRadius="md" borderWidth="1px" borderColor="green.200">
            <Text fontSize="sm" color="green.800" fontWeight="bold">
              领取成功！请查看交易详情。
            </Text>
          </Box>
        )}

        {/* 显示错误信息 */}
        {errorMessage && (
          <Box p={3} bg="red.50" borderRadius="md" borderWidth="1px" borderColor="red.200">
            <Text fontSize="sm" color="red.800" fontWeight="medium">
              {errorMessage}
            </Text>
          </Box>
        )}

        {/* Claim 按钮 */}
        <Button
          onClick={handleClaim}
          disabled={!isConnected || isLoading || hasClaimed || !isCorrectNetwork || disabled || isVerifying}
          colorScheme="green"
          size="lg"
          width="full"
          loading={isLoading || isVerifying}
        >
          {!isConnected
            ? "Please connect your wallet"
            : !isCorrectNetwork
            ? "Please switch to Sepolia testnet"
            : hasClaimed
            ? "Claimed"
            : isVerifying
            ? "Verifying wallet address..."
            : isLoading
            ? isPending
              ? "Waiting for confirmation..."
              : "Confirming..."
            : buttonText}
        </Button>

        {/* 显示交易哈希 */}
        {txHash && (
          <Text fontSize="xs" color="gray.500" wordBreak="break-all">
            Tx Hash: {txHash}
          </Text>
        )}
      </Stack>
    </Box>
  );
}


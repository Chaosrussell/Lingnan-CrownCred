import { Button, Box, Text, Stack } from "@chakra-ui/react";
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { sepolia } from "wagmi/chains";
import { useToast } from "../hooks/useToast";
import { useI18n } from "../contexts/I18nContext";
import { useAuth } from "../contexts/AuthContext";
import { verifyWalletAddress } from "../services/dataStore";
import { useEffect, useState } from "react";

// NFT 合约 ABI（根据新的合约代码生成）
// 新合约使用无参数的 mint() 函数
const groupNFTAbi = [
  {
    inputs: [],
    name: "mint",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokenId", type: "uint256" }],
    name: "tokenURI",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "hasMinted",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

interface NFTMintButtonProps {
  contractAddress: `0x${string}`;
  onMintSuccess?: (tokenId: number, txHash: string) => void;
}

export function NFTMintButton({ contractAddress, onMintSuccess }: NFTMintButtonProps) {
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

  // 调用合约的 mint 函数
  const { writeContract, data: txHash, error, isPending, reset } = useWriteContract();

  // 等待交易确认
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // 处理 mint 操作
  const handleMint = async () => {
    if (!isConnected || !address) {
      toast({
        title: "请先连接钱包",
        description: "需要连接 MetaMask 钱包才能铸造 NFT",
        status: "warning",
        duration: 3000,
      });
      return;
    }

    // 检查网络
    if (!isCorrectNetwork) {
      toast({
        title: "网络不匹配",
        description: "请切换到 Sepolia 测试网络。当前网络不是 Sepolia 测试网。",
        status: "error",
        duration: 5000,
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

    // 调用合约的无参数 mint() 函数，合约会自动使用 msg.sender
    writeContract({
      address: contractAddress,
      abi: groupNFTAbi,
      functionName: "mint",
      // 新合约的 mint() 函数不需要参数
    });
  };

  // 处理错误
  useEffect(() => {
    if (error && !hasShownError) {
      setHasShownError(true);
      toast({
        title: "铸造失败",
        description: error.message || "请检查网络连接和 Gas 费用",
        status: "error",
        duration: 5000,
      });
    }
  }, [error, hasShownError, toast]);

  // 处理交易成功
  useEffect(() => {
    if (isConfirmed && txHash && !hasShownSuccess) {
      setHasShownSuccess(true);
      
      toast({
        title: "铸造成功！",
        description: `NFT 已成功铸造，交易哈希: ${txHash.slice(0, 10)}...${txHash.slice(-8)}`,
        status: "success",
        duration: 6000,
      });

      // 调用成功回调（新合约的 tokenId 由合约内部管理，无法直接获取）
      if (onMintSuccess) {
        onMintSuccess(-1, txHash);
      }
    }
  }, [isConfirmed, txHash, hasShownSuccess, onMintSuccess, toast]);

  const isLoading = isPending || isConfirming;

  return (
    <Box>
      <Stack gap={3}>
        {/* 提示信息 */}
        <Text fontSize="sm" color="gray.600">
          点击按钮即可自动铸造 NFT，tokenId 和 URI 将由合约自动分配
        </Text>

        {/* 显示成功信息 */}
        {hasShownSuccess && (
          <Box p={3} bg="green.50" borderRadius="md" borderWidth="1px" borderColor="green.200">
            <Text fontSize="sm" color="green.800" fontWeight="bold">
              成功铸造！请查看交易详情获取 Token ID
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

        {/* Mint 按钮 */}
        <Button
          onClick={handleMint}
          disabled={!isConnected || isLoading || !isCorrectNetwork || isVerifying}
          colorScheme="blue"
          size="lg"
          width="full"
          loading={isLoading || isVerifying}
        >
          {!isConnected
            ? "请先连接钱包"
            : !isCorrectNetwork
            ? "请切换到 Sepolia 测试网"
            : isVerifying
            ? "验证钱包地址..."
            : isLoading
            ? isPending
              ? "等待确认..."
              : "确认中..."
            : "铸造 NFT"}
        </Button>

        {/* 显示交易哈希 */}
        {txHash && (
          <Text fontSize="xs" color="gray.500" wordBreak="break-all">
            交易哈希: {txHash}
          </Text>
        )}
      </Stack>
    </Box>
  );
}


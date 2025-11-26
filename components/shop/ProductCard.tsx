import { Box, Image, Text, Button, Badge, Stack } from "@chakra-ui/react";
import { useToast } from "../../hooks/useToast";
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { ethers } from "ethers";
import { Product } from "../../contexts/ShopContext";
import { useAuth } from "../../contexts/AuthContext";
import { useI18n } from "../../contexts/I18nContext";

interface ProductCardProps {
  product: Product;
}

// 简化的合约 ABI
const shopAbi = [
  {
    inputs: [{ internalType: "uint256", name: "productId", type: "uint256" }],
    name: "redeemNFT",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
] as const;

// 测试学生账号列表
const TEST_STUDENT_ACCOUNTS = ["student1", "student2", "test"];

export function ProductCard({ product }: ProductCardProps) {
  const toast = useToast();
  const { t } = useI18n();
  const { isConnected } = useAccount();
  const { username, userRole } = useAuth();

  const { writeContract, data: txHash, error, isPending } = useWriteContract();
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // 检查是否是测试学生账号
  const isTestStudent = userRole === "student" && username && TEST_STUDENT_ACCOUNTS.includes(username);

  // 错误处理
  if (error) {
    toast({
      title: t("common.error"),
      description: error.message || t("common.error"),
      status: "error",
      duration: 4000,
    });
  }

  // 交易成功提示
  if (isSuccess && txHash) {
    toast({
      title: t("common.success"),
      description: `Transaction hash: ${txHash.slice(0, 10)}...`,
      status: "success",
      duration: 6000,
    });
  }

  const handleRedeem = () => {
    if (!isConnected) {
      toast({ title: t("common.warning"), status: "warning", duration: 3000 });
      return;
    }

    // 测试学生账号可以任意兑换，不检查库存
    // 普通用户需要检查库存
    if (!isTestStudent && product.stock < 1 && product.stock !== 0) {
      toast({ title: t("shop.outOfStock"), status: "error", duration: 3000 });
      return;
    }

    // 如果是 NFT，调用合约；如果是实体商品，显示提示
    if (product.category === "nft") {
      writeContract({
        address: "0x5FbDB2315678afecb367f032d93F642f64180aa3" as `0x${string}`,
        abi: shopAbi,
        functionName: "redeemNFT",
        args: [BigInt(product.id)],
        value: BigInt(product.price),
      });

      // 测试学生账号兑换成功提示（不减少库存）
      if (isTestStudent) {
        toast({
          title: t("common.success") + " (Test Mode)",
          description: t("common.success"),
          status: "success",
          duration: 4000,
        });
      }
    } else {
      // 实体商品
      if (isTestStudent) {
        toast({
          title: t("common.success") + " (Test Mode)",
          description: t("common.success"),
          status: "success",
          duration: 4000,
        });
      } else {
        toast({
          title: t("shop.physical"),
          description: t("common.loading"),
          status: "info",
          duration: 3000,
        });
      }
    }
  };

  const priceInLNTC = ethers.utils.formatEther(product.price);

  return (
    <Box
      border="1px"
      borderColor="gray.200"
      borderRadius="lg"
      overflow="hidden"
      transition="all 0.3s"
      _hover={{ shadow: "md", transform: "translateY(-2px)" }}
      bg="white"
    >
      {/* 商品图片 */}
      <Box position="relative" height="200px" overflow="hidden">
        <Image
          src={product.image}
          height="100%"
          width="100%"
          objectFit="cover"
          alt={product.name}
        />
        <Badge
          position="absolute"
          top={2}
          right={2}
          colorScheme={product.category === "nft" ? "purple" : "orange"}
        >
          {product.category === "nft" ? t("shop.nft") : t("shop.physical")}
        </Badge>
      </Box>

      {/* 商品信息 */}
      <Box p={4}>
        <Stack gap={2}>
          <Text fontWeight="bold" fontSize="lg">
            {product.name}
          </Text>
          <Text color="gray.600" fontSize="sm" noOfLines={2}>
            {product.description}
          </Text>

          {/* 价格 */}
          <Text color="primary" fontWeight="bold" fontSize="lg" mt={2}>
            {priceInLNTC} LNTC
          </Text>

          {/* 库存状态 */}
          <Box display="flex" alignItems="center" gap={2}>
            <Text color="gray.500" fontSize="sm">
              {t("shop.stock")}:
            </Text>
            <Badge
              colorScheme={
                product.stock > 0 || product.stock === 0 ? "green" : "red"
              }
            >
              {product.stock === 0
                ? t("shop.unlimited")
                : product.stock < 1
                ? t("shop.outOfStock")
                : `${product.stock}`}
            </Badge>
          </Box>

          {/* 测试账号提示 */}
          {isTestStudent && (
            <Badge colorScheme="yellow" fontSize="xs" width="fit-content">
              Test Mode
            </Badge>
          )}

          {/* 兑换按钮 */}
          <Button
            onClick={handleRedeem}
            disabled={
              isPending ||
              isLoading ||
              !isConnected ||
              // 测试学生账号不受库存限制
              (!isTestStudent && product.stock < 1 && product.stock !== 0)
            }
            colorScheme="blue"
            width="full"
            mt={2}
          >
            {isPending || isLoading ? t("shop.redeeming") : t("shop.redeem")}
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}


import { Box, Image, Text, Button, Badge } from "@chakra-ui/react";
import { useToast } from "../hooks/useToast";
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { ethers } from "ethers";

// 1. 定义NFT商品类型
interface NFTProduct {
  productId: number;
  name: string;
  image: string; // 图片URL（可先用占位图：https://picsum.photos/400/300?random=1）
  price: string; // 链上价格（单位：wei，字符串形式避免精度丢失）
  stock: number; // 库存（0表示无限）
}

// 2. 导入合约ABI（实际项目从合约编译文件中获取）
// 临时简化版ABI（仅包含redeemNFT函数）
const nftShopAbi = [
  {
    "inputs": [{ "internalType": "uint256", "name": "productId", "type": "uint256" }],
    "name": "redeemNFT",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  }
] as const; // as const确保类型安全

export function NFTProductCard({ product }: { product: NFTProduct }) {
  const toast = useToast();
  const { isConnected } = useAccount(); // 检查钱包是否连接

  // 3. 配置合约调用
  const { writeContract, data: txHash, error, isPending } = useWriteContract();

  // 4. 监听交易状态
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // 5. 错误处理
  if (error) {
    toast({
      title: "兑换失败",
      description: error.message || "请检查余额是否充足",
      status: "error",
      duration: 4000,
    });
  }

  // 6. 交易成功提示
  if (isSuccess && txHash) {
    toast({
      title: "兑换成功！",
      description: `交易已上链，哈希：${txHash.slice(0, 10)}...`,
      status: "success",
      duration: 6000,
    });
  }

  // 7. 兑换按钮点击事件
  const handleRedeem = () => {
    if (!isConnected) {
      toast({ title: "请先连接钱包", status: "warning", duration: 3000 });
      return;
    }
    if (product.stock < 1 && product.stock !== 0) {
      toast({ title: "商品已售罄", status: "error", duration: 3000 });
      return;
    }
    writeContract({
      address: "0x5FbDB2315678afecb367f032d93F642f64180aa3" as `0x${string}`,
      abi: nftShopAbi,
      functionName: "redeemNFT",
      args: [BigInt(product.productId)],
      value: BigInt(product.price),
    });
  };

  return (
    <Box 
      border="1px" 
      borderColor="gray.200" 
      borderRadius="lg" 
      overflow="hidden"
      transition="all 0.3s"
      _hover={{ shadow: "md", transform: "translateY(-2px)" }}
    >
      {/* NFT图片 */}
      <Image 
        src={product.image} 
        height="200px" 
        width="full" 
        objectFit="cover"
        alt={product.name}
      />
      
      {/* 商品信息 */}
      <Box p={4}>
        <Text fontWeight="bold" fontSize="lg">{product.name}</Text>
        
        {/* 价格（转换为LNTC单位，1 LNTC = 1e18 wei） */}
        <Text color="primary" mt={2}>
          价格: {ethers.utils.formatEther(product.price)} LNTC
        </Text>
        
        {/* 库存状态 */}
        <Box mt={1} display="flex" alignItems="center">
          <Text color="gray.500" fontSize="sm">
            剩余: 
          </Text>
          <Badge ml={2} colorScheme={product.stock > 0 || product.stock === 0 ? "green" : "red"}>
            {product.stock === 0 ? "无限" : product.stock < 1 ? "已售罄" : `${product.stock}件`}
          </Badge>
        </Box>
        
        {/* 兑换按钮 */}
        <Button 
          onClick={handleRedeem}
          disabled={isPending || isLoading || !isConnected || (product.stock < 1 && product.stock !== 0)}
          colorScheme="secondary"
          width="full"
          mt={4}
        >
          {(isPending || isLoading) ? "兑换中..." : `立即兑换`}
        </Button>
      </Box>
    </Box>
  );
}
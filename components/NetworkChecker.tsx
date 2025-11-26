import { Box, Text, Button, Stack } from "@chakra-ui/react";
import { useAccount, useSwitchChain } from "wagmi";
import { sepolia } from "wagmi/chains";
import { useToast } from "../hooks/useToast";
import { useEffect, useState } from "react";

export function NetworkChecker() {
  const { isConnected, chain, chainId } = useAccount();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const toast = useToast();
  const [hasShownWarning, setHasShownWarning] = useState(false);

  // 检查是否在正确的网络（Sepolia）
  const isCorrectNetwork = chainId === sepolia.id;
  const isWrongNetwork = isConnected && !isCorrectNetwork;

  // 当网络不正确时显示警告
  useEffect(() => {
    if (isWrongNetwork && !hasShownWarning) {
      setHasShownWarning(true);
      toast({
        title: "网络不匹配",
        description: `请切换到 Sepolia 测试网络。当前网络: ${chain?.name || "未知"} (Chain ID: ${chainId})`,
        status: "warning",
        duration: 5000,
      });
    }
  }, [isWrongNetwork, chain, chainId, hasShownWarning, toast]);

  // 切换到 Sepolia 网络
  const handleSwitchNetwork = async () => {
    try {
      await switchChain({ chainId: sepolia.id });
      toast({
        title: "正在切换网络",
        description: "请在 MetaMask 中确认切换到 Sepolia 测试网络",
        status: "info",
        duration: 3000,
      });
    } catch (error) {
      console.error("切换网络错误:", error);
      toast({
        title: "切换网络失败",
        description: error instanceof Error ? error.message : "请手动在 MetaMask 中切换到 Sepolia 测试网络",
        status: "error",
        duration: 5000,
      });
    }
  };

  // 如果未连接或网络正确，不显示任何内容
  if (!isConnected || isCorrectNetwork) {
    return null;
  }

  // 显示网络切换提示
  return (
    <Box p={4} bg="red.50" borderColor="red.200" borderWidth="2px" borderRadius="md" mb={4}>
      <Stack gap={3}>
        <Text color="red.800" fontWeight="bold" fontSize="md">
          ⚠️ 网络不匹配
        </Text>
        <Text color="red.700" fontSize="sm">
          您的钱包当前连接到 <strong>{chain?.name || "未知网络"}</strong>，但合约部署在 <strong>Sepolia 测试网络</strong>。
        </Text>
        <Text color="red.700" fontSize="sm">
          请切换到 Sepolia 测试网络以避免支付主网 Gas 费用。
        </Text>
        <Button
          onClick={handleSwitchNetwork}
          colorScheme="red"
          size="sm"
          loading={isSwitching}
          disabled={isSwitching}
        >
          {isSwitching ? "切换中..." : "切换到 Sepolia 测试网"}
        </Button>
        <Text color="red.600" fontSize="xs">
          如果自动切换失败，请手动在 MetaMask 中选择 Sepolia 测试网络
        </Text>
      </Stack>
    </Box>
  );
}


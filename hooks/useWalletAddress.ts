import { useAccount } from "wagmi";
import { useEffect, useState, useCallback, useRef } from "react";

/**
 * 自定义 Hook：获取钱包地址并传递给后端
 * @param apiEndpoint 后端 API 端点，用于发送钱包地址
 * @param enabled 是否启用自动发送地址到后端（默认 true）
 */
export function useWalletAddress(apiEndpoint?: string, enabled: boolean = true) {
  const { isConnected, address } = useAccount();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const lastSentAddress = useRef<string | undefined>(undefined);

  // 将钱包地址发送到后端
  const sendAddressToBackend = useCallback(async (walletAddress: string) => {
    if (!apiEndpoint || !enabled) {
      return;
    }

    // 避免重复发送相同的地址
    if (lastSentAddress.current === walletAddress) {
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: walletAddress,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`后端请求失败: ${response.statusText}`);
      }

      const data = await response.json();
      lastSentAddress.current = walletAddress;
      return data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error("未知错误");
      setError(error);
      throw error;
    } finally {
      setIsSending(false);
    }
  }, [apiEndpoint, enabled]);

  // 当地址变化时，自动发送到后端
  useEffect(() => {
    if (isConnected && address && apiEndpoint && enabled) {
      sendAddressToBackend(address).catch((err) => {
        console.error("发送钱包地址到后端失败:", err);
      });
    } else if (!isConnected || !address) {
      // 断开连接时重置
      lastSentAddress.current = undefined;
    }
  }, [isConnected, address, apiEndpoint, enabled, sendAddressToBackend]);

  return {
    address,
    isConnected,
    isSending,
    error,
    sendAddressToBackend,
  };
}


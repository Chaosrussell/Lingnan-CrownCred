import { useConnect, useAccount, useDisconnect } from "wagmi";
import { Button } from "@chakra-ui/react";
import { useToast } from "../hooks/useToast";
import { useI18n } from "../contexts/I18nContext";
import { useAuth } from "../contexts/AuthContext";
import { fetchStudentsFromFile, isWalletAddressDuplicate, updateWalletAddress } from "../services/dataStore";
import { useEffect, useCallback, useState } from "react";

interface WalletButtonProps {
  onAddressChange?: (address: string | undefined) => void;
}

export function WalletButton({ onAddressChange }: WalletButtonProps) {
  const toast = useToast();
  const { t } = useI18n();
  const { username, userRole } = useAuth();
  const [hasShownError, setHasShownError] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [hasCheckedWallet, setHasCheckedWallet] = useState(false);

  // 连接钱包配置
  const { connect, error, isPending, connectors } = useConnect();

  // 获取当前账户状态
  const { isConnected, address } = useAccount();
  
  // 断开连接方法
  const { disconnect } = useDisconnect();

  // 确保只在客户端挂载后才渲染地址相关的内容
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 处理连接错误（使用 useEffect 避免在渲染时执行副作用）
  useEffect(() => {
    if (error && !hasShownError) {
      setHasShownError(true);
      toast({
        title: t("wallet.connectFailed"),
        description: error.message || t("wallet.checkMetaMask"),
        status: "error",
        duration: 5000,
      });
    }
  }, [error, hasShownError, toast, t]);

  // 当地址变化时，通知父组件
  useEffect(() => {
    if (onAddressChange) {
      onAddressChange(address);
    }
  }, [address, onAddressChange]);

  // 检查并自动录入钱包地址（仅对学生用户，仅检查一次）
  useEffect(() => {
    // 如果是学生用户且钱包已连接，且尚未检查过
    if (userRole === "student" && username && address && isConnected && !hasCheckedWallet) {
      const checkAndBindWallet = async () => {
        setHasCheckedWallet(true);
        try {
          const students = await fetchStudentsFromFile();
          const student = students.find((s) => s.username === username);

          if (!student) {
            return;
          }

          // 如果钱包地址为空，尝试自动录入
          if (!student.wallet_address || student.wallet_address === "") {
            // 检查钱包地址是否重复
            const duplicateCheck = await isWalletAddressDuplicate(address);
            
            if (duplicateCheck.isDuplicate) {
              toast({
                title: "钱包地址已被使用",
                description: `该钱包地址已绑定到学生账号: ${duplicateCheck.boundTo}。请使用其他钱包地址。`,
                status: "warning",
                duration: 5000,
              });
              // 断开连接，因为钱包地址重复
              disconnect();
              setHasCheckedWallet(false); // 重置状态，允许重新检查
              return;
            }

            // 钱包地址不重复，自动录入
            const updateResult = await updateWalletAddress(username, address);
            if (updateResult.success) {
              toast({
                title: "钱包地址已绑定",
                description: "您的钱包地址已成功绑定到您的学生账号。",
                status: "success",
                duration: 3000,
              });
            } else {
              toast({
                title: "绑定失败",
                description: updateResult.message,
                status: "warning",
                duration: 5000,
              });
            }
          } else {
            // 如果钱包地址已存在，检查是否匹配
            // 如果不匹配，显示警告但不自动断开（让用户知道需要连接正确的钱包）
            if (student.wallet_address.toLowerCase() !== address.toLowerCase()) {
              toast({
                title: "钱包地址不匹配",
                description: `您的账号已绑定到钱包地址: ${student.wallet_address}。请连接正确的钱包地址以进行 claim 或 mint 操作。`,
                status: "warning",
                duration: 6000,
              });
            }
          }
        } catch (error) {
          console.error("Error checking wallet address:", error);
          setHasCheckedWallet(false); // 出错时重置状态
        }
      };

      checkAndBindWallet();
    }

    // 当钱包断开连接时，重置检查状态
    if (!isConnected) {
      setHasCheckedWallet(false);
    }
  }, [address, userRole, username, isConnected, hasCheckedWallet, toast, disconnect]);

  // 处理连接钱包
  const handleConnect = useCallback(() => {
    // 检查 MetaMask 是否安装
    const ethereum = typeof window !== "undefined" ? (window as any).ethereum : null;
    const hasMetaMask = ethereum && (ethereum.isMetaMask || 
      (ethereum.providers && ethereum.providers.some((p: any) => p.isMetaMask)));

    if (!hasMetaMask) {
      toast({
        title: t("wallet.connectFailed"),
        description: "请先安装 MetaMask 浏览器扩展",
        status: "error",
        duration: 5000,
      });
      // 可以打开 MetaMask 下载页面
      window.open("https://metamask.io/download/", "_blank");
      return;
    }

    // 查找注入的连接器 - 尝试多种可能的 ID 和名称
    const injectedConnector = connectors.find(c => 
      c.id === 'injected' || 
      c.name === 'MetaMask' ||
      c.name === 'Injected' ||
      c.id === 'metaMaskSDK'
    );
    
    if (!injectedConnector) {
      console.error("可用的连接器:", connectors.map(c => ({ id: c.id, name: c.name })));
      toast({
        title: t("wallet.connectFailed"),
        description: `未找到 MetaMask 连接器。可用连接器: ${connectors.map(c => c.name || c.id).join(', ')}`,
        status: "error",
        duration: 5000,
      });
      return;
    }

    setHasShownError(false);
    connect({ connector: injectedConnector });
  }, [connect, connectors, toast, t]);

  // 处理断开连接
  const handleDisconnect = useCallback(() => {
    disconnect();
    if (onAddressChange) {
      onAddressChange(undefined);
    }
  }, [disconnect, onAddressChange]);

  // 已连接：显示地址缩写+断开按钮
  // 只在客户端挂载后才显示地址，避免 hydration 错误
  if (isMounted && isConnected && address) {
    return (
      <Button 
        onClick={handleDisconnect}
        colorScheme="primary"
        variant="outline"
        title={address || undefined} // 鼠标悬停显示完整地址
      >
        {address.slice(0, 6)}...{address.slice(-4)}
      </Button>
    );
  }

  // 未连接：显示"连接钱包"按钮
  // 注意：即使没有安装 MetaMask，也允许点击，点击后会提示安装
  return (
    <Button 
      onClick={handleConnect}
      disabled={isPending}
      colorScheme="primary"
      loading={isPending}
    >
      {isPending ? t("wallet.connecting") : t("wallet.connect")}
    </Button>
  );
}
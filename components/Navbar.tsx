import { Flex, Box, Button, Text, HStack, Badge } from "@chakra-ui/react";
import { WalletButton } from "./walletButton";
import { useChain } from "../contexts/ChainContext"; // 引入全局状态
import { useAuth } from "../contexts/AuthContext";
import { useI18n } from "../contexts/I18nContext";
import { useToast } from "../hooks/useToast";
import { useWalletAddress } from "../hooks/useWalletAddress";
import { useCallback, useEffect } from "react";

export function Navbar() {
  const { role, setRole } = useChain(); // 获取全局角色状态
  const { isAuthenticated, username, userRole, logout, setUserRole, setPendingRole, setShowLoginModal } = useAuth();
  const { language, setLanguage, t } = useI18n();
  const toast = useToast();

  // 使用自定义 hook 获取钱包地址并传递给后端
  // 注意：将 apiEndpoint 替换为你的实际后端 API 地址
  const { address, isConnected } = useWalletAddress(
    process.env.NEXT_PUBLIC_WALLET_API_ENDPOINT || "/api/wallet/address",
    true // 启用自动发送地址到后端
  );

  // 同步 AuthContext 和 ChainContext 的角色状态
  useEffect(() => {
    if (userRole && userRole !== role) {
      setRole(userRole);
    }
  }, [userRole, role, setRole]);

  // 处理钱包地址变化
  const handleAddressChange = useCallback((walletAddress: string | undefined) => {
    if (walletAddress) {
      console.log("钱包地址已连接:", walletAddress);
      // 可以在这里添加额外的逻辑，比如更新用户信息等
    } else {
      console.log("钱包已断开连接");
    }
  }, []);

  // 角色切换处理
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as "student" | "admin" | "third";
    
    // 如果切换到的角色与当前角色相同，不做任何操作
    if (newRole === userRole) {
      return;
    }
    
    // 先退出当前登录（不自动显示登录弹窗，因为我们会在下面手动控制）
    logout(false);
    
    // 设置待切换的角色，并显示登录弹窗
    setPendingRole(newRole);
    setShowLoginModal(true);
    
    const roleText = newRole === "student" ? t("navbar.student") : newRole === "admin" ? t("navbar.admin") : t("navbar.third");
    toast({ 
      title: `Please login as ${roleText}`, 
      status: "info", 
      duration: 2000 
    });
  };

  const handleLogout = () => {
    logout();
    toast({
      title: t("navbar.loggedOut"),
      status: "info",
      duration: 2000,
    });
    // 刷新页面以显示登录弹窗
    window.location.reload();
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as "zh" | "en");
  };

  return (
    <Flex 
      px={4} 
      py={3} 
      bg="white" 
      shadow="sm" 
      align="center" 
      justify="space-between"
      position="sticky" // 固定在顶部
      top="0"
      zIndex="10" // 避免被其他内容遮挡
    >
      {/* Logo区域 */}
      <Box cursor="pointer" onClick={() => window.location.href = "/"}>
        <Text fontSize="xl" fontWeight="bold" color="primary">
          {t("navbar.title")}
        </Text>
      </Box>

      {/* 中间区域：角色切换和登录信息 */}
      <HStack gap={4}>
        {/* 语言切换 */}
        <HStack gap={2} align="center">
          <Text fontSize="sm" color="gray.600" whiteSpace="nowrap">
            {t("navbar.language")}:
          </Text>
          <Box width="100px">
            <select 
              value={language}
              onChange={handleLanguageChange}
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
                backgroundColor: "white",
                cursor: "pointer",
                fontSize: "14px",
              }}
            >
              <option value="zh">{t("navbar.language.zh")}</option>
              <option value="en">{t("navbar.language.en")}</option>
            </select>
          </Box>
        </HStack>

        {/* 角色切换下拉框 */}
        <Box width="150px">
          <select 
            value={userRole || role}
            onChange={handleRoleChange}
            style={{
              width: "100%",
              padding: "8px 12px",
              borderRadius: "6px",
              border: "1px solid #e2e8f0",
              backgroundColor: "white",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            <option value="student">{t("navbar.student")}</option>
            <option value="admin">{t("navbar.admin")}</option>
            <option value="third">{t("navbar.third")}</option>
          </select>
        </Box>

        {/* 登录状态显示 */}
        {isAuthenticated && (
          <HStack gap={2}>
            <Badge colorScheme={userRole === "admin" ? "purple" : userRole === "third" ? "orange" : "blue"}>
              {userRole === "admin" ? t("navbar.admin") : userRole === "third" ? t("navbar.third") : t("navbar.student")}
            </Badge>
            <Text fontSize="sm" color="gray.600">
              {username}
            </Text>
            <Button
              size="sm"
              variant="ghost"
              colorScheme="red"
              onClick={handleLogout}
            >
              {t("navbar.logout")}
            </Button>
          </HStack>
        )}
      </HStack>

      {/* 钱包连接按钮 */}
      <WalletButton onAddressChange={handleAddressChange} />
    </Flex>
  );
}
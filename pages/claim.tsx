import Head from "next/head";
import { Box, Container, Heading, Stack, Text } from "@chakra-ui/react";
import { Navbar } from "../components/Navbar";
import { BackButton } from "../components/BackButton";
import { ClaimButton } from "../components/ClaimButton";
import { NetworkChecker } from "../components/NetworkChecker";
import { useAccount } from "wagmi";
import { FeatureGuard } from "../components/access/FeatureGuard";
import { useI18n } from "../contexts/I18nContext";
import { useAuth } from "../contexts/AuthContext";
import { fetchAStudentsFromFile } from "../services/dataStore";
import { useState, useEffect } from "react";

export default function ClaimPage() {
  const { isConnected, address } = useAccount();
  const { t } = useI18n();
  const { username, userRole } = useAuth();
  const [isEligibleStudent, setIsEligibleStudent] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  // 自动分发合约地址（已更新为管理员提供的领取合约地址）
  const contractAddress = "0x819DE3d221D8a3707921d1b80A098069730c2a56" as `0x${string}`;

  // 实时检测学生ID是否在a_students.json中
  useEffect(() => {
    if (userRole === "student" && username) {
      setIsChecking(true);
      const checkStudentEligibility = async () => {
        try {
          const records = await fetchAStudentsFromFile();
          // 检查该学生的用户名是否存在于记录中
          const hasRecord = records.some((r) => r.username === username);
          setIsEligibleStudent(hasRecord);
        } catch (error) {
          console.error("Failed to check student eligibility:", error);
          setIsEligibleStudent(false);
        } finally {
          setIsChecking(false);
        }
      };

      checkStudentEligibility();

      // 监听更新事件（当有新的A成绩记录添加时）
      const handleUpdate = async () => {
        try {
          const records = await fetchAStudentsFromFile();
          const hasRecord = records.some((r) => r.username === username);
          setIsEligibleStudent(hasRecord);
        } catch (error) {
          console.error("Failed to update student eligibility:", error);
        }
      };

      window.addEventListener("aStudentsUpdated", handleUpdate);
      return () => window.removeEventListener("aStudentsUpdated", handleUpdate);
    } else {
      setIsChecking(false);
      setIsEligibleStudent(null);
    }
  }, [userRole, username]);

  const handleClaimSuccess = (txHash: string) => {
    console.log("领取成功:", txHash);
    // 可以在这里添加额外的逻辑，比如更新 UI、刷新余额等
  };

  const handleClaimError = (error: Error) => {
    console.error("领取失败:", error);
    // 可以在这里添加错误处理逻辑
  };

  return (
    <>
      <Head>
        <title>{t("claim.title")} | Lingnan CrownCred</title>
      </Head>
      <Navbar />
      <FeatureGuard>
        <Container maxW="container.md" py={8}>
          <BackButton />
          
          <Stack gap={6} mt={4}>
            {/* 网络检查 */}
            <NetworkChecker />

            <Box>
              <Heading size="lg" mb={2}>
                {t("claim.title")}
              </Heading>
              <Text color="gray.600">
                {t("claim.description")}
              </Text>
            </Box>

            {/* 钱包连接状态 */}
            {!isConnected && (
              <Box p={4} bg="yellow.50" borderColor="yellow.200" borderWidth="1px" borderRadius="md">
                <Text color="yellow.800" fontWeight="medium">
                  {t("claim.connectWallet")}
                </Text>
                <Text fontSize="sm" color="yellow.700" mt={1}>
                  {t("claim.connectWalletDesc")}
                </Text>
              </Box>
            )}

            {isConnected && address && (
              <Box p={4} bg="blue.50" borderColor="blue.200" borderWidth="1px" borderRadius="md">
                <Text color="blue.800" fontWeight="medium">
                  {t("claim.walletConnected")}
                </Text>
                <Text fontSize="sm" color="blue.700" mt={1} fontFamily="mono">
                  {address}
                </Text>
              </Box>
            )}

            {/* 学生资格检查 */}
            {userRole === "student" && username && (
              <>
                {isChecking ? (
                  <Box p={4} bg="gray.50" borderColor="gray.200" borderWidth="1px" borderRadius="md">
                    <Text color="gray.600" fontSize="sm">
                      {t("common.loading")}...
                    </Text>
                  </Box>
                ) : isEligibleStudent === false ? (
                  <Box p={4} bg="red.50" borderColor="red.200" borderWidth="1px" borderRadius="md">
                    <Text color="red.800" fontWeight="medium" mb={1}>
                      {t("claim.notEligible")}
                    </Text>
                    <Text fontSize="sm" color="red.700">
                      {t("claim.notEligibleDesc", { username })}
                    </Text>
                  </Box>
                ) : isEligibleStudent === true ? (
                  <Box p={4} bg="green.50" borderColor="green.200" borderWidth="1px" borderRadius="md">
                    <Text color="green.800" fontWeight="medium" mb={1}>
                      {t("claim.eligible")}
                    </Text>
                    <Text fontSize="sm" color="green.700">
                      {t("claim.eligibleDesc", { username })}
                    </Text>
                  </Box>
                ) : null}
              </>
            )}

            {/* Claim 按钮组件 */}
            <Box p={6} bg="white" borderRadius="md" shadow="sm">
              <ClaimButton 
                contractAddress={contractAddress}
                buttonText={t("claim.buttonText")}
                onClaimSuccess={handleClaimSuccess}
                onClaimError={handleClaimError}
                disabled={userRole === "student" && isEligibleStudent === false}
              />
            </Box>

            {/* Instructions */}
            <Box p={4} bg="gray.50" borderRadius="md">
              <Heading size="sm" mb={2}>
                {t("claim.instructions")}
              </Heading>
              <Stack gap={2} fontSize="sm" color="gray.700">
                <Text dangerouslySetInnerHTML={{ __html: t("claim.instruction1") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("claim.instruction2") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("claim.instruction3") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("claim.instruction4") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("claim.instruction5") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("claim.instruction6") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("claim.instruction7") }} />
                <Text color="blue.600" fontWeight="medium">{t("claim.getSepoliaETH")}</Text>
                <Text color="blue.600" fontSize="xs" ml={4}>
                  - Sepolia Faucet: https://sepoliafaucet.com/
                </Text>
                <Text color="blue.600" fontSize="xs" ml={4}>
                  - Alchemy Faucet: https://sepoliafaucet.com/
                </Text>
              </Stack>
            </Box>

            {/* 合约信息 */}
            <Box p={4} bg="gray.50" borderRadius="md">
              <Heading size="sm" mb={2}>
                {t("claim.contractInfo")}
              </Heading>
              <Stack gap={2} fontSize="sm">
                <Text>
                  <strong>{t("claim.contractAddress")}:</strong>{" "}
                  <Text as="span" fontFamily="mono" color="blue.600">
                    {contractAddress}
                  </Text>
                </Text>
                <Text color="gray.600">
                  {t("claim.contractDesc")}
                </Text>
              </Stack>
            </Box>
          </Stack>
        </Container>
      </FeatureGuard>
    </>
  );
}


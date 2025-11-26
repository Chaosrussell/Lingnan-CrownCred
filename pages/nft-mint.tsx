import Head from "next/head";
import { Box, Container, Heading, Stack, Text, SimpleGrid, Badge, HStack } from "@chakra-ui/react";
import { Navbar } from "../components/Navbar";
import { BackButton } from "../components/BackButton";
import { NFTMintButton } from "../components/NFTMintButton";
import { NetworkChecker } from "../components/NetworkChecker";
import { useAccount } from "wagmi";
import { FeatureGuard } from "../components/access/FeatureGuard";
import { useAuth } from "../contexts/AuthContext";
import { useI18n } from "../contexts/I18nContext";
import { fetchAStudentsFromFile } from "../services/dataStore";
import { useMemo, useState, useEffect } from "react";
import { checkNFTEligibility } from "../utils/gradeUtils";

// Three NFT contract addresses for different tiers
const NFT_CONTRACTS = {
  nft1: "0xD7f30E42720c003bA8fA30C6Ba0b03cE47F0DB4a" as `0x${string}`, // nft1 - 一个A或一个A-
  nft2: "0x7770f4Bc52dECc684FEC106db077c4D44c568b7d" as `0x${string}`, // nft2 - 两个A
  nft3: "0xD7191A439294619A37D0ABD04d207814c02Cb117" as `0x${string}`, // nft3 - 三个A
};

interface NFTTier {
  level: "nft1" | "nft2" | "nft3";
  name: string;
  description: string;
  contractAddress: `0x${string}`;
  requirement: string;
  colorScheme: string;
}

export default function NFTMintPage() {
  const { isConnected, address } = useAccount();
  const { username, userRole } = useAuth();
  const { t } = useI18n();
  const [aStudentRecords, setAStudentRecords] = useState<Array<{ username: string; CourseId: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 根据当前语言动态生成NFT等级信息
  const NFT_TIERS: NFTTier[] = useMemo(() => [
    {
      level: "nft1",
      name: t("nftMint.tier1Name"),
      description: t("nftMint.tier1Desc"),
      contractAddress: NFT_CONTRACTS.nft1,
      requirement: t("nftMint.tier1Requirement"),
      colorScheme: "purple",
    },
    {
      level: "nft2",
      name: t("nftMint.tier2Name"),
      description: t("nftMint.tier2Desc"),
      contractAddress: NFT_CONTRACTS.nft2,
      requirement: t("nftMint.tier2Requirement"),
      colorScheme: "blue",
    },
    {
      level: "nft3",
      name: t("nftMint.tier3Name"),
      description: t("nftMint.tier3Desc"),
      contractAddress: NFT_CONTRACTS.nft3,
      requirement: t("nftMint.tier3Requirement"),
      colorScheme: "green",
    },
  ], [t]);

  // 实时从 JSON 文件获取学生的A课程记录
  useEffect(() => {
    if (userRole === "student" && username) {
      setIsLoading(true);
      const loadARecords = async () => {
        try {
          const records = await fetchAStudentsFromFile();
          // 过滤出当前学生的A课程记录
          const studentRecords = records.filter((r) => r.username === username);
          setAStudentRecords(studentRecords);
        } catch (error) {
          console.error("Failed to load A student records:", error);
          setAStudentRecords([]);
        } finally {
          setIsLoading(false);
        }
      };

      loadARecords();

      // 监听更新事件（当有新的A成绩记录添加时）
      const handleUpdate = async () => {
        try {
          const records = await fetchAStudentsFromFile();
          const studentRecords = records.filter((r) => r.username === username);
          setAStudentRecords(studentRecords);
        } catch (error) {
          console.error("Failed to update A student records:", error);
        }
      };

      window.addEventListener("aStudentsUpdated", handleUpdate);
      return () => window.removeEventListener("aStudentsUpdated", handleUpdate);
    } else {
      setIsLoading(false);
      setAStudentRecords([]);
    }
  }, [userRole, username]);

  // 根据A课程记录计算A数量
  // 注意：a_students.json 中的记录都代表A成绩（没有A-）
  const aCount = useMemo(() => {
    return aStudentRecords.length;
  }, [aStudentRecords]);

  // 由于a_students.json中只记录A成绩，A-数量设为0
  // 如果需要支持A-，需要从其他数据源获取
  const aMinusCount = 0;

  // 生成字母等级数组用于NFT资格检查
  // 每个A课程记录对应一个"A"
  const letterGrades = useMemo(() => {
    return Array(aCount).fill("A") as Array<"A">;
  }, [aCount]);

  // 检查NFT铸造资格
  const nftEligibility = useMemo(() => {
    return checkNFTEligibility(letterGrades);
  }, [letterGrades]);

  // 统计A和A-的数量
  const gradeStats = useMemo(() => {
    return { aCount, aMinusCount };
  }, [aCount, aMinusCount]);

  const handleMintSuccess = (tierName: string) => (tokenId: number, txHash: string) => {
    console.log("NFT 铸造成功:", { tokenId, txHash, tier: tierName });
    // 可以在这里添加额外的逻辑，比如更新 UI、发送通知等
  };

  return (
    <>
      <Head>
        <title>{t("nftMint.title")} | Lingnan CrownCred</title>
      </Head>
      <Navbar />
      <FeatureGuard>
        <Container maxW="container.lg" py={8}>
          <BackButton />
          
          <Stack gap={6} mt={4}>
            {/* 网络检查 */}
            <NetworkChecker />

            <Box>
              <Heading size="lg" mb={2}>
                {t("nftMint.title")}
              </Heading>
              <Text color="gray.600">
                {t("nftMint.description")}
              </Text>
            </Box>

            {/* 显示当前成绩信息 */}
            {userRole === "student" && (
              <Box p={4} bg="blue.50" borderColor="blue.200" borderWidth="1px" borderRadius="md">
                <Text color="blue.800" fontWeight="medium" mb={2}>
                  {t("nftMint.yourScoreInfo")}
                </Text>
                {isLoading ? (
                  <Text fontSize="sm" color="blue.700">
                    {t("common.loading")}
                  </Text>
                ) : aStudentRecords.length > 0 ? (
                  <Stack gap={2} fontSize="sm">
                    <Text color="blue.700">
                      {t("nftMint.totalCourses")}: <strong>{aStudentRecords.length}</strong>
                    </Text>
                    <Text color="blue.700">
                      {t("nftMint.aCount")}: <strong>{gradeStats.aCount}</strong>
                    </Text>
                    <Text color="blue.700">
                      {t("nftMint.aMinusCount")}: <strong>{gradeStats.aMinusCount}</strong>
                    </Text>
                    <Box mt={2} pt={2} borderTop="1px solid" borderColor="blue.200">
                      <Text color="blue.800" fontWeight="bold" mb={1}>
                        {t("nftMint.eligibleNFT")}:
                      </Text>
                      <Stack gap={1}>
                        {nftEligibility.nft3 && (
                          <Text color="green.700">{t("nftMint.eligibleForNFT3")}</Text>
                        )}
                        {nftEligibility.nft2 && (
                          <Text color="blue.700">{t("nftMint.eligibleForNFT2")}</Text>
                        )}
                        {nftEligibility.nft1 && (
                          <Text color="purple.700">{t("nftMint.eligibleForNFT1")}</Text>
                        )}
                        {!nftEligibility.nft1 && !nftEligibility.nft2 && !nftEligibility.nft3 && (
                          <Text color="gray.600">{t("nftMint.noEligibleNFT")}</Text>
                        )}
                      </Stack>
                    </Box>
                  </Stack>
                ) : (
                  <Text fontSize="sm" color="blue.700">
                    {t("nftMint.noScores")}
                  </Text>
                )}
              </Box>
            )}

            {/* Wallet connection status */}
            {!isConnected && (
              <Box p={4} bg="yellow.50" borderColor="yellow.200" borderWidth="1px" borderRadius="md">
                <Text color="yellow.800" fontWeight="medium">
                  {t("nftMint.connectWallet")}
                </Text>
                <Text fontSize="sm" color="yellow.700" mt={1}>
                  {t("nftMint.connectWalletDesc")}
                </Text>
              </Box>
            )}

            {isConnected && address && (
              <Box p={4} bg="green.50" borderColor="green.200" borderWidth="1px" borderRadius="md">
                <Text color="green.800" fontWeight="medium">
                  {t("nftMint.walletConnected")}
                </Text>
                <Text fontSize="sm" color="green.700" mt={1} fontFamily="mono">
                  {address}
                </Text>
              </Box>
            )}

            {/* NFT 等级选择 */}
            <Box>
              <Heading size="md" mb={4}>
                {t("nftMint.selectTier")}
              </Heading>
              
              {!nftEligibility.nft1 && !nftEligibility.nft2 && !nftEligibility.nft3 ? (
                  <Box p={6} bg="gray.50" borderRadius="md" textAlign="center">
                  <Text color="gray.600" mb={2}>
                    {t("nftMint.noEligibleGrades")}
                  </Text>
                  <Text fontSize="sm" color="gray.500">
                    {t("nftMint.noEligibleGradesDesc")}
                  </Text>
                </Box>
              ) : (
                <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
                  {NFT_TIERS.map((tier) => {
                    const isEligible = nftEligibility[tier.level];
                    const isDisabled = !isConnected || !isEligible;

                    return (
                      <Box
                        key={tier.level}
                        p={6}
                        bg="white"
                        borderRadius="md"
                        shadow="sm"
                        borderWidth="2px"
                        borderColor={isEligible ? `${tier.colorScheme}.200` : "gray.200"}
                        opacity={isEligible ? 1 : 0.6}
                      >
                        <Stack gap={4}>
                          <Box>
                            <HStack justify="space-between" mb={2}>
                              <Heading size="sm">{tier.name}</Heading>
                              {isEligible ? (
                                <Badge colorScheme={tier.colorScheme}>{t("nftMint.eligible")}</Badge>
                              ) : (
                                <Badge colorScheme="gray">{t("nftMint.notEligible")}</Badge>
                              )}
                            </HStack>
                            <Text fontSize="sm" color="gray.600" mb={2}>
                              {tier.description}
                            </Text>
                            <Text fontSize="xs" color="gray.500" mb={1}>
                              {t("nftMint.requirement")}: <strong>{tier.requirement}</strong>
                            </Text>
                            <Text fontSize="xs" color="gray.500" fontFamily="mono">
                              {t("nftMint.contract")}: {tier.contractAddress.slice(0, 10)}...
                            </Text>
                          </Box>

                          <Box borderTop="1px solid" borderColor="gray.200" />

                          {isEligible ? (
                            <NFTMintButton
                              contractAddress={tier.contractAddress}
                              onMintSuccess={handleMintSuccess(tier.name)}
                            />
                          ) : (
                            <Box p={4} bg="gray.50" borderRadius="md" textAlign="center">
                              <Text fontSize="sm" color="gray.500">
                                {t("nftMint.requires", { requirement: tier.requirement })}
                              </Text>
                            </Box>
                          )}
                        </Stack>
                      </Box>
                    );
                  })}
                </SimpleGrid>
              )}
            </Box>

            {/* Instructions */}
            <Box p={4} bg="gray.50" borderRadius="md">
              <Heading size="sm" mb={2}>
                {t("nftMint.instructions")}
              </Heading>
              <Stack gap={2} fontSize="sm" color="gray.700">
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction1") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction2") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction3") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction4") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction5") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction6") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction7") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction8") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction9") }} />
                <Text dangerouslySetInnerHTML={{ __html: t("nftMint.instruction10") }} />
                <Text color="blue.600" fontWeight="medium">{t("nftMint.getSepoliaETH")}</Text>
                <Text color="blue.600" fontSize="xs" ml={4}>
                  - Sepolia Faucet: https://sepoliafaucet.com/
                </Text>
                <Text color="blue.600" fontSize="xs" ml={4}>
                  - Alchemy Faucet: https://sepoliafaucet.com/
                </Text>
              </Stack>
            </Box>

            {/* Contract Info */}
            <Box p={4} bg="gray.50" borderRadius="md">
              <Heading size="sm" mb={2}>
                {t("nftMint.contractInfo")}
              </Heading>
              <Stack gap={2} fontSize="sm">
                {NFT_TIERS.map((tier) => (
                  <Text key={tier.level}>
                    <strong>{tier.name}:</strong>{" "}
                    <Text as="span" fontFamily="mono" color="blue.600">
                      {tier.contractAddress}
                    </Text>
                  </Text>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Container>
      </FeatureGuard>
    </>
  );
}


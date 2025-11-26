import Head from "next/head";
import {
  Box,
  Container,
  Heading,
  SimpleGrid,
  Stack,
  Text,
  Button,
  Flex,
  Badge,
  VStack,
  HStack,
} from "@chakra-ui/react";
import { Navbar } from "../components/Navbar";
import { BackButton } from "../components/BackButton";
import { useAuth } from "../contexts/AuthContext";
import { useAccount } from "wagmi";
import { FeatureGuard } from "../components/access/FeatureGuard";
import { useChain } from "../contexts/ChainContext";
import { useReward } from "../contexts/RewardContext";
import { useI18n } from "../contexts/I18nContext";
import { fetchStudentACourseNamesFromFile } from "../services/dataStore";
import { useMemo, useState, useEffect } from "react";

export default function ProfilePage() {
  const { username, userRole } = useAuth();
  const { address, isConnected } = useAccount();
  const { role } = useChain();
  const { t } = useI18n();
  const { rewards, getRewardsByStudentName } = useReward();
  const [aCourses, setACourses] = useState<string[]>([]);

  // 实时获取学生的A课程
  useEffect(() => {
    if (userRole === "student" && username) {
      // 实时从 JSON 文件获取数据
      const loadACourses = async () => {
        const courses = await fetchStudentACourseNamesFromFile(username);
        setACourses(courses);
      };

      loadACourses();

      // 监听更新事件（当有新的A成绩记录添加时）
      const handleUpdate = async () => {
        const updatedCourses = await fetchStudentACourseNamesFromFile(username);
        setACourses(updatedCourses);
      };

      window.addEventListener("aStudentsUpdated", handleUpdate);
      return () => window.removeEventListener("aStudentsUpdated", handleUpdate);
    }
  }, [userRole, username]);

  // 获取当前学生的奖励记录
  const studentRewards = useMemo(() => {
    if (userRole === "student" && username) {
      return getRewardsByStudentName(username);
    }
    return [];
  }, [userRole, username, getRewardsByStudentName, rewards]);

  // Mock data
  const mockData = {
    ordersCount: 8,
    recentOrders: [
      { id: "ORD001", product: "Outstanding Student NFT Badge", status: "Completed", date: "2024-01-10" },
      { id: "ORD002", product: "Campus Souvenir Set", status: "Shipping", date: "2024-01-15" },
    ],
  };

  return (
    <>
      <Head>
        <title>Profile | Lingnan CrownCred</title>
      </Head>
      <Navbar />
      <FeatureGuard>
        <Box bg="gray.50" minH="100vh" py={10}>
          <Container maxW="6xl">
            <Flex align="center" gap={4} mb={6}>
              <BackButton />
              <Heading>{t("profile.title")}</Heading>
            </Flex>

            {/* 用户信息卡片 */}
            <Box bg="white" borderRadius="lg" p={6} mb={6} shadow="sm">
              <Stack gap={4}>
                <Flex justify="space-between" align="center">
                  <VStack align="flex-start" gap={2}>
                    <HStack gap={3}>
                      <Heading size="md">{username}</Heading>
                      <Badge colorScheme={userRole === "admin" ? "purple" : "blue"}>
                        {userRole === "admin" ? t("navbar.admin") : t("navbar.student")}
                      </Badge>
                    </HStack>
                    <Text color="gray.600" fontSize="sm">
                      {t("profile.currentRole")}: {role === "student" ? t("navbar.student") : role === "admin" ? t("navbar.admin") : t("navbar.third")}
                    </Text>
                  </VStack>
                  {isConnected && address && (
                    <VStack align="flex-end" gap={1}>
                      <Text fontSize="xs" color="gray.500">
                        {t("profile.walletAddress")}
                      </Text>
                      <Text fontSize="sm" fontFamily="mono">
                        {address.slice(0, 6)}...{address.slice(-4)}
                      </Text>
                    </VStack>
                  )}
                </Flex>
              </Stack>
            </Box>

            {/* My A Courses */}
            {userRole === "student" && (
              <Box bg="white" borderRadius="lg" p={6} mb={6} shadow="sm">
                <Heading size="md" mb={4}>
                  {t("profile.aCourses")}
                </Heading>
                {aCourses.length > 0 ? (
                  <Stack gap={2}>
                    {aCourses.map((course) => (
                      <Flex
                        key={course}
                        justify="space-between"
                        align="center"
                        p={3}
                        bg="green.50"
                        borderRadius="md"
                        borderLeft="4px"
                        borderLeftColor="green.500"
                      >
                        <Text fontWeight="medium">{course}</Text>
                        <Badge colorScheme="green">{t("profile.aGrade")}</Badge>
                      </Flex>
                    ))}
                  </Stack>
                ) : (
                  <Text color="gray.600">{t("profile.noACourses")}</Text>
                )}
              </Box>
            )}

            {/* 奖励记录 */}
            {userRole === "student" && studentRewards.length > 0 && (
              <Box bg="white" borderRadius="lg" p={6} mb={6} shadow="sm">
                <Heading size="md" mb={4}>
                  {t("profile.rewards")}
                </Heading>
                <Stack gap={3}>
                  {studentRewards
                    .sort((a, b) => b.createdAt - a.createdAt)
                    .slice(0, 10)
                    .map((reward) => (
                      <Flex
                        key={reward.id}
                        justify="space-between"
                        align="center"
                        p={3}
                        bg="gray.50"
                        borderRadius="md"
                      >
                        <VStack align="flex-start" gap={1}>
                          <Text fontWeight="medium">{reward.reason}</Text>
                          <Text fontSize="sm" color="gray.600">
                            {new Date(reward.createdAt).toLocaleString()}
                          </Text>
                        </VStack>
                        <VStack align="flex-end" gap={1}>
                          <Badge
                            colorScheme={reward.type === "auto" ? "blue" : "purple"}
                          >
                            {reward.type === "auto" ? t("reward.auto") : t("reward.manualType")}
                          </Badge>
                          <Text fontSize="lg" fontWeight="bold" color="orange.600">
                            +{reward.amount} LNTC
                          </Text>
                        </VStack>
                      </Flex>
                    ))}
                </Stack>
                {studentRewards.length > 10 && (
                  <Text fontSize="sm" color="gray.500" mt={4} textAlign="center">
                    {t("profile.viewAll")} 10, {studentRewards.length} {t("common.noData")}
                  </Text>
                )}
              </Box>
            )}

            {/* 最近订单 */}
            <Box bg="white" borderRadius="lg" p={6} mb={6} shadow="sm">
              <Heading size="md" mb={4}>
                {t("profile.orders")}
              </Heading>
              {mockData.recentOrders.length > 0 ? (
                <Stack gap={3}>
                  {mockData.recentOrders.map((order) => (
                    <Flex
                      key={order.id}
                      justify="space-between"
                      align="center"
                      p={3}
                      bg="gray.50"
                      borderRadius="md"
                    >
                      <VStack align="flex-start" gap={1}>
                        <Text fontWeight="medium">{order.product}</Text>
                        <Text fontSize="sm" color="gray.600">
                          {t("profile.orderId")}: {order.id} | {order.date}
                        </Text>
                      </VStack>
                      <Badge
                        colorScheme={
                          order.status === t("profile.orderStatus.completed")
                            ? "green"
                            : order.status === t("profile.orderStatus.shipping")
                            ? "blue"
                            : "orange"
                        }
                      >
                        {order.status}
                      </Badge>
                    </Flex>
                  ))}
                </Stack>
              ) : (
                <Text color="gray.500" textAlign="center" py={4}>
                  {t("common.noData")}
                </Text>
              )}
              <Button variant="ghost" colorScheme="blue" mt={4} width="full">
                {t("profile.viewAll")} →
              </Button>
            </Box>

            {/* 快捷操作 */}
            <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
              <Button
                colorScheme="blue"
                size="lg"
                onClick={() => (window.location.href = "/shop")}
              >
                {t("profile.goShop")}
              </Button>
              {userRole === "admin" && (
                <Button
                  colorScheme="purple"
                  size="lg"
                  variant="outline"
                  onClick={() => (window.location.href = "/admin")}
                >
                  {t("profile.admin")}
                </Button>
              )}
            </SimpleGrid>
          </Container>
        </Box>
      </FeatureGuard>
    </>
  );
}


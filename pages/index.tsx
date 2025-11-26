import Head from "next/head";
import Link from "next/link";
import {
  Badge,
  Box,
  Button,
  Container,
  Heading,
  SimpleGrid,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Navbar } from "../components/Navbar";
import { useI18n } from "../contexts/I18nContext";

export default function Home() {
  const { t } = useI18n();
  
  const moduleCards = [
    {
      title: t("module.scoreEntry.title"),
      role: t("module.scoreEntry.role"),
      description: t("module.scoreEntry.description"),
      href: "/score-entry",
      accent: "blue",
      icon: "📝",
    },
    {
      title: t("module.shop.title"),
      role: t("module.shop.role"),
      description: t("module.shop.description"),
      href: "/shop",
      accent: "teal",
      icon: "🛒",
    },
    {
      title: t("module.nftMint.title"),
      role: t("module.nftMint.role"),
      description: t("module.nftMint.description"),
      href: "/nft-mint",
      accent: "purple",
      icon: "🎨",
    },
    {
      title: t("module.claim.title"),
      role: t("module.claim.role"),
      description: t("module.claim.description"),
      href: "/claim",
      accent: "green",
      icon: "💰",
    },
    {
      title: t("module.profile.title"),
      role: t("module.profile.role"),
      description: t("module.profile.description"),
      href: "/profile",
      accent: "pink",
      icon: "👤",
    },
  ];
  
  return (
    <>
      <Head>
        <title>Lingnan CrownCred | {t("home.title")}</title>
      </Head>
      <Navbar />
      <Box
        minH="100vh"
        position="relative"
        bgGradient="linear(to-br, blue.50, purple.50, pink.50)"
        _before={{
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `
            radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 40% 20%, rgba(236, 72, 153, 0.08) 0%, transparent 50%)
          `,
          pointerEvents: "none",
        }}
      >
        <Container maxW="1200px" py={{ base: 12, md: 20 }} position="relative" zIndex={1}>
          <Stack gap={16}>
            {/* Hero Section - 网站介绍 */}
            <VStack gap={6} textAlign="center" maxW="800px" mx="auto">
              <Badge
                colorScheme="blue"
                px={4}
                py={1.5}
                borderRadius="full"
                fontSize="sm"
                fontWeight="medium"
              >
                {t("home.hero.badge")}
              </Badge>
              <Heading
                size={{ base: "xl", md: "2xl" }}
                lineHeight="1.3"
                color="gray.800"
                fontWeight="700"
              >
                {t("home.hero.title")}
              </Heading>
              <Text
                fontSize={{ base: "md", md: "lg" }}
                color="gray.600"
                lineHeight="1.7"
                maxW="680px"
              >
                {t("home.hero.description")}
              </Text>
            </VStack>

            {/* Core Modules - 模块入口 */}
            <Stack gap={8}>
              <Heading
                size="lg"
                textAlign="center"
                color="gray.700"
                fontWeight="600"
              >
                {t("home.modules.title")}
              </Heading>
              <SimpleGrid
                columns={{ base: 1, md: 2, lg: 3 }}
                gap={6}
              >
                {moduleCards.map((card) => (
                  <Link key={card.title} href={card.href} style={{ textDecoration: 'none' }}>
                    <Box
                      bg="white"
                      p={6}
                      borderRadius="xl"
                      shadow="sm"
                      borderWidth="1px"
                      borderColor="gray.200"
                      transition="all 0.2s"
                      _hover={{
                        shadow: "lg",
                        transform: "translateY(-4px)",
                        borderColor: `${card.accent}.300`,
                      }}
                      h="100%"
                      display="flex"
                      flexDirection="column"
                    >
                      <Stack gap={4} flex="1">
                        <VStack align="flex-start" gap={2}>
                          <Text fontSize="3xl">{card.icon}</Text>
                          <Badge
                            colorScheme={card.accent}
                            fontSize="xs"
                            px={2}
                            py={1}
                            borderRadius="md"
                            textTransform="none"
                            fontWeight="500"
                          >
                            {card.role}
                          </Badge>
                          <Heading size="md" color="gray.800" fontWeight="600">
                            {card.title}
                          </Heading>
                        </VStack>
                        <Text
                          color="gray.600"
                          fontSize="sm"
                          lineHeight="1.6"
                          flex="1"
                        >
                          {card.description}
                        </Text>
                        <Button
                          colorScheme={card.accent}
                          variant="ghost"
                          size="sm"
                          alignSelf="flex-start"
                          mt="auto"
                          _hover={{
                            bg: `${card.accent}.50`,
                            color: `${card.accent}.600`,
                          }}
                        >
                          {t("home.modules.enter")} →
                        </Button>
                      </Stack>
                    </Box>
                  </Link>
                ))}
              </SimpleGrid>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </>
  );
}
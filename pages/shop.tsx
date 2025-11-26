import Head from "next/head";
import {
  Box,
  Container,
  Heading,
  SimpleGrid,
  Button,
  Flex,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";
import { Navbar } from "../components/Navbar";
import { BackButton } from "../components/BackButton";
import { ProductCard } from "../components/shop/ProductCard";
import { AddProductForm } from "../components/shop/AddProductForm";
import { useShop } from "../contexts/ShopContext";
import { useAuth } from "../contexts/AuthContext";
import { useI18n } from "../contexts/I18nContext";
import { FeatureGuard } from "../components/access/FeatureGuard";

export default function ShopPage() {
  const { products, getProductsByCategory } = useShop();
  const { userRole } = useAuth();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"all" | "nft" | "physical">("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const nftProducts = getProductsByCategory("nft");
  const physicalProducts = getProductsByCategory("physical");

  const displayProducts =
    activeTab === "all"
      ? products
      : activeTab === "nft"
      ? nftProducts
      : physicalProducts;

  const isAdmin = userRole === "admin";

  return (
    <>
      <Head>
        <title>Exchange Shop | Lingnan CrownCred</title>
      </Head>
      <Navbar />
      <FeatureGuard>
        <Box bg="gray.50" minH="100vh" py={10}>
          <Container maxW="7xl">
            <Flex justify="space-between" align="center" mb={6}>
              <Flex align="center" gap={4}>
                <BackButton />
                <Heading>{t("shop.title")}</Heading>
              </Flex>
              {isAdmin && (
                <Button
                  colorScheme="blue"
                  onClick={() => setShowAddForm(!showAddForm)}
                >
                  {showAddForm ? t("shop.cancelAdd") : t("shop.addProduct")}
                </Button>
              )}
            </Flex>

            {/* 管理员添加商品表单 */}
            {isAdmin && showAddForm && (
              <Box mb={6}>
                <AddProductForm onClose={() => setShowAddForm(false)} />
              </Box>
            )}

            {/* 分类标签页 */}
            <Box mb={6}>
              <Flex gap={2} wrap="wrap">
                <Button
                  variant={activeTab === "all" ? "solid" : "outline"}
                  colorScheme="blue"
                  onClick={() => setActiveTab("all")}
                  size="sm"
                >
                  {t("shop.all")} ({products.length})
                </Button>
                <Button
                  variant={activeTab === "nft" ? "solid" : "outline"}
                  colorScheme="purple"
                  onClick={() => setActiveTab("nft")}
                  size="sm"
                >
                  {t("shop.nft")} ({nftProducts.length})
                </Button>
                <Button
                  variant={activeTab === "physical" ? "solid" : "outline"}
                  colorScheme="orange"
                  onClick={() => setActiveTab("physical")}
                  size="sm"
                >
                  {t("shop.physical")} ({physicalProducts.length})
                </Button>
              </Flex>
            </Box>

            {/* 商品列表 */}
            {displayProducts.length > 0 ? (
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
                {displayProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </SimpleGrid>
            ) : (
              <Box
                textAlign="center"
                py={16}
                bg="white"
                borderRadius="lg"
                borderWidth="1px"
                borderColor="gray.200"
              >
                <Text color="gray.500" fontSize="lg">
                  {t("common.noData")}
                </Text>
                {isAdmin && (
                  <Button
                    mt={4}
                    colorScheme="blue"
                    onClick={() => setShowAddForm(true)}
                  >
                    {t("shop.addProduct")}
                  </Button>
                )}
              </Box>
            )}
          </Container>
        </Box>
      </FeatureGuard>
    </>
  );
}


import { useState } from "react";
import {
  Box,
  Button,
  Input,
  Stack,
  Text,
  Textarea,
  Heading,
} from "@chakra-ui/react";
import { useShop } from "../../contexts/ShopContext";
import { useToast } from "../../hooks/useToast";
import { useI18n } from "../../contexts/I18nContext";
import { ethers } from "ethers";

export function AddProductForm({ onClose }: { onClose: () => void }) {
  const { addProduct } = useShop();
  const { t } = useI18n();
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    price: "",
    stock: "",
    category: "nft" as "nft" | "physical",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 验证表单
    if (!formData.name.trim()) {
      toast({ title: t("common.error"), status: "error" });
      return;
    }
    if (!formData.price.trim() || parseFloat(formData.price) <= 0) {
      toast({ title: t("common.error"), status: "error" });
      return;
    }
    if (formData.stock !== "" && parseInt(formData.stock) < 0) {
      toast({ title: t("common.error"), status: "error" });
      return;
    }

    // 将价格转换为 wei（假设价格输入是 LNTC）
    const priceInWei = ethers.utils.parseEther(formData.price).toString();

    // 添加商品
    addProduct({
      name: formData.name,
      description: formData.description,
      image: formData.image || "https://picsum.photos/400/300?random=" + Date.now(),
      price: priceInWei,
      stock: formData.stock === "" ? 0 : parseInt(formData.stock),
      category: formData.category,
    });

    toast({
      title: t("common.success"),
      status: "success",
      duration: 2000,
    });

    // 重置表单
    setFormData({
      name: "",
      description: "",
      image: "",
      price: "",
      stock: "",
      category: "nft",
    });

    onClose();
  };

  return (
    <Box bg="white" p={6} borderRadius="lg" maxW="2xl" mx="auto">
      <Heading size="md" mb={4}>
        {t("shop.addProduct")}
      </Heading>
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <Box>
            <Text fontSize="sm" fontWeight="medium" mb={2}>
              {t("shop.productName")} *
            </Text>
            <Input
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder={t("shop.productName")}
              required
            />
          </Box>

          <Box>
            <Text fontSize="sm" fontWeight="medium" mb={2}>
              {t("shop.description")}
            </Text>
            <Textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder={t("shop.description")}
              rows={3}
            />
          </Box>

          <Box>
            <Text fontSize="sm" fontWeight="medium" mb={2}>
              {t("shop.imageUrl")}
            </Text>
            <Input
              value={formData.image}
              onChange={(e) =>
                setFormData({ ...formData, image: e.target.value })
              }
              placeholder="https://example.com/image.jpg"
            />
            <Text fontSize="xs" color="gray.500" mt={1}>
              {t("common.loading")}
            </Text>
          </Box>

          <Box display="flex" gap={4}>
            <Box flex={1}>
              <Text fontSize="sm" fontWeight="medium" mb={2}>
                {t("reward.amount")} *
              </Text>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                placeholder="0.00"
                required
              />
            </Box>

            <Box flex={1}>
              <Text fontSize="sm" fontWeight="medium" mb={2}>
                {t("shop.stock")}
              </Text>
              <Input
                type="number"
                min="0"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: e.target.value })
                }
                placeholder={t("shop.unlimited")}
              />
            </Box>
          </Box>

          <Box>
            <Text fontSize="sm" fontWeight="medium" mb={2}>
              {t("shop.category")} *
            </Text>
            <Box
              as="select"
              value={formData.category}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setFormData({
                  ...formData,
                  category: e.target.value as "nft" | "physical",
                })
              }
              width="100%"
              p={2}
              borderWidth="1px"
              borderColor="gray.300"
              borderRadius="md"
              bg="white"
            >
              <option value="nft">{t("shop.nft")}</option>
              <option value="physical">{t("shop.physical")}</option>
            </Box>
          </Box>

          <Stack direction="row" justify="flex-end" gap={2} mt={4}>
            <Button variant="ghost" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" colorScheme="blue">
              {t("shop.addProduct")}
            </Button>
          </Stack>
        </Stack>
      </form>
    </Box>
  );
}


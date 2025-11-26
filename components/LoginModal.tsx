import {
  Button,
  Input,
  Stack,
  Text,
  Heading,
  Box,
  Flex,
} from "@chakra-ui/react";
import { useState } from "react";
import React from "react";
import { useI18n } from "../contexts/I18nContext";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (username: string, password: string, role: "admin" | "student" | "third") => void;
  isLoading?: boolean;
  error?: string;
  defaultRole?: "admin" | "student" | "third"; // 预设角色
}

export function LoginModal({
  isOpen,
  onClose,
  onLogin,
  isLoading = false,
  error,
  defaultRole = "student",
}: LoginModalProps) {
  const { t } = useI18n();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "student" | "third">(defaultRole);

  // 当 defaultRole 变化时，更新 role，并清空输入
  React.useEffect(() => {
    setRole(defaultRole);
    setUsername("");
    setPassword("");
  }, [defaultRole, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && password.trim()) {
      onLogin(username, password, role);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <Box
      position="fixed"
      top="0"
      left="0"
      right="0"
      bottom="0"
      bg="blackAlpha.600"
      backdropFilter="blur(4px)"
      zIndex={9999}
      display="flex"
      alignItems="center"
      justifyContent="center"
      p={4}
    >
      <Box
        bg="white"
        maxW="md"
        width="100%"
        borderRadius="lg"
        shadow="xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <Box p={6} borderBottomWidth="1px" borderColor="gray.200">
            <Heading size="lg" mb={2}>{t("login.title")}</Heading>
            <Text fontSize="sm" color="gray.600">
              {t("login.subtitle")}
            </Text>
          </Box>

          {/* Body */}
          <Box p={6}>
            <Stack gap={4}>
              {error && (
                <Box
                  bg="red.50"
                  borderColor="red.200"
                  borderWidth="1px"
                  borderRadius="md"
                  p={3}
                  color="red.700"
                >
                  <Text fontSize="sm" fontWeight="medium">
                    {error}
                  </Text>
                </Box>
              )}
              
              <Box>
                <Text fontSize="sm" fontWeight="medium" mb={2}>
                  {t("login.role")}
                </Text>
                <Box
                  as="select"
                  value={role}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => 
                    setRole(e.target.value as "admin" | "student" | "third")
                  }
                  disabled={isLoading}
                  width="100%"
                  p={2}
                  borderWidth="1px"
                  borderColor="gray.300"
                  borderRadius="md"
                  bg="white"
                  cursor={isLoading ? "not-allowed" : "pointer"}
                  style={{
                    opacity: isLoading ? 0.6 : 1,
                  }}
                >
                  <option value="student">{t("navbar.student")}</option>
                  <option value="admin">{t("navbar.admin")}</option>
                  <option value="third">{t("navbar.third")}</option>
                </Box>
              </Box>

              <Box>
                <Text fontSize="sm" fontWeight="medium" mb={2}>
                  {t("login.username")}
                </Text>
                <Input
                  type="text"
                  placeholder={t("login.username")}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  isDisabled={isLoading}
                  required
                />
              </Box>

              <Box>
                <Text fontSize="sm" fontWeight="medium" mb={2}>
                  {t("login.password")}
                </Text>
                <Input
                  type="password"
                  placeholder={t("login.password")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  isDisabled={isLoading}
                  required
                />
              </Box>

              <Text fontSize="xs" color="gray.500" mt={-2}>
                {t("login.hint")}
              </Text>
            </Stack>
          </Box>

          {/* Footer */}
          <Box p={6} borderTopWidth="1px" borderColor="gray.200">
            <Button
              type="submit"
              colorScheme="blue"
              width="full"
              isLoading={isLoading}
              loadingText={t("login.loading")}
            >
              {t("login.submit")}
            </Button>
          </Box>
        </form>
      </Box>
    </Box>
  );
}


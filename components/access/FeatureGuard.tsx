import { Box, Text, Heading, Flex, Button } from "@chakra-ui/react";
import { useAuth } from "../../contexts/AuthContext";
import { useI18n } from "../../contexts/I18nContext";

interface FeatureGuardProps {
  children: React.ReactNode;
  allowedRoles?: ("admin" | "student" | "third")[];
  fallback?: React.ReactNode;
}

export function FeatureGuard({
  children,
  allowedRoles,
  fallback,
}: FeatureGuardProps) {
  const { isAuthenticated, userRole } = useAuth();
  const { t } = useI18n();

  // 如果未登录，显示提示
  if (!isAuthenticated) {
    return (
      fallback || (
        <Flex
          direction="column"
          align="center"
          justify="center"
          minH="400px"
          gap={4}
          p={8}
        >
          <Box
            bg="yellow.50"
            borderColor="yellow.200"
            borderWidth="1px"
            borderRadius="md"
            p={6}
            maxW="xl"
            textAlign="center"
          >
            <Heading size="md" mb={2} color="yellow.700">
              {t("guard.loginRequired")}
            </Heading>
            <Text color="yellow.600">
              {t("guard.loginRequiredDesc")}
            </Text>
          </Box>
        </Flex>
      )
    );
  }

  // 如果指定了允许的角色，检查角色权限
  if (allowedRoles && userRole && !allowedRoles.includes(userRole)) {
    return (
      fallback || (
        <Flex
          direction="column"
          align="center"
          justify="center"
          minH="400px"
          gap={4}
          p={8}
        >
          <Box
            bg="red.50"
            borderColor="red.200"
            borderWidth="1px"
            borderRadius="md"
            p={6}
            maxW="xl"
            textAlign="center"
          >
            <Heading size="md" mb={2} color="red.700">
              {t("guard.permissionDenied")}
            </Heading>
            <Text color="red.600">
              {t("guard.permissionDeniedDesc", { 
                roles: allowedRoles.map(role => 
                  role === "admin" ? t("navbar.admin") : role === "third" ? t("navbar.third") : t("navbar.student")
                ).join(" " + t("common.or") + " ")
              })}
            </Text>
          </Box>
        </Flex>
      )
    );
  }

  return <>{children}</>;
}


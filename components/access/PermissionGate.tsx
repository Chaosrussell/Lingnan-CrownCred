import { Box, Button, Flex, Text, Heading } from "@chakra-ui/react";
import { useAccount } from "wagmi";
import { useI18n } from "../../contexts/I18nContext";

interface PermissionGateProps {
  allowedAddresses: string[];
  children: React.ReactNode;
  onConnect?: () => void;
}

export function PermissionGate({
  allowedAddresses,
  children,
  onConnect,
}: PermissionGateProps) {
  const { address, isConnected } = useAccount();
  const { t } = useI18n();
  const normalizedList = allowedAddresses.map((item) => item.toLowerCase());
  const hasAccess =
    isConnected && address ? normalizedList.includes(address.toLowerCase()) : false;

  if (!isConnected) {
    return (
      <Flex direction="column" align="center" gap={4} py={16}>
        <Box
          bg="blue.50"
          borderColor="blue.200"
          borderWidth="1px"
          borderRadius="md"
          p={6}
          maxW="xl"
        >
          <Heading size="md" mb={2} color="blue.700">
            {t("permission.connectWallet")}
          </Heading>
          <Text color="blue.600">
            {t("permission.connectWalletDesc")}
          </Text>
        </Box>
        {onConnect ? (
          <Button colorScheme="blue" onClick={onConnect}>
            {t("permission.connect")}
          </Button>
        ) : null}
      </Flex>
    );
  }

  if (!hasAccess) {
    return (
      <Box
        bg="red.50"
        borderColor="red.200"
        borderWidth="1px"
        borderRadius="md"
        p={6}
        maxW="3xl"
        mx="auto"
        mt={8}
      >
        <Heading size="md" mb={2} color="red.700">
          {t("permission.denied")}
        </Heading>
        <Text color="red.600">
          {t("permission.deniedDesc", { address: address || "" })}
        </Text>
      </Box>
    );
  }

  return <>{children}</>;
}


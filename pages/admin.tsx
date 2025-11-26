import { Box, Text, Heading, Flex, Input, Stack, Button, useToast as useChakraToast } from "@chakra-ui/react";
import { useState } from "react";
import { Navbar } from "../components/Navbar";
import { BackButton } from "../components/BackButton";
import { FeatureGuard } from "../components/access/FeatureGuard";
import { useI18n } from "../contexts/I18nContext";
import { addAGradeRecord, writeAStudentsToFile } from "../services/dataStore";

export default function AdminPage() {
  const { t } = useI18n();
  const chakraToast = useChakraToast();
  const [username, setUsername] = useState("");
  const [courseId, setCourseId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !courseId.trim()) {
      chakraToast({
        title: t("admin.error"),
        description: t("admin.errorFillAll"),
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      setIsSubmitting(true);

      // Add record to localStorage
      const result = await addAGradeRecord(username, courseId);
      if (!result.success) {
        chakraToast({
          title: t("admin.error"),
          description: result.message,
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        setIsSubmitting(false);
        return;
      }

      // Write to file
      const writeResult = await writeAStudentsToFile();
      if (!writeResult.success) {
        chakraToast({
          title: t("admin.partialSuccess"),
          description: t("admin.partialSuccessDesc"),
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      } else {
        chakraToast({
          title: t("admin.success"),
          description: t("admin.successDesc"),
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }

      // Reset form
      setUsername("");
      setCourseId("");
    } catch (error) {
      chakraToast({
        title: t("admin.error"),
        description: (error as Error)?.message || t("admin.failed"),
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <FeatureGuard allowedRoles={["admin"]}>
        <Box bg="gray.50" minH="100vh" py={10}>
          <Box maxW="6xl" mx="auto" px={6}>
            <Flex align="center" gap={4} mb={6}>
              <BackButton />
              <Heading>{t("admin.title")}</Heading>
            </Flex>

            <Box bg="white" borderRadius="lg" p={6} shadow="sm">
              <Stack gap={6}>
                <Box>
                  <Heading size="md" mb={4}>{t("admin.recordAGrade")}</Heading>
                  <Text color="gray.600" mb={6}>{t("admin.recordAGradeDesc")}</Text>

                  <form onSubmit={handleSubmit}>
                    <Stack gap={4}>
                      <Box>
                        <Text fontSize="sm" fontWeight="bold" mb={2}>
                          {t("admin.username")} *
                        </Text>
                        <Input
                          placeholder={t("admin.usernamePlaceholder")}
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                        />
                      </Box>

                      <Box>
                        <Text fontSize="sm" fontWeight="bold" mb={2}>
                          {t("admin.courseId")} *
                        </Text>
                        <Input
                          placeholder={t("admin.courseIdPlaceholder")}
                          value={courseId}
                          onChange={(e) => setCourseId(e.target.value)}
                        />
                      </Box>

                      <Button
                        type="submit"
                        colorScheme="blue"
                        isLoading={isSubmitting}
                        loadingText={t("admin.submitting")}
                      >
                        {t("admin.addRecord")}
                      </Button>
                    </Stack>
                  </form>
                </Box>
              </Stack>
            </Box>
          </Box>
        </Box>
      </FeatureGuard>
    </>
  );
}
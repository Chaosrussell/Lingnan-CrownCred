import Head from "next/head";
import {
  Box,
  Container,
  Heading,
  Stack,
  Flex,
} from "@chakra-ui/react";
import { useState } from "react";
import { FeatureGuard } from "@/components/access/FeatureGuard";
import { SingleEntryForm } from "@/components/score-entry/SingleEntryForm";
import { BatchUploadPanel } from "@/components/score-entry/BatchUploadPanel";
import { Navbar } from "@/components/Navbar";
import { BackButton } from "@/components/BackButton";
import { useI18n } from "@/contexts/I18nContext";

export default function ScoreEntryPage() {
  const [activeTab, setActiveTab] = useState<"single" | "batch">("single");
  const { t } = useI18n();

  return (
    <>
      <Head>
        <title>Score Entry | Lingnan CrownCred</title>
      </Head>
      <Navbar />
      <FeatureGuard allowedRoles={["admin"]}>
      <Box bg="gray.50" minH="100vh" py={10}>
        <Container maxW="6xl">
            <Flex align="center" gap={4} mb={8}>
              <BackButton />
              <Heading>Score Entry Center</Heading>
            </Flex>

            <Box
              bg="white"
              borderRadius="lg"
              borderWidth="1px"
              borderColor="gray.200"
              p={6}
            >
              <Box mb={6}>
                <Stack gap={3}>
                  <Box
                    display="flex"
                    gap={1}
                    borderBottom="1px"
                    borderColor="gray.200"
                    mb={4}
                  >
                    <button 
                      onClick={() => setActiveTab("single")}
                      style={{
                        padding: "10px 16px",
                        background: activeTab === "single" ? "#319795" : "transparent",
                        color: activeTab === "single" ? "white" : "inherit",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "4px 4px 0 0",
                        fontWeight: activeTab === "single" ? "bold" : "normal",
                      }}
                    >
                        Single Entry
                    </button>
                    <button
                      onClick={() => setActiveTab("batch")}
                      style={{
                        padding: "10px 16px",
                        background: activeTab === "batch" ? "#319795" : "transparent",
                        color: activeTab === "batch" ? "white" : "inherit",
                        border: "none",
                        cursor: "pointer",
                        borderRadius: "4px 4px 0 0",
                        fontWeight: activeTab === "batch" ? "bold" : "normal",
                      }}
                    >
                        Batch Import
                    </button>
                  </Box>
                </Stack>
              </Box>
              
              <Box>
                {activeTab === "single" && (
                  <SingleEntryForm />
                )}
                {activeTab === "batch" && (
                  <BatchUploadPanel />
                )}
              </Box>
            </Box>
        </Container>
      </Box>
      </FeatureGuard>
    </>
  );
}


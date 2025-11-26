import { useState } from "react";
import {
  Box,
  Input,
  Button,
  Stack,
  Text,
  Heading,
  Badge,
  Flex,
  VStack,
} from "@chakra-ui/react";
import { useScore } from "../../contexts/ScoreContext";
import { useToast } from "../../hooks/useToast";
import { useI18n } from "../../contexts/I18nContext";

export function ScoreQuery() {
  const { searchScores } = useScore();
  const { t } = useI18n();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ReturnType<typeof searchScores>>([]);

  const handleSearch = () => {
    if (!query.trim()) {
      toast({
        title: t("query.noResults"),
        status: "warning",
        duration: 2000,
      });
      return;
    }

    const searchResults = searchScores(query);
    setResults(searchResults);

    if (searchResults.length === 0) {
      toast({
        title: t("query.noResults"),
        description: t("query.noResultsDesc"),
        status: "info",
        duration: 3000,
      });
    } else {
      toast({
        title: t("query.results", { count: searchResults.length }),
        status: "success",
        duration: 2000,
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <Stack gap={4}>
      <Box>
        <Heading size="md" mb={4}>
          {t("query.title")}
        </Heading>
        <Text color="gray.600" fontSize="sm" mb={4}>
          {t("query.hint")}
        </Text>
        <Flex gap={2}>
          <Input
            placeholder={t("query.placeholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <Button colorScheme="blue" onClick={handleSearch}>
            {t("common.search")}
          </Button>
        </Flex>
      </Box>

      {results.length > 0 && (
        <Box>
          <Text fontSize="sm" color="gray.600" mb={2}>
            {t("query.results", { count: results.length })}
          </Text>
          <Stack gap={3}>
            {results.map((score) => (
              <Box
                key={score.id}
                p={4}
                borderWidth="1px"
                borderColor="gray.200"
                borderRadius="md"
                bg="gray.50"
              >
                <Flex justify="space-between" align="center">
                  <VStack align="flex-start" gap={1}>
                    <Text fontWeight="medium">{score.subject}</Text>
                    <Text fontSize="sm" color="gray.600">
                      {score.name} ({score.studentId}) | {score.term}
                    </Text>
                  </VStack>
                  <VStack align="flex-end" gap={1}>
                    <Badge
                      colorScheme={
                        score.score >= 90
                          ? "green"
                          : score.score >= 80
                          ? "blue"
                          : score.score >= 60
                          ? "orange"
                          : "red"
                      }
                      fontSize="md"
                      px={3}
                      py={1}
                    >
                      {score.score} 分
                    </Badge>
                    <Text fontSize="sm" color="gray.600">
                      {score.grade} {score.rank ? `| 排名: ${score.rank}` : ""}
                    </Text>
                  </VStack>
                </Flex>
              </Box>
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  );
}


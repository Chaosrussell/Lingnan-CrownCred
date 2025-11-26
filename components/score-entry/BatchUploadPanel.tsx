import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { useToast } from "../../hooks/useToast";
import { useI18n } from "../../contexts/I18nContext";
import { addMultipleAGradeRecords, writeAStudentsToFile, AStudentRecord } from "../../services/dataStore";

export interface ParsedRecord extends AStudentRecord {
  id: string;
  errors: string[];
}

interface BatchUploadPanelProps {
  onConfirm?: () => Promise<void> | void;
}

export function BatchUploadPanel({ onConfirm }: BatchUploadPanelProps) {
  const toast = useToast();
  const { t } = useI18n();
  const [rows, setRows] = useState<ParsedRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const validRows = useMemo(() => rows.filter((row) => row.errors.length === 0), [rows]);

  const handleTemplateDownload = () => {
    const template = {
      a_students: [
        { username: "20230001", CourseId: "20250567" },
        { username: "20230002", CourseId: "20250077" },
      ],
    };
    const dataStr = JSON.stringify(template, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "a_students-template.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetRows = () => setRows([]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data.a_students || !Array.isArray(data.a_students)) {
        toast({
          status: "error",
          title: "Invalid Format",
          description: "JSON must contain an 'a_students' array",
        });
        return;
      }

      const usernameSet = new Set<string>();
      const courseSet = new Set<string>();
      const parsed: ParsedRecord[] = data.a_students.map((row: any, index: number) => {
        const errors: string[] = [];

        const username = row.username?.toString().trim() ?? "";
        const courseId = row.CourseId?.toString().trim() ?? "";

        if (!username) {
          errors.push("Username is required");
        }
        if (!courseId) {
          errors.push("CourseId is required");
        }

        const key = `${username}-${courseId}`;
        if (courseSet.has(key)) {
          errors.push("Duplicate record in file");
        }
        courseSet.add(key);

        return {
          id: `${username || "row"}-${index}`,
          username,
          CourseId: courseId,
          errors,
        };
      });

      if (!parsed.length) {
        toast({
          status: "warning",
          title: "Empty File",
          description: "No records found in file",
        });
        return;
      }

      setRows(parsed);
      toast({
        status: "success",
        title: "Import Success",
        description: `Successfully parsed ${parsed.length} records`,
      });
    } catch (error) {
      toast({
        status: "error",
        title: "Parse Error",
        description: (error as Error)?.message ?? "Failed to parse JSON",
      });
    } finally {
      event.target.value = "";
    }
  };

  const handleConfirm = async () => {
    try {
      setIsSubmitting(true);

      // Add records to localStorage
      const result = await addMultipleAGradeRecords(
        validRows.map((r) => ({ username: r.username, CourseId: r.CourseId }))
      );

      if (result.successful === 0) {
        toast({
          status: "error",
          title: "Error",
          description: result.message,
        });
        setIsSubmitting(false);
        return;
      }

      // Write to file
      const writeResult = await writeAStudentsToFile();
      if (!writeResult.success) {
        toast({
          status: "warning",
          title: "Partial Success",
          description: `${result.successful} records added but file write failed`,
        });
      } else {
        toast({
          status: "success",
          title: "Success",
          description: `${result.successful} records imported and written to a_students.json`,
        });
      }

      resetRows();
      setIsOpen(false);
      await onConfirm?.();
    } catch (error) {
      toast({
        status: "error",
        title: "Error",
        description: (error as Error)?.message ?? "Failed to confirm import",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Box bg="white" p={6} borderRadius="lg" shadow="sm">
        <Stack gap={4}>
          <Stack gap={1}>
            <Text fontSize="xl" fontWeight="bold">
              Batch Import
            </Text>
            <Text color="gray.500">
              Import A grade records from JSON file
            </Text>
          </Stack>
          <Flex
            direction={["column", null, "row"]}
            justify="space-between"
            align="center"
            gap={4}
          >
            <Stack direction="row" gap={4}>
              <Button variant="outline" onClick={handleTemplateDownload}>
                Download Template
              </Button>
              <Button
                as="label"
                colorScheme="blue"
                cursor="pointer"
              >
                Import JSON
                <input
                  id="batch-upload"
                  type="file"
                  accept=".json"
                  onChange={handleFileChange}
                  hidden
                />
              </Button>
              <Button variant="ghost" onClick={resetRows} disabled={!rows.length}>
                Clear Data
              </Button>
            </Stack>
            <Stack gap={1} textAlign="right">
              <Text fontWeight="medium">Valid Records: {validRows.length}</Text>
              <Text color="gray.500">Total Records: {rows.length}</Text>
            </Stack>
          </Flex>

          {rows.length ? (
            <Box mt={6} borderWidth="1px" borderRadius="lg" overflowX="auto">
              <Box as="table" width="100%" style={{ borderCollapse: "collapse" }}>
                <Box as="thead" bg="gray.50">
                  <Box as="tr">
                    <Box as="th" p={2} textAlign="left" borderBottom="1px solid" borderColor="gray.200">Username</Box>
                    <Box as="th" p={2} textAlign="left" borderBottom="1px solid" borderColor="gray.200">Course ID</Box>
                    <Box as="th" p={2} textAlign="left" borderBottom="1px solid" borderColor="gray.200">Status</Box>
                  </Box>
                </Box>
                <Box as="tbody">
                  {rows.map((row) => (
                    <Box as="tr" key={row.id} borderBottom="1px solid" borderColor="gray.100">
                      <Box as="td" p={2}>{row.username}</Box>
                      <Box as="td" p={2}>{row.CourseId}</Box>
                      <Box as="td" p={2}>
                        {row.errors.length ? (
                          <Stack gap={1}>
                            <Badge colorScheme="red">Error</Badge>
                            <Text fontSize="xs" color="red.500">
                              {row.errors.join(" / ")}
                            </Text>
                          </Stack>
                        ) : (
                          <Badge colorScheme="green">Valid</Badge>
                        )}
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          ) : (
            <Box mt={6} bg="blue.50" borderColor="blue.200" borderWidth="1px" borderRadius="md" p={4}>
              <Heading size="sm" mb={2} color="blue.700">
                Waiting for File
              </Heading>
              <Text color="blue.600" fontSize="sm">
                Click "Import JSON" to select a JSON file
              </Text>
            </Box>
          )}

          <Flex justify="flex-end" mt={6}>
            <Button
              colorScheme="blue"
              onClick={() => setIsOpen(true)}
              disabled={!rows.length || validRows.length === 0}
            >
              Confirm Import
            </Button>
          </Flex>
        </Stack>
      </Box>

      {isOpen && (
        <Box
          position="fixed"
          top="0"
          left="0"
          right="0"
          bottom="0"
          bg="blackAlpha.600"
          zIndex={1000}
          display="flex"
          alignItems="center"
          justifyContent="center"
          onClick={() => setIsOpen(false)}
        >
          <Box
            bg="white"
            width={["90%", "500px"]}
            maxHeight="80vh"
            shadow="xl"
            borderRadius="lg"
            onClick={(e) => e.stopPropagation()}
            display="flex"
            flexDirection="column"
          >
            <Box p={6} borderBottomWidth="1px">
              <Heading size="md">Confirm Import</Heading>
            </Box>
            <Box p={6} flex="1" overflowY="auto">
              <Stack gap={4}>
                <Text>
                  Confirm importing {validRows.length} valid record(s)?
                </Text>
                {rows.length !== validRows.length ? (
                  <Box bg="orange.50" borderLeftWidth="4px" borderLeftColor="orange.400" borderRadius="md" p={4}>
                    <Text color="orange.700" fontSize="sm">
                      Warning: {rows.length - validRows.length} records have errors and will be skipped
                    </Text>
                  </Box>
                ) : (
                  <Box bg="green.50" borderLeftWidth="4px" borderLeftColor="green.400" borderRadius="md" p={4}>
                    <Text color="green.700" fontSize="sm">
                      All records are valid
                    </Text>
                  </Box>
                )}
              </Stack>
            </Box>
            <Box p={6} borderTopWidth="1px" display="flex" gap={3}>
              <Button variant="outline" flex="1" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button
                colorScheme="blue"
                flex="1"
                onClick={handleConfirm}
                isLoading={isSubmitting}
                disabled={!validRows.length}
              >
                Confirm
              </Button>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
}


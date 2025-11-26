import {
  Button,
  Box,
  Grid,
  GridItem,
  Input,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";
import { useToast } from "../../hooks/useToast";
import { useI18n } from "../../contexts/I18nContext";
import { addAGradeRecord, writeAStudentsToFile } from "../../services/dataStore";

interface SingleEntryFormProps {
  onSubmit?: () => Promise<void> | void;
}

export function SingleEntryForm({ onSubmit }: SingleEntryFormProps) {
  const toast = useToast();
  const { t } = useI18n();
  const [username, setUsername] = useState("");
  const [courseId, setCourseId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    if (!username.trim()) {
      toast({
        status: "warning",
        title: "Incomplete Information",
        description: "Please enter a username",
      });
      return false;
    }
    if (!courseId.trim()) {
      toast({
        status: "warning",
        title: "Incomplete Information",
        description: "Please enter a course ID",
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);

      // Add record to localStorage
      const result = await addAGradeRecord(username, courseId);
      if (!result.success) {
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
          description: "Record added but file write failed",
        });
      } else {
        toast({
          status: "success",
          title: "Success",
          description: "A grade record added and written to a_students.json",
        });
      }

      // Reset form
      setUsername("");
      setCourseId("");

      // Call parent callback if provided
      await onSubmit?.();
    } catch (error) {
      toast({
        status: "error",
        title: "Error",
        description: (error as Error)?.message ?? "Failed to add record",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{backgroundColor: "white", padding: "24px", borderRadius: "8px"}}>
      <Stack gap={1} mb={6}>
        <Text fontSize="xl" fontWeight="bold">
          Single Entry
        </Text>
        <Text color="gray.500">Enter username and course ID to add an A grade record</Text>
      </Stack>
      <Grid templateColumns={["1fr", null, "repeat(2, 1fr)"]} gap={6}>
        <GridItem>
          <Box>
            <Text fontSize="sm" fontWeight="bold" mb={1}>
              Username *
            </Text>
            <Input
              value={username}
              placeholder="e.g., 20230001"
              onChange={(e) => setUsername(e.target.value)}
            />
          </Box>
        </GridItem>
        <GridItem>
          <Box>
            <Text fontSize="sm" fontWeight="bold" mb={1}>
              Course ID *
            </Text>
            <Input
              value={courseId}
              placeholder="e.g., 20250567"
              onChange={(e) => setCourseId(e.target.value)}
            />
          </Box>
        </GridItem>
        <GridItem colSpan={{ base: 1, md: 2 }}>
          <Stack gap={4}>
            <Button
              type="submit"
              colorScheme="blue"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </Stack>
        </GridItem>
      </Grid>
    </form>
  );
}



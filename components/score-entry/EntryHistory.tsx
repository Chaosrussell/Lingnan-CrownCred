import {
  Badge,
  Box,
  Heading,
  Stack,
  Text,
} from "@chakra-ui/react";
import { format } from "date-fns";

interface HistoryRecord {
  id: string;
  studentId: string;
  name: string;
  subject: string;
  action: "录入" | "修改" | "撤回";
  actor: string;
  txHash: string;
  timestamp: string;
  note?: string;
}

const mockHistory: HistoryRecord[] = [
  {
    id: "1",
    studentId: "20230001",
    name: "张三",
    subject: "数学",
    action: "录入",
    actor: "0x1111...2222",
    txHash: "0xabcdef1234567890",
    timestamp: new Date().toISOString(),
    note: "自动发放 50 LNTC",
  },
  {
    id: "2",
    studentId: "20230002",
    name: "李四",
    subject: "物理",
    action: "修改",
    actor: "0x1111...2222",
    txHash: "0xdef1234567890abc",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    note: "更新成绩，保留原始记录",
  },
  {
    id: "3",
    studentId: "20230003",
    name: "王五",
    subject: "英语",
    action: "录入",
    actor: "0x1111...2222",
    txHash: "0x4567890abcdef123",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

const actionColorMap: Record<HistoryRecord["action"], string> = {
  录入: "green",
  修改: "orange",
  撤回: "red",
};

export function EntryHistory() {
  return (
    <Box>
      <Heading fontSize="xl" mb={2}>
        链上操作记录
      </Heading>
      <Text color="gray.500" mb={4}>
        展示最近的成绩录入、修改与撤回操作，可追溯交易哈希与操作者。
      </Text>
      <Stack gap={4}>
        {mockHistory.map((record, index) => (
          <Stack key={record.id} gap={2} pb={2} borderBottom={index !== mockHistory.length - 1 ? "1px solid" : "none"} borderColor="gray.200">
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Stack gap={1}>
                <Text fontWeight="bold">
                  {record.name}（{record.studentId}）· {record.subject}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  {format(new Date(record.timestamp), "yyyy-MM-dd HH:mm")}
                </Text>
              </Stack>
              <Badge colorScheme={actionColorMap[record.action]}>{record.action}</Badge>
            </Box>
            <Stack gap={1} fontSize="sm">
              <Text>操作者：{record.actor}</Text>
              <Text>交易哈希：{record.txHash}</Text>
              {record.note ? <Text color="gray.600">{record.note}</Text> : null}
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}


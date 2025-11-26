// 字母等级类型
export type LetterGrade = "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "C-" | "D" | "F";

// 保留旧类型以兼容（可选）
export type ScoreGrade = "优秀" | "良好" | "合格";

export interface ScoreEntryPayload {
  name: string; // 用户名
  subject: string; // 课程id
  letterGrade: LetterGrade; // 成绩等级（必填）
}

export interface RewardEligibility {
  qualifies: boolean;
  reasons: string[];
}


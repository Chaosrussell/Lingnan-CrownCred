import { createContext, useContext, ReactNode, useState, useEffect } from "react";
import { calculateRewardByLetterGrade } from "../utils/gradeUtils";
import { LetterGrade } from "@/types/score";

export interface Reward {
  id: string;
  studentId: string;
  studentName: string;
  amount: number; // LNTC 数量
  reason: string; // 发放原因
  type: "auto" | "manual"; // 自动发放或手动发放
  scoreId?: string; // 关联的成绩ID（如果是自动发放）
  createdAt: number;
  createdBy?: string; // 发放人（手动发放时）
}

interface RewardContextType {
  rewards: Reward[];
  addReward: (reward: Omit<Reward, "id" | "createdAt">) => void;
  getRewardsByStudentId: (studentId: string) => Reward[];
  getRewardsByStudentName: (name: string) => Reward[];
  getTotalRewardsByStudent: (studentId: string) => number;
  calculateRewardByLetterGrade: (letterGrade: LetterGrade) => number; // 根据字母等级计算奖励
}

const RewardContext = createContext<RewardContextType | undefined>(undefined);

export function RewardProvider({ children }: { children: ReactNode }) {
  const [rewards, setRewards] = useState<Reward[]>([]);

  // 从 localStorage 加载奖励数据
  useEffect(() => {
    const savedRewards = localStorage.getItem("scoreChainRewards");
    if (savedRewards) {
      try {
        setRewards(JSON.parse(savedRewards));
      } catch (error) {
        console.error("Failed to load rewards:", error);
        setRewards([]);
      }
    }
  }, []);

  // 保存奖励数据到 localStorage
  useEffect(() => {
    if (rewards.length >= 0) {
      localStorage.setItem("scoreChainRewards", JSON.stringify(rewards));
    }
  }, [rewards]);

  const addReward = (rewardData: Omit<Reward, "id" | "createdAt">) => {
    const newReward: Reward = {
      ...rewardData,
      id: `reward-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
    };
    setRewards((prev) => [...prev, newReward]);
  };

  const getRewardsByStudentId = (studentId: string) => {
    return rewards.filter((reward) => reward.studentId === studentId);
  };

  const getRewardsByStudentName = (name: string) => {
    return rewards.filter((reward) => reward.studentName === name);
  };

  const getTotalRewardsByStudent = (studentId: string) => {
    return rewards
      .filter((reward) => reward.studentId === studentId)
      .reduce((total, reward) => total + reward.amount, 0);
  };

  return (
    <RewardContext.Provider
      value={{
        rewards,
        addReward,
        getRewardsByStudentId,
        getRewardsByStudentName,
        getTotalRewardsByStudent,
        calculateRewardByLetterGrade: (letterGrade: LetterGrade) => calculateRewardByLetterGrade(letterGrade),
      }}
    >
      {children}
    </RewardContext.Provider>
  );
}

export function useReward() {
  const context = useContext(RewardContext);
  if (context === undefined) {
    throw new Error("useReward must be used within a RewardProvider");
  }
  return context;
}


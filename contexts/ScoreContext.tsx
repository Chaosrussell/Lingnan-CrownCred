import { createContext, useContext, ReactNode, useState, useEffect } from "react";

import { LetterGrade } from "@/types/score";

export interface Score {
  id: string;
  name: string; // 用户名
  subject: string; // 课程id
  letterGrade: LetterGrade; // 字母等级（A, A-, B+, B等）
  createdAt: number;
  createdBy?: string; // 录入人
}

interface ScoreContextType {
  scores: Score[];
  addScore: (score: Omit<Score, "id" | "createdAt">) => void;
  addScores: (scores: Omit<Score, "id" | "createdAt">[]) => void;
  updateScore: (id: string, updates: Partial<Score>) => void;
  deleteScore: (id: string) => void;
  getScoresByStudentName: (name: string) => Score[];
  searchScores: (query: string) => Score[]; // 支持姓名或课程搜索
}

const ScoreContext = createContext<ScoreContextType | undefined>(undefined);

export function ScoreProvider({ children }: { children: ReactNode }) {
  const [scores, setScores] = useState<Score[]>([]);

  // 从 localStorage 加载成绩数据
  useEffect(() => {
    const savedScores = localStorage.getItem("scoreChainScores");
    if (savedScores) {
      try {
        setScores(JSON.parse(savedScores));
      } catch (error) {
        console.error("Failed to load scores:", error);
        setScores([]);
      }
    }
  }, []);

  // 保存成绩数据到 localStorage
  useEffect(() => {
    if (scores.length >= 0) {
      localStorage.setItem("scoreChainScores", JSON.stringify(scores));
    }
  }, [scores]);

  const addScore = (scoreData: Omit<Score, "id" | "createdAt">) => {
    const newScore: Score = {
      ...scoreData,
      id: `score-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
    };
    setScores((prev) => [...prev, newScore]);
  };

  const addScores = (scoresData: Omit<Score, "id" | "createdAt">[]) => {
    const newScores: Score[] = scoresData.map((scoreData) => ({
      ...scoreData,
      id: `score-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
    }));
    setScores((prev) => [...prev, ...newScores]);
  };

  const updateScore = (id: string, updates: Partial<Score>) => {
    setScores((prev) =>
      prev.map((score) => (score.id === id ? { ...score, ...updates } : score))
    );
  };

  const deleteScore = (id: string) => {
    setScores((prev) => prev.filter((score) => score.id !== id));
  };

  const getScoresByStudentName = (name: string) => {
    return scores.filter((score) => score.name === name);
  };

  const searchScores = (query: string) => {
    const lowerQuery = query.toLowerCase().trim();
    if (!lowerQuery) return scores;
    
    return scores.filter(
      (score) =>
        score.name.toLowerCase().includes(lowerQuery) ||
        score.subject.toLowerCase().includes(lowerQuery)
    );
  };

  return (
    <ScoreContext.Provider
      value={{
        scores,
        addScore,
        addScores,
        updateScore,
        deleteScore,
        getScoresByStudentName,
        searchScores,
      }}
    >
      {children}
    </ScoreContext.Provider>
  );
}

export function useScore() {
  const context = useContext(ScoreContext);
  if (context === undefined) {
    throw new Error("useScore must be used within a ScoreProvider");
  }
  return context;
}


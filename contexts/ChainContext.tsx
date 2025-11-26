import { createContext, useContext, ReactNode, useState } from "react";

// 1. 定义合约ABI类型（简化版，实际项目需完整ABI）
const scoreManagerAbi = [] as const; // 替换为实际ABI
const rewardDistributorAbi = [] as const; // 替换为实际ABI

// 2. 定义全局状态类型
interface ChainContextType {
  role: string; // 角色：student/admin/third
  setRole: (role: string) => void; // 更新角色的方法
  scoreManager: any; // 成绩管理合约实例（实际项目用类型定义）
  rewardDistributor: any; // 奖励发放合约实例
}

// 3. 创建上下文（初始值为undefined）
const ChainContext = createContext<ChainContextType | undefined>(undefined);

// 4.  Provider组件：提供全局状态
export function ChainProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState("student"); // 默认角色为学生
  
  // 5. 向子组件提供状态
  return (
    <ChainContext.Provider value={{ 
      role, 
      setRole, 
      scoreManager: null,
      rewardDistributor: null,
    }}>
      {children}
    </ChainContext.Provider>
  );
}

// 7. 自定义Hook：简化组件中获取状态的方式
export function useChain() {
  const context = useContext(ChainContext);
  if (context === undefined) {
    // 错误提示：确保组件在Provider内部使用
    throw new Error("useChain must be used within a ChainProvider");
  }
  return context;
}
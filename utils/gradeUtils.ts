// 字母等级类型
export type LetterGrade = "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "C-" | "D" | "F";

// 将分数转换为字母等级
export function scoreToLetterGrade(score: number): LetterGrade {
  if (score >= 90) return "A";
  if (score >= 85) return "A-";
  if (score >= 80) return "B+";
  if (score >= 75) return "B";
  if (score >= 70) return "B-";
  if (score >= 65) return "C+";
  if (score >= 60) return "C";
  if (score >= 55) return "C-";
  if (score >= 50) return "D";
  return "F";
}

// 根据字母等级计算单次代币奖励（用于单个成绩）
export function calculateRewardByLetterGrade(grade: LetterGrade): number {
  switch (grade) {
    case "A":
      return 200; // 一个A获得200代币
    case "A-":
      return 100; // 一个A-获得100代币
    case "B+":
      return 100; // 一个B+获得100代币
    case "B":
      return 80; // 一个B获得80代币
    default:
      return 0; // 其他等级无奖励
  }
}

// 根据累计成绩计算总奖励和NFT资格
export interface CumulativeReward {
  totalTokens: number; // 总代币数
  nft1Eligible: boolean; // 是否有资格获得nft1
  nft2Eligible: boolean; // 是否有资格获得nft2
  nft3Eligible: boolean; // 是否有资格获得nft3
}

export function calculateCumulativeReward(grades: LetterGrade[]): CumulativeReward {
  const aCount = grades.filter((g) => g === "A").length;
  const aMinusCount = grades.filter((g) => g === "A-").length;
  const bPlusCount = grades.filter((g) => g === "B+").length;
  const bCount = grades.filter((g) => g === "B").length;

  // 计算总代币数
  let totalTokens = 0;
  
  // A的奖励：根据累计数量
  if (aCount >= 3) {
    totalTokens += 1000; // 三个A获得1000代币
  } else if (aCount >= 2) {
    totalTokens += 400; // 两个A获得400代币
  } else if (aCount >= 1) {
    totalTokens += 200; // 一个A获得200代币
  }
  
  // A-的奖励：每个100代币
  totalTokens += aMinusCount * 100;
  
  // B+的奖励：每个100代币
  totalTokens += bPlusCount * 100;
  
  // B的奖励：每个80代币
  totalTokens += bCount * 80;

  return {
    totalTokens,
    nft1Eligible: aCount >= 1 || aMinusCount >= 1, // 一个A或一个A-可以获得nft1
    nft2Eligible: aCount >= 2, // 两个A可以获得nft2
    nft3Eligible: aCount >= 3, // 三个A可以获得nft3
  };
}

// NFT铸造资格检查
export interface NFTEligibility {
  nft1: boolean; // 一个A或一个A-可以获得nft1
  nft2: boolean; // 两个A可以获得nft2
  nft3: boolean; // 三个A可以获得nft3
}

// 根据成绩列表判断NFT铸造资格
export function checkNFTEligibility(grades: LetterGrade[]): NFTEligibility {
  const aCount = grades.filter((g) => g === "A").length;
  const aMinusCount = grades.filter((g) => g === "A-").length;

  return {
    nft1: aCount >= 1 || aMinusCount >= 1, // 一个A或一个A-可以获得nft1
    nft2: aCount >= 2, // 两个A可以获得nft2
    nft3: aCount >= 3, // 三个A可以获得nft3
  };
}


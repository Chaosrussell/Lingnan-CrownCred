// Next.js API route: 接收钱包地址
import type { NextApiRequest, NextApiResponse } from "next";

interface WalletAddressRequest {
  address: string;
  timestamp: string;
}

interface WalletAddressResponse {
  success: boolean;
  message?: string;
  address?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<WalletAddressResponse>
) {
  // 只允许 POST 请求
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "方法不允许，请使用 POST 请求",
    });
  }

  try {
    const { address, timestamp } = req.body as WalletAddressRequest;

    // 验证地址格式
    if (!address || typeof address !== "string") {
      return res.status(400).json({
        success: false,
        message: "钱包地址不能为空",
      });
    }

    // 验证以太坊地址格式（简单验证）
    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      return res.status(400).json({
        success: false,
        message: "无效的钱包地址格式",
      });
    }

    // 这里可以添加你的业务逻辑，比如：
    // 1. 将地址保存到数据库
    // 2. 验证地址是否在授权列表中
    // 3. 记录用户连接钱包的时间
    // 4. 调用智能合约进行代币分发等

    console.log("收到钱包地址:", address);
    console.log("时间戳:", timestamp);

    // 示例：这里可以调用后端服务或数据库操作
    // await saveWalletAddressToDatabase(address, timestamp);
    // await distributeTokensToAddress(address);

    // 返回成功响应
    return res.status(200).json({
      success: true,
      message: "钱包地址已接收",
      address: address,
    });
  } catch (error) {
    console.error("处理钱包地址时出错:", error);
    return res.status(500).json({
      success: false,
      message: "服务器内部错误",
    });
  }
}


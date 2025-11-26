import type { NextApiRequest, NextApiResponse } from "next";
import * as fs from "fs";
import * as path from "path";

interface Student {
  username: string;
  password: string;
  wallet_address?: string;
}

interface RequestBody {
  username: string;
  wallet_address: string;
}

interface ResponseData {
  success: boolean;
  message: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    const { username, wallet_address } = req.body as RequestBody;

    if (!username || !wallet_address) {
      return res.status(400).json({ success: false, message: "Username and wallet address are required" });
    }

    // Get the path to the public/data directory
    const filePath = path.join(process.cwd(), "public", "data", "students.json");

    // Read current data
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(fileContent);

    if (!data.students || !Array.isArray(data.students)) {
      return res.status(500).json({ success: false, message: "Invalid data format" });
    }

    // Find the student and update wallet address
    const studentIndex = data.students.findIndex((s: Student) => s.username === username);
    
    if (studentIndex === -1) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // Only update if wallet_address is empty (first time binding)
    if (data.students[studentIndex].wallet_address && data.students[studentIndex].wallet_address !== "") {
      return res.status(400).json({ 
        success: false, 
        message: "Wallet address already bound. Cannot change wallet address." 
      });
    }

    // Check if wallet address is already used by another student
    const walletAddressLower = wallet_address.toLowerCase();
    const existingStudent = data.students.find(
      (s: Student, index: number) => 
        index !== studentIndex && 
        s.wallet_address && 
        s.wallet_address.toLowerCase() === walletAddressLower
    );

    if (existingStudent) {
      return res.status(400).json({ 
        success: false, 
        message: `Wallet address is already bound to student: ${existingStudent.username}. Each wallet address can only be bound to one student.` 
      });
    }

    // Update wallet address
    data.students[studentIndex].wallet_address = wallet_address;

    // Write the file
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    return res.status(200).json({ 
      success: true, 
      message: "Wallet address updated successfully" 
    });
  } catch (error) {
    console.error("Error updating wallet address:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}


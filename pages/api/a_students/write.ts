import type { NextApiRequest, NextApiResponse } from "next";
import * as fs from "fs";
import * as path from "path";

interface AStudentRecord {
  username: string;
  CourseId: string;
}

interface RequestBody {
  a_students: AStudentRecord[];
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
    const { a_students } = req.body as RequestBody;

    if (!a_students || !Array.isArray(a_students)) {
      return res.status(400).json({ success: false, message: "Invalid request body" });
    }

    // Get the path to the public/data directory
    const filePath = path.join(process.cwd(), "public", "data", "a_students.json");

    // Write the file
    const data = { a_students };
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    return res.status(200).json({ success: true, message: "File written successfully" });
  } catch (error) {
    console.error("Error writing file:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

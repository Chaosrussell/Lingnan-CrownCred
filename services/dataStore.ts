// Data Store Service
// Manages data initialization from JSON files and localStorage operations

export interface Student {
  username: string;
  password: string;
  wallet_address?: string;
}

export interface Admin {
  username: string;
  password: string;
}

export interface Course {
  courseId: string;
  courseName: string;
}

export interface AStudentRecord {
  username: string;
  CourseId: string;
}

interface DataStore {
  students: Student[];
  admins: Admin[];
  courses: Course[];
  a_students: AStudentRecord[];
}

const STORAGE_KEYS = {
  STUDENTS: "scoreChain_students",
  ADMINS: "scoreChain_admins",
  COURSES: "scoreChain_courses",
  A_STUDENTS: "scoreChain_a_students",
  INITIALIZED: "scoreChain_initialized",
};

/**
 * Bootstrap data: Load JSON files into localStorage
 * Idempotent - only loads if not already initialized
 */
export async function bootstrapData(): Promise<void> {
  // Skip if already initialized
  if (typeof window !== "undefined" && localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
    return;
  }

  try {
    // Load all JSON files in parallel
    const [studentsData, adminsData, coursesData, aStudentsData] = await Promise.all([
      fetch("/data/students.json").then((res) => res.json()),
      fetch("/data/admins.json").then((res) => res.json()),
      fetch("/data/courses.json").then((res) => res.json()),
      fetch("/data/a_students.json").then((res) => res.json()),
    ]);

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(studentsData.students));
      localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(adminsData.admins));
      localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(coursesData.courses));
      localStorage.setItem(STORAGE_KEYS.A_STUDENTS, JSON.stringify(aStudentsData.a_students));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, "true");
    }
  } catch (error) {
    console.error("Failed to bootstrap data:", error);
  }
}

/**
 * Get all students from localStorage
 */
export function getStudents(): Student[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
  return data ? JSON.parse(data) : [];
}

/**
 * Get all admins from localStorage
 */
export function getAdmins(): Admin[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEYS.ADMINS);
  return data ? JSON.parse(data) : [];
}

/**
 * 实时从 JSON 文件获取学生账户信息
 * 用于登录时实时验证，不依赖 localStorage 缓存
 */
export async function fetchStudentsFromFile(): Promise<Student[]> {
  try {
    const response = await fetch("/data/students.json");
    if (!response.ok) {
      console.error("Failed to fetch students.json");
      return [];
    }
    const data = await response.json();
    return data.students || [];
  } catch (error) {
    console.error("Error fetching students from file:", error);
    return [];
  }
}

/**
 * 实时从 JSON 文件获取管理员账户信息
 * 用于登录时实时验证，不依赖 localStorage 缓存
 */
export async function fetchAdminsFromFile(): Promise<Admin[]> {
  try {
    const response = await fetch("/data/admins.json");
    if (!response.ok) {
      console.error("Failed to fetch admins.json");
      return [];
    }
    const data = await response.json();
    return data.admins || [];
  } catch (error) {
    console.error("Error fetching admins from file:", error);
    return [];
  }
}

/**
 * 实时从 JSON 文件获取课程信息
 * 用于实时获取课程名称，不依赖 localStorage 缓存
 */
export async function fetchCoursesFromFile(): Promise<Course[]> {
  try {
    const response = await fetch("/data/courses.json");
    if (!response.ok) {
      console.error("Failed to fetch courses.json");
      return [];
    }
    const data = await response.json();
    return data.courses || [];
  } catch (error) {
    console.error("Error fetching courses from file:", error);
    return [];
  }
}

/**
 * 实时从 JSON 文件获取A成绩记录
 * 用于实时获取学生A成绩，不依赖 localStorage 缓存
 */
export async function fetchAStudentsFromFile(): Promise<AStudentRecord[]> {
  try {
    const response = await fetch("/data/a_students.json");
    if (!response.ok) {
      console.error("Failed to fetch a_students.json");
      return [];
    }
    const data = await response.json();
    return data.a_students || [];
  } catch (error) {
    console.error("Error fetching a_students from file:", error);
    return [];
  }
}

/**
 * 实时从 JSON 文件获取学生的A课程名称列表
 * 用于个人中心实时展示，不依赖 localStorage 缓存
 */
export async function fetchStudentACourseNamesFromFile(username: string): Promise<string[]> {
  try {
    // 并行获取 a_students 和 courses 数据
    const [aStudents, courses] = await Promise.all([
      fetchAStudentsFromFile(),
      fetchCoursesFromFile(),
    ]);

    // 过滤出该学生的A成绩记录
    const studentRecords = aStudents.filter((r) => r.username === username);

    // 将 CourseId 转换为课程名称
    const courseNames = studentRecords
      .map((r) => {
        const course = courses.find((c) => c.courseId === r.CourseId);
        return course ? course.courseName : null;
      })
      .filter((name): name is string => name !== null);

    // 去重并返回
    return Array.from(new Set(courseNames));
  } catch (error) {
    console.error("Error fetching student A course names from file:", error);
    return [];
  }
}

/**
 * Get all courses from localStorage
 */
export function getCourses(): Course[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEYS.COURSES);
  return data ? JSON.parse(data) : [];
}

/**
 * Get all A student records from localStorage
 */
export function getAStudents(): AStudentRecord[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEYS.A_STUDENTS);
  return data ? JSON.parse(data) : [];
}

/**
 * Validate if a username exists in students
 */
export function validateUsername(username: string): boolean {
  const students = getStudents();
  return students.some((s) => s.username === username);
}

/**
 * Validate if a username exists in students (from file)
 */
export async function validateUsernameFromFile(username: string): Promise<boolean> {
  const students = await fetchStudentsFromFile();
  return students.some((s) => s.username === username);
}

/**
 * Validate if a courseId exists in courses
 */
export function validateCourseId(courseId: string): boolean {
  const courses = getCourses();
  return courses.some((c) => c.courseId === courseId);
}

/**
 * Validate if a courseId exists in courses (from file)
 */
export async function validateCourseIdFromFile(courseId: string): Promise<boolean> {
  const courses = await fetchCoursesFromFile();
  return courses.some((c) => c.courseId === courseId);
}

/**
 * Get course name by courseId
 */
export function getCourseName(courseId: string): string | null {
  const courses = getCourses();
  const course = courses.find((c) => c.courseId === courseId);
  return course ? course.courseName : null;
}

/**
 * Check if a record already exists
 */
export function recordExists(username: string, courseId: string): boolean {
  const aStudents = getAStudents();
  return aStudents.some((r) => r.username === username && r.CourseId === courseId);
}

/**
 * Check if a record already exists (from file)
 */
export async function recordExistsFromFile(username: string, courseId: string): Promise<boolean> {
  const aStudents = await fetchAStudentsFromFile();
  return aStudents.some((r) => r.username === username && r.CourseId === courseId);
}

/**
 * Add an A grade record
 * Returns success status and error message if failed
 * Uses file-based validation to ensure data accuracy
 */
export async function addAGradeRecord(
  username: string,
  courseId: string
): Promise<{ success: boolean; message: string }> {
  try {
    // Validate username from file (real-time)
    const isValidUsername = await validateUsernameFromFile(username);
    if (!isValidUsername) {
      return { success: false, message: "Invalid student username" };
    }

    // Validate courseId from file (real-time)
    const isValidCourseId = await validateCourseIdFromFile(courseId);
    if (!isValidCourseId) {
      return { success: false, message: "Invalid course ID" };
    }

    // Check for duplicate from file (real-time)
    const exists = await recordExistsFromFile(username, courseId);
    if (exists) {
      return { success: false, message: "This A grade record already exists" };
    }

    // Get current records from localStorage or file
    const aStudents = getAStudents();
    aStudents.push({ username, CourseId: courseId });

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.A_STUDENTS, JSON.stringify(aStudents));
    }

    // Dispatch custom event for real-time updates
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("aStudentsUpdated"));
    }

    return { success: true, message: "A grade record added successfully" };
  } catch (error) {
    console.error("Error adding A grade record:", error);
    return { success: false, message: "Failed to add record" };
  }
}

/**
 * Get all A courses for a student
 */
export function getStudentACourseNames(username: string): string[] {
  const aStudents = getAStudents();
  const studentRecords = aStudents.filter((r) => r.username === username);

  const courseNames = studentRecords
    .map((r) => getCourseName(r.CourseId))
    .filter((name): name is string => name !== null);

  // Remove duplicates
  return Array.from(new Set(courseNames));
}

/**
 * Add multiple A grade records (for batch import)
 * Uses file-based validation to ensure data accuracy
 */
export async function addMultipleAGradeRecords(
  records: AStudentRecord[]
): Promise<{ success: boolean; message: string; successful: number; failed: number }> {
  const errors: string[] = [];
  let successful = 0;
  let failed = 0;

  // Fetch data from files for validation
  const [students, courses, aStudents] = await Promise.all([
    fetchStudentsFromFile(),
    fetchCoursesFromFile(),
    fetchAStudentsFromFile(),
  ]);

  const newRecords: AStudentRecord[] = [];

  for (const record of records) {
    // Validate username from file
    const isValidUsername = students.some((s) => s.username === record.username);
    if (!isValidUsername) {
      errors.push(`Invalid username: ${record.username}`);
      failed++;
      continue;
    }

    // Validate courseId from file
    const isValidCourseId = courses.some((c) => c.courseId === record.CourseId);
    if (!isValidCourseId) {
      errors.push(`Invalid course ID: ${record.CourseId}`);
      failed++;
      continue;
    }

    // Check for duplicate from file
    const exists = aStudents.some((r) => r.username === record.username && r.CourseId === record.CourseId);
    if (exists) {
      errors.push(`Duplicate record: ${record.username} - ${record.CourseId}`);
      failed++;
      continue;
    }

    // Check for duplicate in current batch
    const duplicateInBatch = newRecords.some((r) => r.username === record.username && r.CourseId === record.CourseId);
    if (duplicateInBatch) {
      errors.push(`Duplicate record in batch: ${record.username} - ${record.CourseId}`);
      failed++;
      continue;
    }

    newRecords.push(record);
    successful++;
  }

  // Save all records to localStorage
  if (successful > 0) {
    try {
      // Get current records from localStorage and merge with new ones
      const currentAStudents = getAStudents();
      const updatedAStudents = [...currentAStudents, ...newRecords];

      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.A_STUDENTS, JSON.stringify(updatedAStudents));
        window.dispatchEvent(new Event("aStudentsUpdated"));
      }
    } catch (error) {
      console.error("Error saving records:", error);
      return {
        success: false,
        message: "Failed to save records",
        successful: 0,
        failed: records.length,
      };
    }
  }

  return {
    success: failed === 0,
    message:
      failed === 0
        ? `All ${successful} records imported successfully`
        : `${successful} records imported, ${failed} failed`,
    successful,
    failed,
  };
}

/**
 * Write A students data to file via API
 */
export async function writeAStudentsToFile(): Promise<{ success: boolean; message: string }> {
  try {
    const aStudents = getAStudents();
    const response = await fetch("/api/a_students/write", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ a_students: aStudents }),
    });

    if (!response.ok) {
      return { success: false, message: "Failed to write to file" };
    }

    return { success: true, message: "Data written to file successfully" };
  } catch (error) {
    console.error("Error writing to file:", error);
    return { success: false, message: "Error writing to file" };
  }
}

/**
 * Verify if username and wallet address match
 * 
 * Rules:
 * 1. If wallet_address is empty, operation is not allowed
 * 2. If wallet_address is not empty and doesn't match the connected wallet, operation is not allowed
 * 3. Only if wallet_address matches the connected wallet, operation is allowed
 */
export async function verifyWalletAddress(username: string, walletAddress: string): Promise<{ success: boolean; message: string }> {
  try {
    const students = await fetchStudentsFromFile();
    const student = students.find((s) => s.username === username);
    
    if (!student) {
      return { success: false, message: "Student not found" };
    }

    const studentWalletAddress = student.wallet_address || "";
    const isWalletEmpty = studentWalletAddress === "";

    // Rule 1: If wallet_address is empty, operation is not allowed
    if (isWalletEmpty) {
      return { 
        success: false, 
        message: "Wallet address is not bound. Please contact administrator to bind your wallet address first." 
      };
    }

    // Rule 2: If wallet_address is not empty and doesn't match, operation is not allowed
    if (studentWalletAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return { 
        success: false, 
        message: `Wallet address mismatch. This account is bound to: ${studentWalletAddress}. Please connect the correct wallet address.` 
      };
    }

    // Rule 3: Wallet address matches, operation is allowed
    return { success: true, message: "Wallet address verified" };
  } catch (error) {
    console.error("Error verifying wallet address:", error);
    return { success: false, message: "Failed to verify wallet address" };
  }
}

/**
 * Check if wallet address is already used by another student
 */
export async function isWalletAddressDuplicate(walletAddress: string): Promise<{ isDuplicate: boolean; boundTo?: string }> {
  try {
    const students = await fetchStudentsFromFile();
    const existingStudent = students.find(
      (s) => s.wallet_address && s.wallet_address.toLowerCase() === walletAddress.toLowerCase()
    );

    if (existingStudent) {
      return { isDuplicate: true, boundTo: existingStudent.username };
    }

    return { isDuplicate: false };
  } catch (error) {
    console.error("Error checking wallet address:", error);
    return { isDuplicate: false }; // 出错时返回false，允许继续尝试
  }
}

/**
 * Update wallet address for a student (first time binding only)
 */
export async function updateWalletAddress(username: string, walletAddress: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch("/api/students/update-wallet", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, wallet_address: walletAddress }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, message: errorData.message || "Failed to update wallet address" };
    }

    const data = await response.json();
    return { success: data.success, message: data.message };
  } catch (error) {
    console.error("Error updating wallet address:", error);
    return { success: false, message: "Error updating wallet address" };
  }
}

/**
 * Reset data to initial state (for testing)
 */
export function resetData(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEYS.STUDENTS);
    localStorage.removeItem(STORAGE_KEYS.ADMINS);
    localStorage.removeItem(STORAGE_KEYS.COURSES);
    localStorage.removeItem(STORAGE_KEYS.A_STUDENTS);
    localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
  }
}

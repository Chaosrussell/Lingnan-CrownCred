import { createContext, useContext, ReactNode, useState, useEffect } from "react";
import { useDisconnect } from "wagmi";
import { bootstrapData, fetchStudentsFromFile, fetchAdminsFromFile } from "../services/dataStore";

export type UserRole = "admin" | "student" | "third" | null;

interface AuthContextType {
  isAuthenticated: boolean;
  userRole: UserRole;
  username: string | null;
  login: (username: string, password: string, role: UserRole) => Promise<boolean>;
  logout: (showModal?: boolean) => void;
  setUserRole: (role: UserRole) => void;
  isLoading: boolean;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  pendingRole: UserRole | null;
  setPendingRole: (role: UserRole | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);
  const { disconnect } = useDisconnect();

  // Initialize data and restore login state
  useEffect(() => {
    const initializeAuth = async () => {
      // Bootstrap data from JSON files
      await bootstrapData();

      // Restore login state from localStorage
      const savedAuth = localStorage.getItem("scoreChainAuth");
      if (savedAuth) {
        try {
          const { username: savedUsername, role: savedRole } = JSON.parse(savedAuth);
          setIsAuthenticated(true);
          setUsername(savedUsername);
          setUserRole(savedRole);
          setShowLoginModal(false);
        } catch (error) {
          console.error("Failed to parse saved auth:", error);
          localStorage.removeItem("scoreChainAuth");
          setShowLoginModal(true);
        }
      } else {
        setShowLoginModal(true);
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (username: string, password: string, role: UserRole): Promise<boolean> => {
    setIsLoading(true);

    // Ensure data is initialized (for other features)
    await bootstrapData();

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    try {
      let user: { username: string; password: string } | undefined;

      // 实时从 JSON 文件获取账户信息进行验证
      if (role === "admin") {
        const admins = await fetchAdminsFromFile();
        user = admins.find((a) => a.username === username && a.password === password);
      } else if (role === "student") {
        const students = await fetchStudentsFromFile();
        user = students.find((s) => s.username === username && s.password === password);
      }

      if (user) {
        setIsAuthenticated(true);
        setUsername(user.username);
        setUserRole(role);
        setShowLoginModal(false);
        setPendingRole(null);

        // Save to localStorage
        localStorage.setItem(
          "scoreChainAuth",
          JSON.stringify({ username: user.username, role })
        );

        setIsLoading(false);
        return true;
      } else {
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error("Login error:", error);
      setIsLoading(false);
      return false;
    }
  };

  const logout = (showModal = true) => {
    setIsAuthenticated(false);
    setUsername(null);
    setUserRole(null);
    localStorage.removeItem("scoreChainAuth");
    // 退出登录时断开钱包连接
    disconnect();
    if (showModal) {
      setShowLoginModal(true);
    }
  };

  const handleSetUserRole = (role: UserRole) => {
    setUserRole(role);
    if (isAuthenticated && username) {
      localStorage.setItem(
        "scoreChainAuth",
        JSON.stringify({ username, role })
      );
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        userRole,
        username,
        login,
        logout,
        setUserRole: handleSetUserRole,
        isLoading,
        showLoginModal,
        setShowLoginModal,
        pendingRole,
        setPendingRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}


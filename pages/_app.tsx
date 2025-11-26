import {
  ChakraProvider,
  createSystem,
  defaultConfig,
  defineConfig,
  defineTokens,
} from "@chakra-ui/react";
import type { AppProps } from "next/app";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiConfig, createConfig, http } from "wagmi";
import { sepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";
import { ChainProvider } from "../contexts/ChainContext";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { ShopProvider } from "../contexts/ShopContext";
import { ScoreProvider } from "../contexts/ScoreContext";
import { RewardProvider } from "../contexts/RewardContext";
import { I18nProvider, useI18n } from "../contexts/I18nContext";
import { LoginModal } from "../components/LoginModal";
import { bootstrapData } from "../services/dataStore";
import { useState, useEffect } from "react";

const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors: [
    injected(),
  ],
  transports: {
    [sepolia.id]: http(),
  },
});

const queryClient = new QueryClient();

const customTheme = defineConfig({
  theme: {
    tokens: defineTokens({
      colors: {
        primary: { value: "#1E40AF" },
        secondary: { value: "#D97706" },
        neutral: { value: "#F3F4F6" },
      },
      fonts: {
        body: { value: "Inter, sans-serif" },
      },
    }),
  },
});

const theme = createSystem(defaultConfig, customTheme);

function AppContent({ Component, pageProps }: AppProps) {
  const { isAuthenticated, isLoading, login, showLoginModal, setShowLoginModal, pendingRole, setPendingRole } = useAuth();
  const { t } = useI18n();
  const [loginError, setLoginError] = useState<string | undefined>();

  const handleLogin = async (username: string, password: string, role: "admin" | "student" | "third") => {
    setLoginError(undefined);
    const success = await login(username, password, role);
    if (success) {
      setShowLoginModal(false);
      setLoginError(undefined);
      setPendingRole(null);
    } else {
      setLoginError(t("login.error"));
    }
  };

  return (
    <>
      <Component {...pageProps} />
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => {
          // 不允许关闭，必须登录
        }}
        onLogin={handleLogin}
        isLoading={isLoading}
        error={loginError}
        defaultRole={pendingRole || "student"}
      />
    </>
  );
}

function MyApp({ Component, pageProps }: AppProps) {
  const [dataReady, setDataReady] = useState(false);

  useEffect(() => {
    bootstrapData().then(() => setDataReady(true));
  }, []);

  if (!dataReady) {
    return null; // Or a loading spinner
  }

  return (
    <ChakraProvider value={theme}>
      <WagmiConfig config={wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <I18nProvider>
            <AuthProvider>
              <ShopProvider>
                <ScoreProvider>
                  <RewardProvider>
                    <ChainProvider>
                      <AppContent Component={Component} {...pageProps} />
                    </ChainProvider>
                  </RewardProvider>
                </ScoreProvider>
              </ShopProvider>
            </AuthProvider>
          </I18nProvider>
        </QueryClientProvider>
      </WagmiConfig>
    </ChakraProvider>
  );
}

export default MyApp;
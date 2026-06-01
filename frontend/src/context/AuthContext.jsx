import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getAuthToken, setAuthToken } from "@/services/api";
import { getCurrentUser } from "@/modules/auth/services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getAuthToken());
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(() => Boolean(getAuthToken()));

  const isAuthenticated = Boolean(token);

  const login = useCallback((accessToken, userData = null) => {
    setAuthToken(accessToken);
    setToken(accessToken);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = getAuthToken();

      if (!storedToken) {
        setIsInitializing(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setToken(storedToken);
        setUser(currentUser);
      } catch {
        logout();
      } finally {
        setIsInitializing(false);
      }
    };

    restoreSession();
  }, [logout]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated,
      isInitializing,
      login,
      logout,
      setUser,
    }),
    [token, user, isAuthenticated, isInitializing, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

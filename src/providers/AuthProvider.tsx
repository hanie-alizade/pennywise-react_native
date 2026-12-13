import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactElement, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi, configureAuth } from "@/api";
import { useMe } from "@/apiHooks";
import { queryKeys } from "@/constants";
import { isNetworkError } from "@/helpers";
import { tokenStorage } from "@/storage";
import type { Credentials, Me, User, Workspace } from "@/types";

export type AuthStatus = "loading" | "signedIn" | "signedOut";

export interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  workspace: Workspace | null;
  signIn: (credentials: Credentials) => Promise<void>;
  signUp: (credentials: Credentials) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): ReactElement {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>("loading");
  const accessTokenRef = useRef<string | null>(null);

  const { data: me } = useMe({ enabled: status === "signedIn" });

  const clearLocalSession = async (): Promise<void> => {
    accessTokenRef.current = null;
    await tokenStorage.clearRefreshToken();
    queryClient.clear();
    setStatus("signedOut");
  };

  useEffect(() => {
    configureAuth({
      getAccessToken: () => accessTokenRef.current,
      refresh: async () => {
        const storedRefreshToken = await tokenStorage.getRefreshToken();
        if (!storedRefreshToken) {
          return null;
        }

        try {
          const tokens = await authApi.refresh(storedRefreshToken);
          await tokenStorage.setRefreshToken(tokens.refreshToken);
          accessTokenRef.current = tokens.accessToken;
          return tokens.accessToken;
        } catch {
          return null;
        }
      },
      onSignedOut: async () => {
        await clearLocalSession();
      },
    });
    // queryClient is stable for the lifetime of Providers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient]);

  useEffect(() => {
    let isCancelled = false;

    async function bootstrapSession(): Promise<void> {
      const storedRefreshToken = await tokenStorage.getRefreshToken();
      if (!storedRefreshToken) {
        if (!isCancelled) {
          accessTokenRef.current = null;
          setStatus("signedOut");
        }
        return;
      }

      try {
        const tokens = await authApi.refresh(storedRefreshToken);
        await tokenStorage.setRefreshToken(tokens.refreshToken);
        accessTokenRef.current = tokens.accessToken;

        await queryClient.fetchQuery<Me>({
          queryKey: queryKeys.auth.me(),
          queryFn: () => authApi.getMe(),
        });

        if (!isCancelled) {
          setStatus("signedIn");
        }
      } catch (error: unknown) {
        if (isCancelled) {
          return;
        }

        accessTokenRef.current = null;

        // Preserve stored refresh token on transient network outage at startup
        // so the user is not forced to re-enter credentials once connectivity returns.
        if (!isNetworkError(error)) {
          await tokenStorage.clearRefreshToken();
          queryClient.clear();
        }

        setStatus("signedOut");
      }
    }

    void bootstrapSession();

    return () => {
      isCancelled = true;
    };
  }, [queryClient]);

  const signIn = async (credentials: Credentials): Promise<void> => {
    const auth = await authApi.login(credentials);
    await tokenStorage.setRefreshToken(auth.refreshToken);
    accessTokenRef.current = auth.accessToken;

    await queryClient.fetchQuery<Me>({
      queryKey: queryKeys.auth.me(),
      queryFn: () => authApi.getMe(),
    });

    setStatus("signedIn");
  };

  const signUp = async (credentials: Credentials): Promise<void> => {
    const auth = await authApi.register(credentials);
    await tokenStorage.setRefreshToken(auth.refreshToken);
    accessTokenRef.current = auth.accessToken;

    await queryClient.fetchQuery<Me>({
      queryKey: queryKeys.auth.me(),
      queryFn: () => authApi.getMe(),
    });

    setStatus("signedIn");
  };

  const signOut = async (): Promise<void> => {
    const storedRefreshToken = await tokenStorage.getRefreshToken();
    if (storedRefreshToken) {
      try {
        await authApi.logout(storedRefreshToken);
      } catch {
        // Logout API call is best effort; local session must always be cleared
      }
    }

    await clearLocalSession();
  };

  const value: AuthContextValue = {
    status,
    user: me?.user ?? null,
    workspace: me?.workspace ?? null,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

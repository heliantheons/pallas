/**
 * Iris Auth Provider
 *
 * 仅在用户中心（/u）及 OAuth 回调（/auth/callback）路由边界内启用。
 * 通过 aegis-ts 的 WebAuth 实例管理 OAuth2 Bearer Token 认证。
 */

import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { WebAuth } from '@heliantheons/aegis-ts';
import {
  getAegisEndpoint,
  getCallbackUri,
  IRIS_AUTH_CONFIG,
} from '@/config/env';

interface AuthContextValue {
  /** aegis-ts WebAuth 实例 */
  auth: WebAuth;
  /** 是否已完成初始化检查 */
  ready: boolean;
  /** 是否已认证 */
  authenticated: boolean;
  /** 触发登录跳转 */
  login: () => Promise<void>;
  /** 登出 */
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** 创建单例 WebAuth 实例 */
let webAuthInstance: WebAuth | null = null;

export function getWebAuth(): WebAuth {
  if (!webAuthInstance) {
    webAuthInstance = new WebAuth({
      endpoint: getAegisEndpoint(),
      clientId: IRIS_AUTH_CONFIG.clientId,
      redirectUri: getCallbackUri(),
    });
  }
  return webAuthInstance;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [auth] = useState(() => getWebAuth());
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = await auth.isAuthenticated();
      setAuthenticated(isAuth);
      setReady(true);
    };
    checkAuth();
  }, [auth]);

  const login = async () => {
    await auth.authorize({
      audience: IRIS_AUTH_CONFIG.audience,
      scopes: [...IRIS_AUTH_CONFIG.defaultScopes],
    });
  };

  const logout = async () => {
    await auth.logout({ returnTo: getAegisEndpoint() });
    setAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        auth,
        ready,
        authenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** 获取 Auth 上下文（仅在 IrisAuthBoundary 内可用） */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

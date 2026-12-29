import axios, { AxiosError } from 'axios';
import type {
  ConnectionsMap,
  LoginRequest,
  LoginResponse,
  RedirectAction,
  CreateChallengeRequest,
  CreateChallengeResponse,
  VerifyChallengeRequest,
  VerifyChallengeResponse,
  IDPInitiateRequest,
  IDPInitiateResponse,
  AuthError,
  AuthContext,
  IdentifyResponse,
  ConfirmIdentifyRequest,
  BeginPasswordResetRequest,
  BeginPasswordResetResponse,
  FinishPasswordResetRequest,
} from '@/types';
import {
  startPasswordRegistration,
  finishPasswordRegistration,
} from '@/utils/opaque';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  withCredentials: true, // 携带 auth-session Cookie
  validateStatus: (status) => (status >= 200 && status < 300) || status === 300,
});

/**
 * 解析 300 响应的 Location header 为 RedirectAction
 */
function parseRedirectAction(location: string): RedirectAction {
  const url = new URL(location, window.location.origin);
  const params = Object.fromEntries(url.searchParams);
  const actions = (params.actions || '').split(',').filter(Boolean);
  const { actions: _, ...rest } = params;
  return {
    location,
    actions,
    params: rest,
  };
}

// 响应拦截器：300 解析为 RedirectAction，4xx/5xx 转为 AuthError
api.interceptors.response.use(
  (response) => {
    if (response.status === 300) {
      const location = response.headers['location'];
      if (!location) {
        return Promise.reject({ status: 0 } satisfies AuthError);
      }
      response.data = parseRedirectAction(location);
    }
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;
    const authError: AuthError = {
      status,
      data:
        typeof data === 'object' && data !== null
          ? (data as Record<string, unknown>)
          : undefined,
    };
    return Promise.reject(authError);
  }
);

/**
 * 获取当前流程的认证上下文信息
 */
export const getAuthContext = async (): Promise<AuthContext> => {
  const response = await api.get<AuthContext>('/context');
  return response.data;
};

/**
 * 获取可用的 Connections Map
 * 返回按关系角色分类的 connections：idp、required、delegated
 */
export const getConnections = async (): Promise<ConnectionsMap> => {
  const response = await api.get<ConnectionsMap>('/connections');
  return response.data;
};

/**
 * 发起登录
 * 300 → RedirectAction（前端需要执行 action 或跳转）
 * 200 → LoginResponse（辅助验证完成等）
 * 4xx → 抛出 AuthError
 */
export const login = async (
  data: LoginRequest
): Promise<LoginResponse | RedirectAction> => {
  const response = await api.post<LoginResponse | RedirectAction>(
    '/login',
    data
  );
  return response.data;
};

/** 类型守卫：判断响应是否为 RedirectAction */
export function isRedirectAction(data: unknown): data is RedirectAction {
  return (
    typeof data === 'object' &&
    data !== null &&
    'actions' in data &&
    'location' in data &&
    Array.isArray((data as RedirectAction).actions)
  );
}

/**
 * 发起 Challenge（三层模型：type / channel_type / channel）
 * 已登录态发起 totp / webauthn 验证时通过 accessToken 传递 Bearer 令牌，无需传 channel。
 */
export const initiateChallenge = async (
  data: CreateChallengeRequest,
  accessToken?: string
): Promise<CreateChallengeResponse> => {
  const response = await api.post<CreateChallengeResponse>(
    '/challenge',
    data,
    accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : undefined
  );
  return response.data;
};

/**
 * 继续 Challenge（提交验证）
 * @param challengeId Challenge ID（路径参数）
 * @param data 验证数据（{ type, proof }）— type 必填：前置条件时为 connection 名（如 "captcha"），主验证时为 channel_type 名（如 "email-code"）
 */
export const continueChallenge = async (
  challengeId: string,
  data: VerifyChallengeRequest
): Promise<VerifyChallengeResponse> => {
  const response = await api.post<VerifyChallengeResponse>(
    `/challenge/${encodeURIComponent(challengeId)}`,
    data
  );
  return response.data;
};

/**
 * 发起 IDP 认证入口（Passkey ceremony / OAuth redirect / 小程序动作等）
 */
export const initiateIDP = async (
  data: IDPInitiateRequest
): Promise<IDPInitiateResponse | RedirectAction> => {
  const response = await api.post<IDPInitiateResponse | RedirectAction>(
    '/idps',
    data
  );
  return response.data;
};

/**
 * OPAQUE 设置/重置密码第一步（POST /api/password）
 * 凭证通过 X-Challenge-Token 请求头传递；已登录态附带 Authorization: Bearer 校验主体归属。
 */
export const beginPasswordReset = async (
  challengeToken: string,
  data: BeginPasswordResetRequest,
  bearerToken?: string
): Promise<BeginPasswordResetResponse> => {
  const headers: Record<string, string> = {
    'X-Challenge-Token': challengeToken,
  };
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }
  const response = await api.post<BeginPasswordResetResponse>(
    '/password',
    data,
    { headers }
  );
  return response.data;
};

/**
 * OPAQUE 设置/重置密码第二步（POST /api/password/:uid）
 */
export const finishPasswordReset = async (
  uid: string,
  data: FinishPasswordResetRequest
): Promise<void> => {
  await api.post(`/password/${encodeURIComponent(uid)}`, data);
};

/**
 * 执行完整的两步 OPAQUE 无明文密码设置/重置（明文密码永不离开浏览器）
 */
export const setPasswordWithOPAQUE = async (
  challengeToken: string,
  newPassword: string,
  bearerToken?: string
): Promise<void> => {
  const { clientRegistrationState, registrationRequest } =
    await startPasswordRegistration(newPassword);
  const { uid, registration_response } = await beginPasswordReset(
    challengeToken,
    { registration_request: registrationRequest },
    bearerToken
  );
  const { registrationRecord } = await finishPasswordRegistration({
    password: newPassword,
    registrationResponse: registration_response,
    clientRegistrationState,
  });
  await finishPasswordReset(uid, {
    registration_record: registrationRecord,
  });
};

// ==================== 账户关联（Account Linking）API ====================

/**
 * 获取识别到的已有用户信息
 * 仅在 flow 存在已识别用户时返回数据（HasIdentifiedUser: User != nil && State == Initialized）
 */
export const getIdentifyContext = async (): Promise<IdentifyResponse> => {
  const response = await api.get<IdentifyResponse>('/binding');
  return response.data;
};

/**
 * 确认或取消账户关联
 * confirm=true：将新 IDP 身份关联到已有用户，完成登录
 * confirm=false：取消关联，回到登录页
 */
export const confirmIdentify = async (
  data: ConfirmIdentifyRequest
): Promise<RedirectAction> => {
  const response = await api.post<RedirectAction>('/binding', data);
  return response.data;
};

export default api;

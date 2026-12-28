/**
 * Iris API 服务层
 *
 * 用户中心（/u）下使用 aegis-ts 的 Bearer Token 调用后端 /api/* 接口。
 * 网关将同源 /api/* 原样转发给 Aegis。
 */

import type { WebAuth } from '@heliantheons/aegis-ts';
import { IRIS_AUTH_CONFIG, getIrisApiBase } from '@/config/env';
import type {
  UserProfile,
  UpdateProfileRequest,
  MFAStatusResponse,
  CompleteMFARequest,
  SetupMFARequest,
  SetupTOTPResponse,
  SetupWebAuthnBeginResponse,
  SetupWebAuthnFinishResponse,
  UpdateMFARequest,
  DeleteMFARequest,
  Identity,
} from '@/types';
import { setPasswordWithOPAQUE } from '@/services/api';

const AUDIENCE = IRIS_AUTH_CONFIG.audience;

/** 获取 Bearer Token 请求头 */
async function authHeaders(auth: WebAuth): Promise<Record<string, string>> {
  const token = await auth.getAccessToken(AUDIENCE);
  if (!token) {
    throw new Error('未认证：无法获取 iris access token');
  }
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

/** 统一请求封装 */
async function request<T>(
  auth: WebAuth,
  method: string,
  path: string,
  body?: unknown,
  extraHeaders?: Record<string, string>
): Promise<T> {
  const headers = {
    ...(await authHeaders(auth)),
    ...extraHeaders,
  };
  const url = `${getIrisApiBase()}${path}`;

  const response = await fetch(url, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const desc = (errorData.error_description ??
      errorData.error ??
      `请求失败: ${response.status}`) as string;
    const err = Object.assign(new Error(desc), {
      status: response.status,
      data: errorData,
    });
    throw err;
  }

  return response.json() as Promise<T>;
}

// ==================== 用户信息 ====================

export async function getProfile(auth: WebAuth): Promise<UserProfile> {
  return request<UserProfile>(auth, 'GET', '/profile');
}

export async function updateProfile(
  auth: WebAuth,
  data: UpdateProfileRequest
): Promise<UserProfile> {
  return request<UserProfile>(auth, 'PATCH', '/profile', data);
}

export async function updateEmail(
  auth: WebAuth,
  challengeToken: string
): Promise<UserProfile> {
  return request<UserProfile>(auth, 'PUT', '/email', undefined, {
    'X-Challenge-Token': challengeToken,
  });
}

export async function updatePhone(
  auth: WebAuth,
  challengeToken: string
): Promise<UserProfile> {
  return request<UserProfile>(auth, 'PUT', '/phone', undefined, {
    'X-Challenge-Token': challengeToken,
  });
}

export async function deletePhone(auth: WebAuth): Promise<UserProfile> {
  return request<UserProfile>(auth, 'DELETE', '/phone');
}

export async function resetOwnPassword(
  auth: WebAuth,
  challengeToken: string,
  newPassword: string
): Promise<void> {
  const token = await auth.getAccessToken(AUDIENCE);
  if (!token) {
    throw new Error('未认证：无法获取 iris access token');
  }
  await setPasswordWithOPAQUE(challengeToken, newPassword, token);
}

// ==================== MFA ====================

export async function getMFAStatus(auth: WebAuth): Promise<MFAStatusResponse> {
  return request<MFAStatusResponse>(auth, 'GET', '/mfa');
}

export async function setupMFA(
  auth: WebAuth,
  data: SetupMFARequest
): Promise<SetupTOTPResponse | SetupWebAuthnBeginResponse> {
  return request(auth, 'POST', '/mfa', data);
}

export async function completeMFA(
  auth: WebAuth,
  uid: string,
  data: CompleteMFARequest
): Promise<{ success: boolean } | SetupWebAuthnFinishResponse> {
  return request(auth, 'POST', `/mfa/${encodeURIComponent(uid)}`, data);
}

export async function updateMFA(
  auth: WebAuth,
  data: UpdateMFARequest
): Promise<{ success: boolean }> {
  return request<{ success: boolean }>(auth, 'PATCH', '/mfa', data);
}

export async function deleteMFA(
  auth: WebAuth,
  data: DeleteMFARequest
): Promise<{ success: boolean }> {
  return request<{ success: boolean }>(auth, 'DELETE', '/mfa', {
    ...data,
  });
}

// ==================== 第三方身份 ====================

export async function getIdentities(
  auth: WebAuth
): Promise<{ identities: Identity[] }> {
  return request<{ identities: Identity[] }>(auth, 'GET', '/identities');
}

export async function unbindIdentity(
  auth: WebAuth,
  idp: string
): Promise<{ success: boolean }> {
  return request<{ success: boolean }>(
    auth,
    'DELETE',
    `/identities/${encodeURIComponent(idp)}`
  );
}

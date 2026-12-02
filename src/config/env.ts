/**
 * 应用环境与 Iris 用户中心配置
 *
 * 认证页面（/authorize、/login、/binding）与用户中心（/u、/auth/callback）
 * 统一挂载在同一 Aegis Origin 下（如 https://aegis.heliannuuthus.com），
 * 以便安全设置页注册 Passkey 后写入的 localStorage 提示可被登录页直接读取。
 */

/** aegis 认证服务地址（与当前站点同源，用于 aegis-ts endpoint） */
export function getAegisEndpoint(): string {
  return window.location.origin;
}

/** Iris API 基础地址（网关将 /api/ 原样转发给 Aegis） */
export function getIrisApiBase(): string {
  return '/api';
}

/** Challenge 验证的固定 audience（身份验证归属 iris 用户服务） */
export const CHALLENGE_AUDIENCE = 'iris';

/** aegis-ts 配置 */
export const IRIS_AUTH_CONFIG = {
  /** 平台个人中心在 hermes 注册的 client_id */
  clientId: 'piris',
  /** 个人中心所属域 */
  domainId: 'platform',
  /** iris 服务的 audience 名称 */
  audience: 'iris',
  /** OAuth 默认 scopes */
  defaultScopes: ['openid', 'profile', 'email'],
  /** OAuth 回调路径 */
  callbackPath: '/auth/callback',
  /** 登录后默认跳转路径 */
  defaultRedirectPath: '/u',
} as const;

/** 获取 OAuth 回调 URI（完整地址） */
export function getCallbackUri(): string {
  return `${window.location.origin}${IRIS_AUTH_CONFIG.callbackPath}`;
}

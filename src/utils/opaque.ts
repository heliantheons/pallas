/**
 * OPAQUE（RFC 9807）前端协议封装
 *
 * 使用 @serenity-kit/opaque（基于 Meta opaque-ke，Ristretto255 + SHA-512 + Argon2id）
 * 懒加载 WASM 模块，确保明文密码永不离开浏览器。
 */

const OPAQUE_SERVER_IDENTITY = 'aegis';
const OPAQUE_KEY_STRETCHING = 'rfc-recommended' as const;

type OpaqueModule = typeof import('@serenity-kit/opaque');

let opaqueModulePromise: Promise<OpaqueModule> | null = null;

async function loadOpaque(): Promise<OpaqueModule> {
  if (!opaqueModulePromise) {
    opaqueModulePromise = import('@serenity-kit/opaque').then(async (mod) => {
      await mod.ready;
      return mod;
    });
  }
  return opaqueModulePromise;
}

export interface StartPasswordRegistrationResult {
  clientRegistrationState: string;
  registrationRequest: string;
}

/**
 * OPAQUE 注册/重置密码第一步：本地盲化新密码生成 RegistrationRequest
 */
export async function startPasswordRegistration(
  password: string
): Promise<StartPasswordRegistrationResult> {
  const opaque = await loadOpaque();
  return opaque.client.startRegistration({ password });
}

/**
 * OPAQUE 注册/重置密码第二步：去盲 + 本地 Argon2id + 封装加密信封生成 RegistrationRecord
 */
export async function finishPasswordRegistration(params: {
  password: string;
  registrationResponse: string;
  clientRegistrationState: string;
}): Promise<{ registrationRecord: string }> {
  const opaque = await loadOpaque();
  const { registrationRecord } = opaque.client.finishRegistration({
    password: params.password,
    registrationResponse: params.registrationResponse,
    clientRegistrationState: params.clientRegistrationState,
    identifiers: { server: OPAQUE_SERVER_IDENTITY },
    keyStretching: OPAQUE_KEY_STRETCHING,
  });
  return { registrationRecord };
}

export interface StartPasswordLoginResult {
  clientLoginState: string;
  ke1: string;
}

/**
 * OPAQUE 登录第一步：生成客户端临时密钥与盲化密码（KE1）
 */
export async function startPasswordLogin(
  password: string
): Promise<StartPasswordLoginResult> {
  const opaque = await loadOpaque();
  const { clientLoginState, startLoginRequest } = opaque.client.startLogin({
    password,
  });
  return {
    clientLoginState,
    ke1: startLoginRequest,
  };
}

/**
 * OPAQUE 登录第二步：验证服务端 KE2 并解开信封生成 KE3；
 * 若密码不匹配或服务端返回防枚举伪响应，返回 null。
 */
export async function finishPasswordLogin(params: {
  password: string;
  clientLoginState: string;
  ke2: string;
}): Promise<{ ke3: string } | null> {
  const opaque = await loadOpaque();
  const result = opaque.client.finishLogin({
    password: params.password,
    clientLoginState: params.clientLoginState,
    loginResponse: params.ke2,
    identifiers: { server: OPAQUE_SERVER_IDENTITY },
    keyStretching: OPAQUE_KEY_STRETCHING,
  });
  if (!result) {
    return null;
  }
  return { ke3: result.finishLoginRequest };
}

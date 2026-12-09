<p align="center">
  <img src="./assets/brand/hero-ice.png" width="256" alt="Pallas logo" />
</p>

<h1 align="center">Pallas</h1>

Pallas 是 Aegis 面向用户的认证界面。登录、OAuth 授权同意、回调、错误提示、个人资料和账户安全设置，都由它承接。它不碰认证逻辑本身——那些都在 Aegis 后端——Pallas 只负责把这些流程做成一个像样的前端。

Pallas is the human-facing authentication UI for Aegis: login, OAuth consent, callbacks, error presentation, profile, and account security. The auth logic lives in Aegis; Pallas turns those flows into the actual interface.

标准 OIDC 授权入口由 Pallas 的 `/authorize` 路由承接：读取原始查询参数（保留 `nonce`、`state`、PKCE、可选 `audience` 和多 audience 扩展）后，以 `application/x-www-form-urlencoded` 调用后端 `POST /api/authorize`，并按 HTTP 300 的 `Location` 指令切到 `/login` 或回跳客户端；授权失败时在前端展示错误页。

登录和账号绑定遇到认证流程过期时，统一弹窗提示，用户点击“重新加载”后刷新当前页面；重复过期错误合并为一个弹窗。认证上下文仅提供应用和服务展示信息，前端不缓存授权请求，也不自动重发 `/api/authorize`。因为所有接入应用均为自有应用，不保留第三方 `/consent` 授权同意页。

开发环境的 Vite `/api` 代理兼容内部 XHR 与 OAuth 回调请求。生产容器提供 SPA 静态页面，前置网关在 SPA fallback 前把 `/api/`（包括 discovery、authorize、token、JWKS 和 profile）与上游 OAuth callback 路由到 Aegis；`/authorize`、`/login`、`/binding`、`/u` 及 `/auth/callback` 由 Pallas 在同一 Aegis 域名下提供。

密码注册和登录统一采用 `@serenity-kit/opaque` 的 `memory-constrained` Argon2id 参数（64 MiB、t=3、p=4），不再采用接近 2 GiB 的 `rfc-recommended` 配置。注册与登录参数必须一致，原参数生成的密码记录需重新设置；OPAQUE Server Identity 固定为 `aegis`。

跨语言回归（测试内存状态，不使用部署密钥）：

```bash
node --experimental-strip-types scripts/test-opaque-interop.ts /path/to/aegis
```

运行 `pnpm install --frozen-lockfile` 后执行 `pnpm type-check`、`pnpm lint`、`pnpm build`；部署时与 Aegis 的 OIDC 端点和 `@heliantheons/aegis-ts@^2.0.0` 协调上线。
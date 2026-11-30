<p align="center">
  <img src="./assets/brand/hero-ice.png" width="256" alt="Pallas logo" />
</p>

<h1 align="center">Pallas</h1>

Pallas 是 Aegis 面向用户的认证界面。登录、OAuth 授权同意、回调、错误提示、个人资料和账户安全设置，都由它承接。它不碰认证逻辑本身——那些都在 Aegis 后端——Pallas 只负责把这些流程做成一个像样的前端。

Pallas is the human-facing authentication UI for Aegis: login, OAuth consent, callbacks, error presentation, profile, and account security. The auth logic lives in Aegis; Pallas turns those flows into the actual interface.

标准 OIDC 授权入口由 Pallas 的 `/authorize` 路由承接：读取原始查询参数（保留 `nonce`、`state`、PKCE、可选 `audience` 和多 audience 扩展）后，以 `application/x-www-form-urlencoded` 调用后端 `POST /api/authorize`，并按 HTTP 300 的 `Location` 指令切到 `/login` 或回跳客户端；授权失败时在前端展示错误页。

登录和账号绑定遇到认证流程过期时，统一弹窗提示，用户点击“重新加载”后刷新当前页面；重复过期错误合并为一个弹窗。认证上下文仅提供应用和服务展示信息，前端不缓存授权请求，也不自动重发 `/api/authorize`。因为所有接入应用均为自有应用，不保留第三方 `/consent` 授权同意页。

开发环境的 Vite `/api` 代理兼容内部 XHR 与 OAuth 回调请求。生产容器提供 SPA 静态页面，前置网关在 SPA fallback 前把 `/api/`（包括 discovery、authorize、token、JWKS 和 profile）与上游 OAuth callback 路由到 Aegis；`/authorize`、`/login`、`/binding` 由 Pallas 提供。

本次迁移将 SDK 固定到包含标准 OIDC 实现的 Git 提交，安装时由 SDK 的 `prepare` 构建产物，依赖与锁文件可直接用于 review 和 CI。运行 `pnpm install --frozen-lockfile` 后执行 `pnpm type-check`、`pnpm lint`、`pnpm build`；部署时与 Aegis 的 OIDC 端点协调上线。SDK 正式发布后可改回对应 npm 版本，并同步更新锁文件。
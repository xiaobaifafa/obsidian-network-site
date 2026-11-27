# 黑曜网络官网

Nuxt 3 + Vue 3 + TypeScript 官网。导航、服务入口、注册入口、套餐购买入口、套餐 API 和官网地址统一由 `public/site-config.json` 管理。中英文切换与明暗主题为全站状态。

## 本地运行

- Node.js **20.19.0 或更高版本**（推荐当前受支持的 Node 22 LTS）
- npm 10+
- `npm ci`
- `npm run dev`
- 打开 `http://localhost:3000`

## 构建与预览

- `npm run typecheck`
- `npm run build`
- `npm run preview`

## 外部配置

默认配置编辑 `public/site-config.json`；生产环境运行时配置请编辑项目根目录下的 `config/site-config.json`：

- `site.url`：官网正式域名，SEO canonical、Organization Schema 和 sitemap 均从此读取。
- `service.loginUrl`：顶部登录入口。
- `service.loginDomains`：登录入口候选域名，浏览器按配置顺序探测，选择第一个可响应的入口。
- `service.purchaseUrl`：套餐购买入口。
- `service.registerUrl`：XBoard 独立注册入口，当前为 `https://lxhei.top/#/register`。官网会把收到的 `code` 邀请码透传到该入口。
- `service.plansApiPath`：官网 Nginx 反向代理的套餐接口路径，只填写路径，不填写后端域名。

当前套餐反代路径为 `/gateway/x7k9/guest/plan/fetch`。服务端从 `site.url` 和 `service.plansApiPath` 组合上游地址，浏览器只请求本站 `/api/plans`，不会暴露 XBoard 后端域名。Node 请求使用 IPv4 优先的 HTTPS 连接，15 秒连接超时；套餐区域独立加载，失败不会阻塞首页。

生产环境优先读取项目根目录下的 `config/site-config.json`，其次才读取 `public/site-config.json` 和 `.output/public/site-config.json`。修改 `config/site-config.json` 中的登录、注册、购买入口后，无需重新构建；服务端接口每次请求都会重新读取该文件，通常刷新官网即可生效。该目录位于 `.output` 之外，重新构建不会覆盖它。若重新部署时整体替换项目目录，请保留原有 `config/site-config.json`。`site.url` 还参与构建期 SEO 配置；更换正式官网域名时仍建议重新构建。

## 邀请码透传

- SEO 官网正式域名为 `https://lxiaohei.com`；XBoard 登录/注册入口为 `https://lxhei.top`。
- 官网从 URL 查询参数读取 XBoard 原生邀请码 `code`，例如 `https://lxiaohei.com/?code=fkGSKvlz`。
- 有效邀请码保存在第一方 Cookie `ob_invite_code` 中，保存期限为 30 天，路径为 `/`，`SameSite=Lax`。新的有效邀请码会更新此前保存的值；没有邀请码时正常进入注册页，不附加 `code`。
- 顶部注册按钮和套餐卡片中的注册入口共用透传逻辑，最终生成 `https://lxhei.top/#/register?code=...`。
- 本站只负责将 `code` 交给 XBoard 前端；注册表单是否正确读取并提交该邀请码，需要在 XBoard 前端项目中另行核验。本项目 ZIP 不包含 XBoard 前端源码。

## 页面

`/`、`/routes`、`/ai`、`/cross-border`、`/streaming`、`/tutorials`、`/help`、`/about`、`/refund-policy`、`/terms`、`/privacy-policy`，以及 `/sitemap.xml`、`/robots.txt`。

本项目不自动修改线上 DNS、Nginx、Cloudflare 或 XBoard 配置。

## 语言版本与搜索引擎收录

- 中文页面使用根路径，例如 `/`、`/routes`。
- 英文页面使用 `/en` 前缀，例如 `/en`、`/en/routes`。
- 语言切换根据当前页面路径切换到对应语言版本；URL 是语言版本的权威来源，Cookie 只用于记住偏好，不再让同一 URL 根据 Cookie 输出不同语言内容。
- 每个语言版本输出独立 canonical，并互相输出 `hreflang`（`zh-CN`、`en` 和 `x-default`）。
- Sitemap 同时列出中文与英文页面。新增页面时，必须同时补充 `data/pages.ts` 和 `data/pages.en.ts`，并确认两者 slug 一致。

## 服务端配置与公开配置边界

- `public/site-config.json` 是静态公开文件，只保留浏览器需要的站点名称、登录/注册/购买入口、登录候选域名和套餐 API 路径。
- 套餐上游主机地址只放在项目根目录的 `config/site-config.json`，不要复制到 `public/site-config.json`。
- `/api/site-config` 只返回浏览器所需字段，不返回套餐上游主机地址。
- 如果部署环境不使用根目录配置文件，可通过服务端环境变量 `NUXT_PLANS_API_BASE_URL` 指定套餐上游主机；不要使用 `NUXT_PUBLIC_*` 前缀。
- 套餐数据仍由服务端 `/api/plans` 获取，前端不应直接请求上游主机。

## 自动化质量检查

GitHub Actions 在 Pull Request 和指定分支 push 时运行：
- `npm ci`
- `npm run typecheck`
- `npm run build`

Node.js 版本固定为 22.22.0，以满足当前锁定依赖的最低版本要求。

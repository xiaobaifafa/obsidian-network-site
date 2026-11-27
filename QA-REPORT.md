# 黑曜网络官网文案与品牌调整记录

## 本轮修改

- 全站中文品牌名统一为“黑曜网络”，英文品牌名统一为“OBSIDIAN NETWORK”。
- 移除页眉、首页首屏、首页底部、内容页联系区和页脚中的 Telegram 外链入口。
- 从公开站点配置及 TypeScript 配置类型中移除 `community.telegramUrl`，避免前端继续输出该公开社群地址。
- 将“机场”等行业俗称改为准确的“网络服务”“网络连接服务”等表述。
- 将帮助、退款及隐私政策中的公开联系指引调整为“订单页面或购买时提供的官方支持渠道”，没有虚构客服邮箱、工单地址或电话号码。
- 更新英文内容、SEO 默认品牌、Organization Schema 使用的品牌信息、项目 package 名称及部署文档。
- 保留 IEPL、CN2 GIA、联通 9929、CMI、节点、订阅、客户端和代理设置等真实技术描述；这些术语本身不能仅凭词汇判断服务是否合法，因此没有将其伪装成其他产品类型。

## 本轮检查

- `package.json`、`package-lock.json`、`public/site-config.json` 均可正常解析。
- 源码及文档中已检索不到“罗小黑”“机场”“Telegram”等旧品牌、俗称和公开社群入口字样。
- 本轮没有修改 Nginx、Cloudflare、DNS、XBoard 后端或支付配置。

## 后续构建检查（2026-11-27）

- 修复 `assets/css/main.css` 第 103–115 行的残缺选择器和未闭合媒体查询；已使用 PostCSS 对完整 CSS 文件进行语法解析，结果通过。
- 当前执行环境 Node.js 为 22.16.0，项目依赖中的 `chokidar@6` 要求 Node.js >=22.22；依赖安装未能在本环境完成，因此没有执行完整 Nuxt 生产构建，不能声明 `npm run build` 已通过。建议在 Node.js 22.22 或更高版本环境重新执行 `npm.cmd ci` 和 `npm.cmd run build`。
- `public/brand-icon.png`、favicon 和 Apple Touch Icon 仍沿用原项目的猫形图标素材；本轮只修改品牌名称，没有重新设计图标。若“黑曜网络”要彻底独立品牌化，建议另行制作原创图标并替换整套图标资源。
- “购买时提供的官方支持渠道”需与实际订单页/用户中心的支持方式保持一致；上线前请核对该渠道确实存在。


## 邀请码透传与域名分工（2026-11-27）

- 将 SEO 官网正式域名 `site.url` 和 `.env.example` 中的站点 URL 更新为 `https://lxiaohei.com`；登录入口、登录探测域名和注册入口仍指向 `https://lxhei.top`。
- 配置 XBoard 注册路由为 `https://lxhei.top/#/register`。
- 新增 `composables/useInviteCode.ts`：读取官网 URL 查询参数 `code`，校验 URL-safe 邀请码格式，并通过第一方 Cookie `ob_invite_code` 保存 30 天。新有效邀请码覆盖旧值；无邀请码且没有有效 Cookie 时，注册链接不附加 `code`。
- 顶部导航新增与登录按钮并排的注册按钮；登录为深色，注册为品牌紫色。桌面和移动端均保留两个入口。
- 套餐卡片的“注册查看”入口同步使用同一注册 URL 生成逻辑，避免不同注册入口的参数行为不一致。
- 更新 README，记录域名分工和透传行为。

### 本轮验证结果

- `public/site-config.json`：JSON 解析通过。
- `assets/css/main.css`：使用 `tinycss2` 解析，未发现 CSS 语法错误。
- 注册 URL 生成逻辑：手动验证有邀请码时生成 `https://lxhei.top/#/register?code=fkGSKvlz`；无邀请码时生成 `https://lxhei.top/#/register`。
- 完整 Nuxt 构建尚未通过验证：当前执行环境 Node.js 为 22.16.0，而锁定依赖 `chokidar@6.0.0` 要求 Node.js >=22.22；`npm ci` 在当前执行环境超时。未将其描述为构建通过。
- 本压缩包不包含 XBoard 前端源码，因此本轮只能确认官网正确生成 `#/register?code=...` 链接，尚不能验证 XBoard 注册页面是否读取该值并在注册 API 请求中提交原生邀请码。需要用实际 XBoard 前端完成端到端测试。

## SEO 深度优化追加记录（2026-11-27）

### 中英文独立 URL
- 新增英文首页 `/en` 和英文内容页 `/en/:slug`；原有根路径保持中文。
- 语言切换按当前页面映射中英文 URL，保留查询参数和 hash。
- SEO composable 输出每个页面的 canonical、zh-CN/en/x-default hreflang，以及 WebPage JSON-LD。
- Sitemap 同时包含中文与英文页面。
- 页眉、页脚、首页卡片和面包屑内部链接按当前语言生成目标路径。

### 内容实用性
- 扩充线路测试方法，说明延迟、丢包、吞吐量的区别，并提醒 ICMP 中间跳超时不能直接等同于业务故障。
- 补充本地网络与远端问题的区分方法。
- 扩充 AI 平台连接、账号资格与服务故障的区分排查。
- 扩充流媒体设备差异和播放失败定位方法。
- 补充订阅凭据保护、故障反馈信息和支持排查清单。
- 修正退款政策描述中的重复措辞。

### 公开配置最小化
- `/api/site-config` 仅返回浏览器需要的站点和登录/注册/购买入口。
- 从 `public/site-config.json` 移除套餐上游主机地址；保留服务端需要的 API 路径。
- 服务端支持通过 `NUXT_PLANS_API_BASE_URL` 配置上游地址，且不使用 public 环境变量。
- `config/site-config.json` 仍保留部署所需的服务端上游配置。

### 自动化验证
- 新增 GitHub Actions：安装锁定依赖、运行 TypeScript 检查和 Nuxt 生产构建。
- CI 结果以最新分支提交对应的 workflow run 为准；在完成运行前，不声明构建通过。
- 本轮尚未进行生产部署，也未修改 Nginx、Cloudflare、XBoard 后端或节点。

## 最新 CI 验收（2026-11-27）

- 最新提交：`c4db3aef9f3c9715d4be970899149247867bbe3e`
- GitHub Actions：`npm ci`、`npm run typecheck)、`npm run build` 全部通过。
- 中文与英文内容页 slug 数量均为 10，未发现缺失或多余的语言页面。
- `public/site-config.json` JSON 解析通过，且不含 `plansApiBaseUrl`。
- `/api/site-config` 仅输出浏览器必需字段；套餐上游地址保留在服务端配置。
- 生产站点尚未部署本分支，因此线上 URL、SSR HTML、Sitemap 和 robots 的最终验收仍需在部署后进行。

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

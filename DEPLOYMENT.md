# 部署说明

1. 安装 Node.js **20.19.0 或更高版本**（推荐当前受支持的 Node 22 LTS）和 npm 10+。
2. 安装依赖：`npm ci`。
3. 确认 `public/site-config.json` 中的官网域名、登录候选域名、购买入口、注册入口、套餐反代路径正确。
4. 运行检查：`npm run typecheck`。
5. 构建：`npm run build`。
6. 启动：`node .output/server/index.mjs`（默认端口 3000）。
7. 运行环境必须保留 `public/site-config.json`；若只部署 `.output`，请将配置文件放到 `.output/public/site-config.json`。
8. 修改运行时配置后重启 Node 服务即可，无需重新构建。
9. 每次完成代码部署并确认新版本已正常启动后，在项目根目录执行 `npm run indexnow`，从线上 `https://lxiaohei.com/sitemap.xml` 读取 URL 并通知 IndexNow。HTTP 200 或 202 均表示已接收提交；这不代表页面已被收录。

## 上线验收

- `/api/site-config` 返回正确的公开配置。
- `/api/plans` 返回 `success: true` 和真实套餐列表；价格、流量、速度、设备数与套餐详情核对 XBoard。
- 登录候选域名按顺序探测；登录、购买和注册入口分别读取独立配置。
- 中英文切换覆盖首页、导航、套餐、内容页、政策页及页脚。
- 明暗主题支持系统跟随，并保存用户手动选择。
- 手机端登录始终显示；登录入口在桌面端与移动端均可访问。
- 所有新窗口外链均带 `rel="noopener noreferrer"`；空配置不生成 `href="#"`。
- 检查 canonical、Organization Schema、sitemap、robots、移动端布局和页面路由。
- 不需要也不应改动现有 Nginx 反代配置。

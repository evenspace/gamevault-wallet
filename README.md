# GameVault Wallet

桌面钱包前端演示：Top Up、Income、Withdraw，包含模拟充值、提现、账户管理和历史记录。所有余额、订单与收款账户均为演示数据，不处理真实支付或提现。

## 本地开发

使用 Node.js 22 和项目指定的 pnpm 10.4.1：

```sh
pnpm install --frozen-lockfile
pnpm dev --port 3000 --strictPort
```

## GitHub Pages

```sh
pnpm build:github-pages
```

产物目录为 `dist/public`，资源和路由使用 `/gamevault-wallet/` 前缀。此专用构建会生成 `404.html` 和 `.nojekyll`，并移除在 GitHub Pages 上不可用的 Manus 模板分析脚本。

发布来源：仓库 Settings → Pages → Deploy from a branch → `gh-pages` → `/ (root)`。该分支仅保存静态构建产物，不包含源码或凭据。此流程不使用自定义 GitHub Actions；源码更新后需要重新构建并更新 `gh-pages` 分支。

完成 Pages 启用及构建后，公开演示网址为：

https://evenspace.github.io/gamevault-wallet/

普通 `pnpm exec vite build` 仍保持根路径构建，可用于原有 Manus 部署。GitHub Pages 仅提供静态演示，不运行 Express 服务。

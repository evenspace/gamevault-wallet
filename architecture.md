# GameVault 钱包架构

现有项目为 React 19、TypeScript、Vite、Tailwind CSS 4 静态前端。项目目录与 Git 历史保持不变。主要钱包视图、弹窗和历史抽屉位于 `client/src/pages/Home.tsx`；根路由位于 `client/src/App.tsx`。当前业务页面只有 `/`，另有 404 与兜底视图。

开发服务沿用 `pnpm dev`，固定监听 3000 端口，由项目运行配置管理。静态构建使用 `pnpm exec vite build`，输出 `dist/public`。现有服务器文件保留，不参与 GitHub Pages 静态托管。

本轮直接删除旧品牌前缀和上轮误添加的替代前缀，不引入新品牌。侧栏使用现有 Lucide Wallet 图标，保留 GameVault 名称、紫色桌面卡片与所有交互。项目标识图片来自当前侧栏图标截图，不包含字母品牌前缀。未确认的浅黄色移动端重构不在本轮实施。

GitHub Pages 部署需按确认后的仓库路径处理静态资源与根路由；部署方式和权限应在账户连接后验证。真实充值、提现和账户持久化尚未实现。

# Praem Frontend

本仓库为 Praem Protocol 的前端测试面板（Next.js + wagmi + RainbowKit）。

重要说明
- 在开始前，请注意：本次提交已把 WalletConnect PROJECT_ID 和 CORE_ADDRESS 明文写入 `lib/wagmi.ts`。

本地运行
1. 安装依赖
   ```bash
   npm install
   # or
   yarn
   ```
2. 开发
   ```bash
   npm run dev
   ```
3. 构建与启动
   ```bash
   npm run build
   npm start
   ```

部署
- 推荐：将仓库推到 GitHub（已推送） → 在 Vercel 新建项目并导入仓库 → 自动部署。

文件说明
- app/page.tsx: 主界面，包含发射代币、添加 LP、展示子代币列表等功能
- lib/wagmi.ts: Wagmi / RainbowKit 配置（PROJECT_ID & CORE_ADDRESS 已写入）
- components/WalletConnect.tsx: 将 WagmiConfig + RainbowKitProvider + React Query Provider 包裹起来
- tailwind.config.ts / postcss.config.cjs / app/globals.css: Tailwind 设置

注意事项
- 明文写入 PROJECT_ID/CORE_ADDRESS 会出现在仓库历史中；若需要更安全的做法，我可以把它们改为从环境变量读取并帮你在 Vercel 配置环境变量。

如需我继续：
- 把敏感值改为环境变量并更新代码；或
- 在 Vercel 上帮你部署并连接域名（我会指导你完成授权/设置）。

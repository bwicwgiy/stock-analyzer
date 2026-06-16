# GP Analyzer — 股票分析界面

全平台响应式股票分析交易平台，支持散户简洁模式和专业交易员密集模式。

## 技术栈

- React 18 + TypeScript
- Tailwind CSS 3
- Zustand（状态管理）
- TanStack Query（数据请求）
- lightweight-charts (TradingView)（K线图表）

## 快速开始

```bash
npm install
npm run dev
```

## 功能模块

- 📊 **行情看板**：自选股列表、市场指数、实时价格刷新
- 📈 **K线图表**：多时间帧、技术指标、画线工具
- 💰 **交易下单**：限价/市价委托、五档盘口、持仓管理
- 📰 **资讯公告**：多源资讯、情绪标签、财报日历

## 模式切换

- 点击顶栏右侧按钮
- 快捷键：Ctrl + M

## 项目结构

```
src/
├── components/
│   ├── shell/       # App壳 + 双模式布局
│   ├── dashboard/   # 简洁模式组件
│   ├── terminal/    # 专业模式组件
│   ├── charts/      # K线图表
│   ├── watchlist/   # 行情看板
│   ├── trade/       # 交易模块
│   ├── news/        # 资讯模块
│   └── ui/          # 共享UI组件
├── hooks/           # 自定义Hooks
├── stores/          # Zustand状态
├── services/        # API适配层
├── types/           # TypeScript类型
└── utils/           # 工具函数
```

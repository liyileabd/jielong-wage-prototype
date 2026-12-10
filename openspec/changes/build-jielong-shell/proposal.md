# Proposal

## Why

接龙小程序现在只有一份 Axure 导出的 382 屏静态原型，能看不能改。领导要在产品里加工资条模块，而现有原型上没有可动手的底座，也没有能跑起来的页面。

所以要先把最重要的几屏复刻成一个真工程，让后续的工资条模块有地方落。

## What Changes

- 新建独立工程 `jielong-shell/`，与原型、与公司现有代码完全隔离，不动任何现有文件。
- 用 Next.js + TypeScript + CSS Modules 复刻原型里**最重要的 7 屏**：首页（我的接龙）、我的群组、群组详情、发布接龙、接龙详情、个人中心、底部导航。
- 视觉严格对齐现有原型：字号、配色、圆角、间距、图标位置，按 Axure 导出页逐屏核对。
- 其余 375 屏不做真页面，点击时显示占位提示。
- 数据全部走前端 mock，不接后端、不建数据库。
- **本期不做工资条**，只做壳子。

## Capabilities

### New Capabilities

- `shell-navigation`: 手机壳容器（375 宽视口）、底部 tab 切换、二级页面返回栈、占位页处理。
- `group-browsing`: 首页接龙列表、我的群组列表、群组详情（群主/普通成员两种视角）。
- `publish-entry`: 发布接龙的类型选择页，含四张大卡、小图标网格、模板列表。

### Modified Capabilities

无。这是全新工程，不修改任何已有系统的行为。

## Impact

- 新增目录：`jielong-shell/`（源码）、`public/proto/`（原型静态资源，供占位与对照）。
- 新增依赖：next、react、react-dom、typescript、@types/*。
- 不修改：公司接龙小程序源码、Axure 原型文件、桌面上的导出文件。
- 部署：仅本地 `npm run dev` 查看，不做线上发布。

## Why

Docker 中运行的是 Next.js 开发服务器，页面链接却仍然固定生成静态导出的 `xxx.html` 文件名，导致用户打开首页后无法按平台路由继续浏览。需要让导航根据运行方式选择 Next.js 路由或静态文件，同时保持两种运行方式共用同一套页面代码。

## What Changes

- 开发模式下将路由链接生成 `/groups`、`/wage` 等 Next.js 路径。
- 静态导出模式下继续生成 `groups.html`、`wage.html` 等相对文件链接。
- 修正底部导航在开发根路径 `/` 下的首页激活状态。
- 保持查询参数、页面交互、Docker 端口和静态导出产物不变。

## Capabilities

### New Capabilities

- `runtime-navigation`: 根据运行模式生成可用的 Next.js 或静态导出导航链接。

### Modified Capabilities

无。

## Impact

- 影响 `src/lib/nav.ts`、`next.config.mjs` 和 `src/components/layout/TabBar.tsx`。
- 需要同时验证 Docker 开发地址与 `npm run export` 产物。
- 不新增依赖，不修改业务页面内容。

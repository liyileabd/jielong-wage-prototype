## Why

当前平台预览依赖 Codex 会话中的临时 Next.js 进程，用户无法稳定地自行启动、查看状态或关闭它。需要提供一个可由 Docker Compose 管理的本地运行方式，让整个 Next.js 原型通过一个统一地址运行。

## What Changes

- 添加用于开发态 Next.js 预览的 Dockerfile。
- 添加 Docker Compose 服务，映射统一的 `3210` 端口并支持源码热更新。
- 使用容器内依赖和缓存卷，避免宿主机 `node_modules` 与容器平台不兼容。
- 提供启动、后台运行、查看日志和关闭方式。
- 保持现有路由、相对导航、页面交互和静态导出流程不变。

## Capabilities

### New Capabilities

- `local-preview-runtime`: 通过 Docker Compose 手动管理 Next.js 本地平台预览。

### Modified Capabilities

无。

## Impact

- 新增 `Dockerfile`、`compose.yaml`、`.dockerignore` 和 Docker 使用说明。
- 需要本机安装并运行 Docker Desktop，首次启动需要拉取 Node 基础镜像和安装 npm 依赖。
- 不新增应用运行时依赖，不修改业务源码和页面视觉。

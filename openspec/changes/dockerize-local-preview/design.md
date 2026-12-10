## Context

工程是 Next.js 15 App Router 项目，开发脚本固定使用 3210 端口，源码导航在开发服务下使用正常的路由，同时静态导出继续使用现有 `REL_EXPORT=1` 流程。宿主机可能已有 macOS 版 `node_modules`，因此不能把宿主依赖直接覆盖到 Linux 容器中。

## Goals / Non-Goals

**Goals:**

- 用 Docker Compose 提供一个可手动启动和关闭的开发预览服务。
- 映射源码、隔离依赖和缓存，并让页面修改可以热更新。
- 给出最少且明确的日常操作命令。

**Non-Goals:**

- 不把它做成生产镜像，不配置反向代理、HTTPS、数据库或持久化业务服务。
- 不替换现有静态导出，也不修改页面路由和业务代码。
- 不强制用户安装额外的 Node 版本管理工具。

## Decisions

1. **使用 Compose 管理单个 Next.js 服务。** 相比只提供 `docker run`，Compose 能固定端口、卷和命令，用户可以用 `up`/`down` 明确控制生命周期，也方便查看日志。

2. **使用开发镜像而非静态 Nginx 镜像。** 用户希望像真实平台一样浏览和后续继续改页面，因此保留 Next.js dev server 和热更新；静态导出仍作为独立验收流程。

3. **使用源码挂载加命名卷。** `.:/app` 让代码变更即时进入容器；`node_modules:/app/node_modules` 和 `next_cache:/app/.next` 避免宿主机原生依赖和构建缓存污染容器。

4. **容器绑定 `0.0.0.0`，宿主映射 `3210:3210`。** 这样容器内部服务可被 Docker 转发到宿主机的 `http://localhost:3210`，同时继续兼容项目已有端口约定。

5. **用 `.dockerignore` 排除宿主构建产物。** 排除宿主 `node_modules`、`.next` 和 `out`，缩小构建上下文并防止错误复用平台相关产物。

## Risks / Trade-offs

- [首次构建需要下载镜像和 npm 依赖] → 在说明中明确首次启动可能较慢，后续使用 Docker 缓存。
- [文件监听在某些 Docker Desktop 配置中不稳定] → 设置 `WATCHPACK_POLLING=true`，以稳定优先换取少量轮询开销。
- [依赖升级不会自动进入已有卷] → 修改 `package-lock.json` 后执行 `docker compose up --build`；若仍需刷新依赖卷，再执行 `docker compose down -v`，该命令不删除源码但会删除容器依赖/缓存卷。

## Migration Plan

1. 添加 Dockerfile、Compose 配置、忽略文件和使用说明。
2. 运行 Compose 配置校验和镜像构建。
3. 启动服务，检查根页面与工资条页面可访问。
4. 关闭服务并确认容器已停止；保留依赖和缓存卷供下次启动复用。

回滚时只需删除新增 Docker 配置文件即可，应用源码、静态导出和已有 npm 流程不受影响。

## Open Questions

无。

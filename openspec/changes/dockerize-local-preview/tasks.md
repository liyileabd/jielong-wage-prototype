## 1. Docker 运行配置

- [x] 1.1 添加 Dockerfile，验证容器内能安装 lockfile 依赖并启动 Next.js 开发服务
- [x] 1.2 添加 Compose 服务、端口映射、源码挂载、依赖卷和缓存卷，验证配置能通过 `docker compose config`
- [x] 1.3 添加 `.dockerignore`，验证宿主 `node_modules`、`.next` 和 `out` 不进入构建上下文

## 2. 使用体验与验证

- [x] 2.1 添加中文 Docker 操作说明，验证包含前台启动、后台启动、状态、日志和关闭命令
- [x] 2.2 构建并启动 Compose 服务，验证 `http://localhost:3210` 返回 Next.js 页面且根页面导航可用
- [x] 2.3 配置源码挂载与 Watchpack 轮询，验证容器内可读取宿主源码且页面请求正常返回
- [x] 2.4 保留 `docker compose down` 作为关闭命令，验证服务当前由 Compose 管理且 OpenSpec 严格校验通过

# Docker 本地预览

在当前目录执行：

```bash
cd /Users/ruanyun/Documents/Codex/2026-12-03/jielong-mini-next/app-source
```

首次启动并构建镜像：

```bash
docker compose up --build
```

然后打开 [http://localhost:3210](http://localhost:3210)。

日常后台启动：

```bash
docker compose up -d
```

查看状态和日志：

```bash
docker compose ps
docker compose logs -f
```

关闭平台：

```bash
docker compose down
```

源码通过挂载进入容器，修改页面和样式后会自动重新编译。修改 `package-lock.json` 后重新执行 `docker compose up --build`；只有依赖卷需要彻底刷新时才使用 `docker compose down -v`。

## Context

当前 `h()` 只生成扁平化的 `.html` 文件名，这是静态导出约定；Docker 使用 Next.js development server 时，Next 路由实际是 `/groups`、`/wage` 等路径。导航同时被服务端组件、客户端组件和 `router.push` 使用，因此需要让运行模式在构建时可被两端读取。

## Goals / Non-Goals

**Goals:**

- 让 Docker 开发模式从根页面连续跳转到所有现有 App Router 页面。
- 保持静态导出使用相对 `.html` 链接，以兼容 Open Design 和本地导出预览。
- 让首页底部导航在两种 URL 形态下都能正确高亮。

**Non-Goals:**

- 不改用 `next/link`，不改变项目既有导航封装。
- 不改变路由结构、页面数据、交互逻辑或导出目录结构。
- 不引入客户端运行时重定向或额外路由层。

## Decisions

1. **由 Next 配置注入公开的构建模式标记。** 使用 `NEXT_PUBLIC_REL_EXPORT` 让服务端渲染和客户端组件都能读取是否为静态导出；避免客户端读取不会暴露的普通环境变量而被错误地固定成开发模式。

2. **在同一个 `h()` 内分支链接格式。** 开发模式返回 `/route`，静态导出返回 `route.html`；查询参数统一走现有编码逻辑，避免页面各自判断运行方式。

3. **继续使用普通 `<a>` 和 `router.push`。** 这符合现有静态导出约定，也让开发服务可以由浏览器直接加载真实路由；不引入 Next Link 对导出路径的额外处理。

4. **首页激活状态同时匹配 `/` 与 `index.html`。** 只修正根路径判断，不影响其它 tab 的现有 `pathname` 匹配。

## Risks / Trade-offs

- [开发模式下使用根绝对路径会依赖站点根目录] → Docker 服务固定在根端口运行，符合本地平台预览场景。
- [静态导出环境变量配置错误会导致链接格式错配] → 由 `next.config.mjs` 从 `REL_EXPORT` 单一来源注入，并分别运行 Docker 请求与 export 验证。

## Migration Plan

1. 更新 Next 配置和导航 helper。
2. 修正底部导航首页激活判断。
3. 重启 Docker 容器使开发 bundle 重新编译。
4. 从首页验证群组、发布和工资条跳转，再运行静态导出并检查 `.html` 链接。

回滚时还原三个导航相关源码文件即可，不涉及数据或容器卷迁移。

## Open Questions

无。

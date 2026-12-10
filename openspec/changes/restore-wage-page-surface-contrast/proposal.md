## Why

工资条首页的内容区背景与白色导航、卡片区分不明显，视觉上像整页白底，与用户提供的参考图不一致。需要只调整工资条首页的背景层级，不改变布局、文字、入口或其他页面。

## What Changes

- 仅将工资条首页页面和滚动内容区改为更明显的浅灰背景。
- 保留顶部参考导航的白色背景。
- 保留按钮、场景卡片和发放记录卡片的白色表面。
- 不修改全局背景 token，不影响其他页面。

## Capabilities

### New Capabilities

- `wage-home-surface-contrast`: 工资条首页具有清晰的导航、内容区和卡片背景层级。

### Modified Capabilities

无。

## Impact

- 仅影响 `src/app/wage/page.module.css`。
- 不改变工资条首页结构、路由和交互。

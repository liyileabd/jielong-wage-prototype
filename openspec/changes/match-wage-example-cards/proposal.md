## Why

工资条首页的场景示例卡片在窄预览中被压缩，和用户提供的参考图在卡片比例、图标上边距、文字行高上不一致。需要只校准示例卡片，不改变工资条首页其他区域。

## What Changes

- 将双卡片调整为参考图的 143px 高度和顶部图标布局。
- 将图标与文字之间的间距、卡片内边距和文字行高固定到参考图层级。
- 不修改页面背景、导航、按钮、发放记录和路由。

## Capabilities

### New Capabilities

- `wage-example-card-reference`: 工资条首页场景示例卡片匹配已确认参考图。

### Modified Capabilities

无。

## Impact

- 影响 `src/app/wage/WageHome.tsx` 和 `src/app/wage/page.module.css` 的示例卡片局部样式。

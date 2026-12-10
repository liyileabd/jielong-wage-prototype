## Why

上一轮调色虽然没有改变布局属性，但同时调整了背景、文字、边框和其他语义色，超出了“只调整颜色中的绿色体系”的约定。需要收窄变更范围，恢复原有非绿色视觉，只保留低饱和绿色校准。

## What Changes

- 恢复原有页面背景、文字、边框、蓝色、橙色、灰色和危险色 token。
- 保留品牌绿、浅绿色底、绿色边框/阴影及绿色渐变的低饱和调整。
- 不改变字号、间距、尺寸、圆角、布局、卡片结构、页面内容和交互。

## Capabilities

### New Capabilities

- `scoped-green-palette`: 只对绿色视觉角色进行低饱和校准。

### Modified Capabilities

无。

## Impact

- 主要影响 `src/styles/tokens.css`、页面背景基础样式和已替换的绿色局部值。
- 不影响 Docker 导航修复和静态导出逻辑。

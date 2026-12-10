## Purpose

让工资条首页的内容区与白色顶部导航、白色内容卡片形成清晰的浅灰/白色分层，同时不改变页面结构和其他页面视觉。

## ADDED Requirements

### Requirement: Wage home separates page and surface backgrounds

The wage home SHALL use a visible light-gray background for the page and scroll content area, while the reference navigation and content cards SHALL remain white.

#### Scenario: User opens the wage home

- **WHEN** the user views the wage home
- **THEN** the top navigation and white cards are visually distinct from the light-gray content area

### Requirement: Other visual behavior remains unchanged

The local background adjustment SHALL not change wage-home layout, text, routes, interactions, or backgrounds on other pages.

#### Scenario: User uses existing wage flows

- **WHEN** the user selects 导入工资表, 复刻上月, or either 发放记录
- **THEN** the existing destination and query parameters remain unchanged

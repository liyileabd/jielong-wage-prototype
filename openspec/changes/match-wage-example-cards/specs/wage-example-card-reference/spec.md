## Purpose

让工资条首页的场景示例双卡片与用户确认的参考图保持一致。

## ADDED Requirements

### Requirement: Example cards follow the reference proportions

The wage home SHALL render the two scene-example cards with the reference height, inner padding, icon position, and spacing between icon and label.

#### Scenario: User views the scene examples

- **WHEN** the wage home is displayed on the 375px phone canvas
- **THEN** the two cards have equal widths, matching white surfaces, top-positioned pale-green icons, and labels aligned below the icons as shown in the reference

### Requirement: Example labels retain their wage meaning

The scene-example labels SHALL remain 负责人看已读情况 and 成员看自己的工资条 while using an explicit line-height and weight matching the reference hierarchy.

#### Scenario: User reads the scene examples

- **WHEN** the user views the two example cards
- **THEN** both wage-specific labels remain visible and are positioned below their corresponding icons

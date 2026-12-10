## Purpose

让工资条首页与用户确认的发布成绩参考图共享相同的首屏信息层级，同时保留工资条自身的导入、复刻和历史发放记录能力。

## ADDED Requirements

### Requirement: Wage home uses the score-reference shell

The wage home SHALL use a white top navigation bar with a circular back control, centered title, and right-side utility controls matching the approved score-reference shell.

#### Scenario: User opens the wage home

- **WHEN** the user enters the wage tool from a group or a wage record
- **THEN** the top navigation, title alignment, back control, and right-side controls follow the score-reference shell

### Requirement: Wage actions are presented as paired primary entries

The wage home SHALL present 导入工资表 and 复刻上月 as two equal-width side-by-side actions with the reference page's spacing, height, border radius, and primary/outlined distinction.

#### Scenario: User chooses a wage action

- **WHEN** the user views the first screen
- **THEN** the two actions are visually paired and each still navigates to its existing upload flow

### Requirement: Wage explanation and examples use the reference hierarchy

The wage home SHALL use the score-reference typography and spacing hierarchy for its explanation, 场景示例 heading, and two example cards, while using wage-specific copy and icons.

#### Scenario: User reads the wage explanation

- **WHEN** the user scrolls through the first-screen content
- **THEN** the explanatory copy, heading, cards, icon placement, and card labels have the same visual hierarchy as the reference while the wording remains wage-specific

### Requirement: Wage records remain available below the reference content

The wage home SHALL retain the 发放记录 section below the example cards, with the existing October and November links and data summaries.

#### Scenario: User opens a wage history record

- **WHEN** the user selects either 2026年11月工资条 or 2026年10月工资条
- **THEN** the corresponding existing wage status route opens with its query parameters intact

### Requirement: Other wage flows remain unchanged

This visual alignment SHALL not change the upload, status, detail, employee view, Docker navigation, or static export behavior.

#### Scenario: Regression flow remains available

- **WHEN** the project is run in Docker and exported statically
- **THEN** the wage home and all existing wage routes remain reachable and interactive

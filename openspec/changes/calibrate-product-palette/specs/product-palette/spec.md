## Purpose

为小程序建立稳定、低饱和且跨页面一致的产品配色契约，使主操作、状态反馈、容器层级和文字层级在不同业务页面中保持清晰可辨。

## ADDED Requirements

### Requirement: Product uses a calm global palette

The product SHALL use a low-saturation teal-green as its primary accent, a light blue-gray page background, white content surfaces, dark gray primary text, and muted gray secondary text across all existing and newly reconstructed pages.

#### Scenario: Page shell renders with calm hierarchy

- **WHEN** a user opens any supported page, including group, class, score, invite, management, or wage pages
- **THEN** the page background, surface, text, border, and primary accent colors form the same calm hierarchy and no primary action uses the former vivid green directly

### Requirement: Shared controls reflect semantic color roles

Primary buttons, focused controls, green status tags, invite pills, management pills, and emphasized icons SHALL use shared palette roles rather than page-specific vivid green values.

#### Scenario: Primary action is visually emphasized without neon saturation

- **WHEN** a user views or activates a primary action
- **THEN** it uses the shared muted teal-green accent with readable foreground contrast and its inactive or weak state uses the corresponding pale green surface

#### Scenario: Group pills preserve role distinction

- **WHEN** a user views group actions such as 邀请 and 管理
- **THEN** 邀请 uses the medium muted green treatment and 管理 uses a lighter gray-green treatment while remaining distinguishable

### Requirement: Semantic non-green colors remain meaningful

Blue, orange, gray, and danger states SHALL remain visually distinguishable from the new primary palette and SHALL not be replaced by the green accent merely for visual uniformity.

#### Scenario: Status semantics remain recognizable

- **WHEN** a user views blue, orange, gray, or danger tags and actions
- **THEN** each retains its semantic hue and readable contrast while matching the calmer saturation level of the overall product

### Requirement: Palette calibration preserves behavior and export compatibility

The palette change SHALL not alter route behavior, interaction state transitions, copy, data, or relative-path static export navigation.

#### Scenario: Exported flow remains functional

- **WHEN** the project is built with the static export workflow and a user navigates through the group/class, score, and wage flows
- **THEN** the same pages and interactions remain available, generated relative links still resolve, and only the visual color treatment changes

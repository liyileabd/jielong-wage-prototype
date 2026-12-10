## Purpose

在保留原有页面结构和非绿色视觉基线的前提下，只将产品中的鲜艳绿色调整为更暗淡、低饱和的绿色体系。

## ADDED Requirements

### Requirement: Only green visual roles are recalibrated

The product SHALL change only brand-green roles, including primary green actions, pale green surfaces, green borders, green shadows, and green decorative gradients; non-green semantic colors SHALL retain their existing values.

#### Scenario: Existing page structure remains unchanged

- **WHEN** a user compares a page before and after the palette correction
- **THEN** typography, spacing, dimensions, radius, card structure, background layout, and interactions remain unchanged

#### Scenario: Non-green semantics remain unchanged

- **WHEN** a user views blue, orange, gray, danger, neutral text, or neutral border treatments
- **THEN** those colors retain their prior visual values and semantic distinction

### Requirement: Green roles use the approved muted treatment

Primary green actions and green accents SHALL use the approved muted teal-green treatment and its related pale surface/border roles.

#### Scenario: Green action is displayed

- **WHEN** a user views a primary green button, green tag, invite pill, or wage accent
- **THEN** it uses the muted green treatment while its size, position, typography, and interaction remain unchanged

### Requirement: Both runtime outputs preserve the scoped change

The correction SHALL preserve Docker route navigation and static export generation while applying only the scoped green color changes.

#### Scenario: Development and export checks run

- **WHEN** the Docker development page and static export are generated
- **THEN** routes remain usable, exported files remain available, and no non-green layout or semantic color regression is introduced

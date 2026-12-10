## Purpose

The wage capability lets a group-appointed manager import and distribute private wage statements while giving each employee access only to their own statement and giving the manager useful delivery and read-status feedback.

## ADDED Requirements

### Requirement: Users can enter the wage tool from a group application panel

The system SHALL expose a wage entry in the group application panel at the same visual level as the other group tools. The entry SHALL open the wage home page, and the class application panel SHALL expose the same entry when the class uses the shared application surface.

#### Scenario: Open wage home from a group

- **WHEN** a user opens a group application panel and selects “工资条”
- **THEN** the wage home page opens inside the existing phone shell

#### Scenario: Open wage home from a class

- **WHEN** a user opens a class application panel and selects “工资条”
- **THEN** the wage home page opens using the same wage entry behavior

### Requirement: A manager can start a wage distribution

The system SHALL provide a wage home page with “导入工资表” and “复刻上月” entry actions. The upload page SHALL show the selected file, required month, required title, private-visibility setting, encryption notice, and a next-step action. The default month SHALL be `2026-11` and the default title SHALL be `2026年11月工资条`.

#### Scenario: Start a new import

- **WHEN** the user selects “导入工资表”
- **THEN** the upload page opens with the default file and November 2026 form values

#### Scenario: Choose a month

- **WHEN** the user opens the month selector
- **THEN** a bottom sheet lists selectable months and the user can cancel or confirm a selection

#### Scenario: Continue to distribution status

- **WHEN** the user has a valid month and title and selects “下一步”
- **THEN** the corresponding distribution status page opens

### Requirement: A manager can inspect and change distribution status

The system SHALL provide November and October status pages with the same structure and distinct mock batches. A status page SHALL show employee rows, status filters, employee search, row-level send/revoke actions, a bulk-send action when unsent rows exist, and an empty state when the active filter has no rows. Sending an unsent row SHALL make it sent and initially unread; revoking a sent row SHALL make it available for resend. The status surface SHALL retain the Open Design distinction between unsent, unread, and read states where those states are present in the batch data.

#### Scenario: View the November batch

- **WHEN** the user opens the November status page
- **THEN** the page shows the November title, its anomaly notice, and the configured November employee statuses

#### Scenario: View the October batch

- **WHEN** the user opens the October status page
- **THEN** the page uses the same status implementation but displays October-specific data and title text

#### Scenario: Send one employee statement

- **WHEN** the manager selects “发送” on an unsent employee row
- **THEN** that row leaves the unsent filter and appears as sent/unread

#### Scenario: Revoke one employee statement

- **WHEN** the manager selects “撤回” on a sent employee row
- **THEN** that row becomes available for resend and is not treated as currently sent

#### Scenario: Send all remaining statements

- **WHEN** the active view contains unsent employees and the manager selects “全部发送”
- **THEN** all currently unsent rows become sent/unread and the bulk action is no longer needed for that view

#### Scenario: Search and empty state

- **WHEN** the manager enters an employee name or department that does not match the active status filter
- **THEN** the list is filtered and the page displays “这里没有人” when no row remains

### Requirement: A manager can inspect an employee wage statement

The system SHALL provide an employee detail view with the employee identity, department, job information, wage fields, and totals shown by the wage reference pages. The detail surface SHALL distinguish editable unsent fields from sent statements that require withdrawal before modification.

#### Scenario: View an unsent employee

- **WHEN** the manager opens an unsent employee statement
- **THEN** the employee fields and wage values are shown and editable wage fields can be confirmed or cancelled

#### Scenario: View a sent employee

- **WHEN** the manager opens a sent employee statement
- **THEN** the statement is read-only and explains that it must be withdrawn before editing

### Requirement: An employee can view only their own wage statement

The system SHALL provide a read-only self-view with the employee name, statement date, wage fields, totals, and no manager actions. The self-view SHALL use the same wage field vocabulary as the manager detail view.

#### Scenario: Open my wage statement

- **WHEN** an employee opens their wage statement
- **THEN** the page shows only that employee’s statement and no send, revoke, upload, or edit controls

### Requirement: Wage pages work in the static export

The wage routes SHALL be registered for static export and all wage navigation SHALL resolve to the generated flattened `.html` routes while retaining the phone shell and correct second-level navigation behavior.

#### Scenario: Build and navigate the exported wage flow

- **WHEN** the project is exported and the user walks from group detail to wage home, upload, status, and detail
- **THEN** each wage page loads without a 404, retains the phone shell, and its back/navigation action returns to the intended page

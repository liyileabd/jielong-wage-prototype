## 1. Foundation and typed wage model

- [x] 1.1 Add wage route keys and explicit static-export-safe navigation targets; verify TypeScript accepts every new `h()` route.
- [x] 1.2 Add typed wage batch, employee, field, and status models plus November/October mock data; verify the mock data includes the required names, totals, status counts, and distinct months.
- [x] 1.3 Extend the phone-shell second-level route list and navigation back-link capability without changing unrelated page behavior; verify existing routes still render their current shell.

## 2. Wage entry and upload flow

- [x] 2.1 Add the `/wage` page with import/repeat-month actions, explanatory copy, scenario cards, and release records; verify both primary actions resolve to the intended flattened HTML routes.
- [x] 2.2 Add the `/wage-upload` page with file card, required month/title fields, controlled month sheet, privacy setting, security notice, and next action; verify cancel/confirm month behavior and default November values.

## 3. Shared distribution status

- [x] 3.1 Build a shared status component driven by a batch configuration; verify November and October routes render the same structure with different titles and data.
- [x] 3.2 Implement status filters, search, row rendering, counts, and empty state; verify unsent/unread/read/revoked rows match the active filter.
- [x] 3.3 Implement send, resend, revoke, and bulk-send transitions; verify an unsent row becomes sent/unread and a revoked row can be resent.
- [x] 3.4 Recreate the employee detail sheet/edit behavior from the Open Design reference for unsent records and read-only messaging for sent records; verify cancel/confirm does not mutate unrelated employees.

## 4. Detail and self-view pages

- [x] 4.1 Add `/wage-detail` using the shared typed wage record and the reference values for 包菜; verify all fields and totals are displayed accurately.
- [x] 4.2 Add `/wage-mine` as a read-only employee view using the reference values for 张三; verify no manager action controls are rendered.

## 5. Application entry integration

- [x] 5.1 Route the existing group-panel 工资条 entry to `/wage` while leaving unrelated tools on their existing placeholder routes; verify the entry is still visually aligned with the other tools.
- [x] 5.2 Add the 工资条 entry to the class application panel using the shared AppSheet presentation; verify it opens the same wage home route.

## 6. Verification and handoff

- [x] 6.1 Run the project type/build/export workflow and verify all six wage HTML routes are generated without build errors.
- [ ] 6.2 Walk the exported flow from group/class entry through home, upload, November/October status, detail sheet, manager detail, and employee view; verify no wage navigation produces a 404 or console error.
- [x] 6.3 Validate this OpenSpec change and update task checkboxes with the verification results before handoff.

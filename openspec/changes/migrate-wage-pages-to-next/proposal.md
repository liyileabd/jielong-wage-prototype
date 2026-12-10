## Why

Open Design already contains the six wage pages as a generated Next.js static export, but `app-source` does not contain their maintainable source code. The wage flow therefore cannot be safely changed, extended, or verified as part of the real Next.js application.

## What Changes

- Rebuild the six existing wage pages as maintainable App Router pages under `src/app/`.
- Recreate the visual shell, static-export-compatible navigation, mock wage data, and the interactions already represented by the Open Design export.
- Add shared wage status/detail behavior so the October and November status pages use one implementation with different batch data.
- Connect the wage tool from both group and class application panels.
- Preserve the existing app shell and avoid changing unrelated pages.
- Validate the reconstructed flow through static export and a browser walkthrough.

## Capabilities

### New Capabilities

- `wage-pages`: Wage tool entry, upload setup, distribution status management, manager detail view, and employee self-view.

### Modified Capabilities

None. Existing OpenSpec capabilities have not been archived as main specs, and this change introduces the wage capability alongside the existing shell.

## Impact

- Affects `src/app/`, `src/components/layout/PhoneFrame.tsx`, `src/components/layout/NavBar.tsx`, `src/modules/group/`, `src/lib/nav.ts`, `src/types/`, and `src/mocks/data.ts`.
- Adds wage-specific CSS Modules and shared wage UI components.
- No backend, database, authentication, or new runtime dependency is introduced.
- Open Design export files remain read-only references; they are not modified or imported at runtime.

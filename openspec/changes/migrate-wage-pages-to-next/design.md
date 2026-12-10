## Context

The Open Design project contains a Next-generated static export: HTML files, compiled CSS Modules, and client chunks, but no editable application source. The real editable project is `app-source`, which already has a Next.js App Router shell, static export configuration, shared layout/UI components, and mock data, but no wage route source.

The Open Design chunks are useful behavioral evidence as well as visual references. They include status filtering, search, send/revoke/resend behavior, and an employee detail sheet. Product documents remain authoritative for privacy and distribution rules; the Open Design output is not imported or modified.

## Goals / Non-Goals

**Goals:**

- Reconstruct the six wage routes in the real Next.js project with reusable React components and CSS Modules.
- Keep the exported pages visually aligned with Open Design while correcting route/data behavior through typed mock data.
- Make November and October status views share one component and differ only by batch configuration.
- Keep links compatible with the project’s flattened static export.

**Non-Goals:**

- No backend, file parsing, persistence, authentication, or real payroll calculations.
- No redesign of the existing shell or unrelated group/class pages.
- No modification of the Open Design project’s generated files.

## Decisions

1. **Use `app-source` as the only implementation target.** The Open Design folder is a generated artifact and is treated as read-only reference material. This keeps source ownership clear and makes `npm run export` the validation path.

2. **Use one `wage-pages` capability and one typed mock model.** Wage batches, employees, fields, totals, and delivery states will be defined in `src/types` and `src/mocks/data.ts`; page components will consume configuration instead of embedding separate copies of payroll data.

3. **Share the status implementation.** A shared status component will receive a batch configuration for November or October. This preserves identical structure while allowing different anomaly text, counts, employee states, and titles.

4. **Preserve the current artifact’s meaningful status vocabulary.** The source implementation will support unsent, unread, read, and revoked states because the generated page already exposes them and the product requires read tracking. The page can present the configured filters and counts from the active batch instead of hard-coding labels.

5. **Make back navigation explicit for static export.** Extend the shared navigation surface only as needed to accept an `h()`-generated back href; use ordinary anchors for page transitions so the generated output points to `wage.html`, `wage-status.html`, and similar flattened files.

6. **Keep transient interactions local to client components.** Month sheets, status mutations, search, and employee detail editing will use React state. Refreshing the static page resets mock state, matching the existing prototype’s no-backend behavior.

7. **Keep both detail surfaces possible without duplicating data.** The dedicated manager detail route will render the same typed wage record used by the status detail surface. The status page may use a bottom sheet for the Open Design interaction, while a route remains available for direct navigation and static-flow verification.

## Risks / Trade-offs

- [Generated artifacts and the prompt disagree about status filters and October data] → Use the product rules for data privacy and batch distinction, preserve the artifact’s read-state behavior, and record the final mock counts in the typed data rather than copying compiled JavaScript.
- [Existing `NavBar` uses `router.back()` while static-export rules prefer explicit anchors] → Add an optional explicit back href without changing the existing default behavior for unrelated pages.
- [Static export has no persistence] → Keep the prototype state local and verify interactions within one page session; do not imply server persistence.
- [Existing application-panel entries route all tools to the placeholder page] → Add a narrowly scoped route target for the wage key while leaving other placeholder entries untouched.

## Migration Plan

1. Add the OpenSpec-backed wage data/types and route keys.
2. Add shared navigation and second-level shell support.
3. Rebuild the home/upload flow.
4. Rebuild the shared status flow and detail surfaces.
5. Connect group/class entries.
6. Run type/build/export checks and walk the generated HTML flow.

Rollback is limited to reverting the files listed in the change tasks; the original Open Design export remains available as an untouched visual reference.

## Open Questions

None for this prototype migration. Backend persistence, real Excel parsing, and final product decisions about notification/signature remain outside this change.

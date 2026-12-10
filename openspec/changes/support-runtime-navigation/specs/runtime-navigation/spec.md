## Purpose

为同一套 Next.js 页面提供开发服务器和静态导出两种可用的导航格式，确保用户在 Docker 平台中能够连续浏览页面，也确保导出的 HTML 仍可作为独立原型打开。

## ADDED Requirements

### Requirement: Development navigation uses Next.js routes

When the application runs in Next.js development mode, all shared route helpers SHALL generate root-relative application paths without the `.html` suffix.

#### Scenario: User navigates from the Docker root page

- **WHEN** the user opens the Docker preview and selects the group, publish, or wage entry
- **THEN** the browser navigates to the corresponding Next.js route and renders the target page instead of requesting a literal `.html` file

### Requirement: Static export navigation remains file-compatible

When the application is built with the static export workflow, shared route helpers SHALL generate the existing flattened relative `.html` links and preserve query parameters.

#### Scenario: User opens an exported wage record

- **WHEN** the user opens the exported wage page and selects an October or November record
- **THEN** the link resolves to the matching exported HTML file and retains its query string

### Requirement: Bottom navigation reflects the active development route

The bottom navigation SHALL mark the home item active both at the development root path and at the exported `index.html` path, while preserving existing active states for other routes.

#### Scenario: User opens the platform root

- **WHEN** the current URL is `/` in Docker development mode
- **THEN** the home navigation item is active

### Requirement: Navigation changes preserve application behavior

Runtime-specific link formatting SHALL not change route keys, query encoding, page content, or static export generation.

#### Scenario: Both runtime checks complete

- **WHEN** the project is run through Docker and through `npm run export`
- **THEN** development routes return pages, exported HTML files are generated, and query parameters remain encoded and available to target pages

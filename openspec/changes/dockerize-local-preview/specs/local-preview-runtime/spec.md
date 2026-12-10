## Purpose

为本地原型提供可重复、可手动控制的容器运行入口，使用户可以像管理真实平台服务一样启动、停止并通过统一地址浏览全部 Next.js 页面。

## ADDED Requirements

### Requirement: Local preview runs as one Compose-managed service

The project SHALL provide a Docker Compose configuration that builds and runs the Next.js application as one service available at host port 3210.

#### Scenario: User starts the preview in the foreground

- **WHEN** the user runs `docker compose up --build` in the application directory
- **THEN** Docker builds the application image, starts the Next.js development server, and the user can open `http://localhost:3210`

### Requirement: User can manually stop and inspect the preview

The project SHALL support standard Compose commands for stopping the service, running it in the background, viewing logs, and checking service status.

#### Scenario: User stops the platform

- **WHEN** the user runs `docker compose down`
- **THEN** the application container and its network are stopped and removed without deleting source files or named dependency/cache volumes

#### Scenario: User runs the platform in the background

- **WHEN** the user runs `docker compose up -d` and then checks status or logs
- **THEN** Compose reports the service state and exposes the Next.js output through `docker compose logs -f`

### Requirement: Container dependencies are isolated from the host

The runtime SHALL use dependencies installed for the container platform and SHALL not require the host `node_modules` directory to be mounted into the application container.

#### Scenario: Project is started from a host with different native modules

- **WHEN** the host has an existing `node_modules` directory built for another operating system or architecture
- **THEN** the container still uses its own dependency volume and the Next.js server starts without relying on host native modules

### Requirement: Source edits remain visible during preview

The Compose development service SHALL mount the source tree and preserve the Next.js development cache so edits to application files are reflected in the running preview.

#### Scenario: User changes a page or style

- **WHEN** the user edits a source file while the Compose service is running
- **THEN** the Next.js development server observes the change and refreshes or recompiles the corresponding page without rebuilding the image

### Requirement: Existing application behavior remains intact

Containerization SHALL not change the application routes, relative navigation, business mock data, or static export command.

#### Scenario: User navigates the containerized platform

- **WHEN** the user opens the root page and follows links to group, score, and wage routes
- **THEN** the same pages and interactions are available under the unified `localhost:3210` origin

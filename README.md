# GameStore Angular

**GameStore** is a learning project for building a video game store management system using Angular.

The project focuses on learning Angular fundamentals, frontend architecture, component development, and building practical business features such as product management, category management, point of sale (POS), and sales tracking.

## 1. Prerequisites

Before starting, make sure you have installed:

- [Node.js](https://nodejs.org/)
- [pnpm](https://pnpm.io/)
- [Angular CLI](https://angular.dev/tools/cli)

Check your installed versions:

```bash
node -v
pnpm -v
ng version
```

## 2. Project Setup

Clone the repository:

```bash
git clone https://github.com/ChhenG02/gamestore-angular.git
```

Navigate to the project directory:

```bash
cd gamestore-angular
```

Install dependencies:

```bash
pnpm install
```

## 3. Run Development Server

Start the Angular development server:

```bash
pnpm start
```

Alternatively, use Angular CLI directly:

```bash
pnpm exec ng serve
```

Open your browser:

http://localhost:4200/

The application automatically reloads when you modify source files.

To expose the development server to your local network:

```bash
pnpm exec ng serve --host 0.0.0.0
```

## 4. Angular CLI Commands

Angular CLI provides commands to generate application resources and manage development tasks.

### Check Angular Version

```bash
ng version
```

### Generate Components

```bash
ng generate component component-name
```

Example:

```bash
ng generate component features/categories/components/category-form
```

### Generate Services

```bash
ng generate service features/categories/services/category
```

### Generate Interfaces

```bash
ng generate interface features/categories/models/category
```

### Generate Pipes

```bash
ng generate pipe shared/pipes/example
```

### Generate Directives

```bash
ng generate directive shared/directives/example
```

**Note:** You can also use the short command `ng g` instead of `ng generate`.

For example:

```bash
ng g component features/products/components/product-form
ng g service features/products/services/product
```

When using pnpm without a globally installed Angular CLI, run commands with `pnpm exec ng`.

## 5. Build Application

Build the application:

```bash
pnpm build
```

Alternatively:

```bash
pnpm exec ng build
```

Build output is generated inside the `dist/` directory.

For a development build:

```bash
pnpm exec ng build --configuration development
```

## 6. Run Unit Tests

Execute unit tests using Vitest:

```bash
pnpm test
```

Alternatively:

```bash
pnpm exec ng test
```

Run tests in watch mode when supported by the configured test runner.

## 7. Useful Angular CLI Commands

| Command | Description |
|---|---|
| `ng version` | Display Angular and CLI versions |
| `ng serve` | Start development server |
| `ng build` | Build the application |
| `ng test` | Run unit tests |
| `ng generate component` | Generate a component |
| `ng generate service` | Generate a service |
| `ng generate interface` | Generate an interface |
| `ng generate pipe` | Generate a pipe |
| `ng generate directive` | Generate a directive |
| `ng generate --help` | Show available generators |

## 8. Project Structure

```text
src/
├── app/
│   ├── core/
│   │   ├── auth/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   └── services/
│   │
│   ├── shared/
│   │   ├── components/
│   │   ├── directives/
│   │   ├── pipes/
│   │   └── models/
│   │
│   ├── layouts/
│   │   ├── admin-layout/
│   │   └── auth-layout/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── pos/
│   │   ├── sales/
│   │   └── users/
│   │
│   ├── app.config.ts
│   ├── app.routes.ts
│   ├── app.ts
│   ├── app.html
│   └── app.scss
│
├── styles/
│   ├── abstracts/
│   ├── base/
│   └── layout/
│
├── styles.scss
└── main.ts
```

### Architecture Overview

- **core:** Application-wide services, authentication, guards, and interceptors.
- **shared:** Reusable UI components, directives, pipes, and models.
- **layouts:** Main application layouts.
- **features:** Business modules such as Products, Categories, POS, and Sales.

## 9. Development Notes

- Follow Angular standalone component architecture.
- Use TypeScript for component logic and business interactions.
- Use HTML templates for rendering UI.
- Use SCSS for component styling.
- Keep business logic and data operations in services.
- Use shared components when UI functionality needs to be reused.
- Keep feature-specific logic inside its respective feature.
- Use mock data and in-memory services until Spring Boot integration is ready.

## 10. Learning Resources

- [Angular Official Documentation](https://angular.dev/)
- [Angular CLI Reference](https://angular.dev/tools/cli)
- [Angular Components](https://angular.dev/essentials/components)
- [Angular Templates](https://angular.dev/essentials/templates)
- [Angular Services and Dependency Injection](https://angular.dev/essentials/dependency-injection)
- [Angular Signals](https://angular.dev/guide/signals)
- [Angular Routing](https://angular.dev/guide/routing)
- [Vitest Documentation](https://vitest.dev/)

---

**Build. Learn. Understand. Improve.**

# Sprint 12 – Enterprise Component Library Using Storybook (`Prompts.md`)

## 1. Project Objective

Integrate Storybook into the existing **Cine-Stream** React 19 + Vite 8 application (without creating a new project or breaking existing functionality) and build an isolated, accessible, reusable UI Component Library (`Button`, `Input`, `ProductCard`) with Light/Dark theme switching, interactive Storybook Controls, autodocs, Jest + React Testing Library unit tests, and Vercel deployment preparation.

---

## 2. AI Tools Used

- **Antigravity (Google DeepMind)** — Agentic coding assistant used for repository analysis, Storybook setup, component architecture, story authoring, unit test generation, lint/build debugging, and documentation.

---

## 3. Main Prompts Used

### Prompt 1 – Repository Analysis & Implementation Plan
> Act as a Senior Frontend Engineer and UI Architecture Specialist working in a professional enterprise software engineering team.
> Integrate Storybook into my existing React/Next.js application and build an enterprise-grade, reusable, isolated UI Component Library (Design System).
> Before writing any code: inspect the complete project structure, identify whether the project uses React, Next.js, or Vite, inspect `package.json`, identify the styling system, understand existing components, and check routing, theme configuration, and global CSS. Do not immediately generate code.

### Prompt 2 – Approved Phased Implementation
> Yes, proceed with the implementation plan.
> 1. Use the existing Cine-Stream project.
> 2. Create all reusable UI components inside `src/components/ui/`.
> 3. Use existing Plain CSS and CSS custom properties (no Tailwind).
> 4. Preserve existing architecture, Redux store, routing, theme system, and functionality.
> 5. Integrate Storybook using React + Vite.
> 6. Implement Light/Dark theme toolbar using existing theme tokens without interfering with `localStorage`.
> 7. Create `Button`, `Input`, and `ProductCard` with comprehensive Storybook stories and Controls.
> 8. Add Jest and React Testing Library tests for all three components.
> 9. Ensure existing tests, lint, Vite production build, and Storybook build pass.
> 10. Create `Prompts.md` documenting actual AI prompts and implementation process.
> 11. Prepare the Storybook static build for Vercel deployment.

---

## 4. Component Generation Strategy

- Inspected `src/index.css` to reuse Cine-Stream's existing dark (`:root`) and light (`:root[data-theme="light"]`) CSS custom properties and `DM Sans` / `Outfit` typography.
- Created additive, scoped `--ui-*` tokens in `src/components/ui/ui.css` so existing pages (`Home`, `Favorites`) were completely unaffected.
- Built all three components inside `src/components/ui/` with `prop-types` and JSDoc annotations so Storybook's autodocs Props tables generate accurate controls and descriptions:
  - **`Button.jsx`**: `forwardRef`, `primary` / `secondary` / `outline` / `danger` variants, `sm` / `md` / `lg` sizes, `disabled`, `loading` (`aria-busy`, spinner, `loadingText`), `fullWidth`, optional icons, and keyboard activation (`Enter` / `Space` + `:focus-visible` ring).
  - **`Input.jsx`**: `forwardRef`, `useId()` label association, `required` indicator, `helperText`, validation `error` (`role="alert"`, `aria-invalid`, accurate `aria-describedby`), `disabled`, `size` scale, and accessible `password` show/hide toggle (`aria-label`, `aria-pressed`).
  - **`ProductCard.jsx`**: Composes the library's `Button` component; supports image with fallback placeholder on missing/errored URL (`failedImageSrc` state without `useEffect`), title, description, current price, strikethrough original price, auto-calculated or custom discount badge, accessible star rating + review count, out-of-stock overlay & disabled button, loading state, and responsive layout.
- Added barrel export `src/components/ui/index.js`.

---

## 5. Storybook Configuration Strategy

- Target framework: `@storybook/react-vite` with `@storybook/addon-docs` and `@storybook/addon-a11y`.
- Configured `.storybook/main.js` with `stories` glob (`../src/**/*.mdx`, `../src/**/*.stories.@(js|jsx|mjs|ts|tsx)`), addons, and disabled telemetry.
- Configured `.storybook/preview.jsx`:
  - Imported `../src/index.css` directly so Cine-Stream tokens and fonts load inside Storybook.
  - Added a `Theme` toolbar (`globalTypes.theme`) toggling between `dark` (default) and `light`.
  - Created a `ThemeFrame` component inside the decorator to set `document.documentElement.dataset.theme` and `colorScheme` **without reading or writing `localStorage`**, preventing interference with the app's persisted Redux theme slice (`cine-stream-theme`).
  - Enabled `controls.expanded`, `docs.toc`, `a11y: { test: "todo" }`, and `options.storySort`.
- Removed Storybook's generated starter boilerplate under `src/stories/`.
- Used CSF 3 and `fn()` from `storybook/test` (the Storybook 10 consolidated import) across `Button.stories.jsx`, `Input.stories.jsx`, and `ProductCard.stories.jsx`, plus `Overview.mdx`.
- Product card stories use self-contained SVG data URIs so images render reliably offline and in static deployments without external network flakiness.

---

## 6. Debugging Prompts & Resolutions

| Issue Encountered | Root Cause | Resolution |
| :--- | :--- | :--- |
| `npx storybook@latest init` (`storybook@11.1.0`) failed on Windows | Windows Application Control policy blocked `_npx/.../@oxc-parser/binding-win32-x64-msvc/parser.win32-x64-msvc.node`. | Checked `storybook@9.1.22` and `storybook@10.6.11`. Both executed cleanly; initialized with **`storybook@10.6.11`**, which natively supports both React 19 and Vite 8. |
| Sandbox network block on `npx` | Sandbox environment returned `403 Forbidden` for `registry.npmjs.org`. | Re-ran only the npm/npx registry commands outside the sandbox; ran all builds, lint, and tests inside the sandbox. |
| Potential broken `aria-describedby` in `Input.jsx` | When `error` was truthy, `helperText` was unmounted, yet `aria-describedby` still referenced `helperId`. | Updated `describedBy` to reference only the currently rendered element (`hasError ? errorId : helperText ? helperId : ""`) and updated `Input.test.jsx`. |
| ESLint `react-hooks/rules-of-hooks` error in `.storybook/preview.jsx` | `useEffect` was called inside lowercase `withTheme` decorator function. | Extracted a PascalCase `ThemeFrame` React component used inside `withTheme`. |
| ESLint `react-refresh/only-export-components` error in `.storybook/preview.jsx` | `eslint.config.js` applied Vite React Refresh rules to `.storybook/*.jsx`. | Added a scoped ESLint override for `.storybook/**/*.{js,jsx}` matching the existing test-file override pattern. |
| Jest global coverage threshold protection | `jest.config.js` enforces 70% global coverage across `src/**/*.{js,jsx}`. | Excluded `!src/**/*.stories.{js,jsx}` from `collectCoverageFrom` and added unit tests for all three UI components. |
| Avoiding unintended override of Cine-Stream Vercel deploy | No root `vercel.json` existed. | Created `vercel.storybook.json` (`buildCommand: "npm run build-storybook"`, `outputDirectory: "storybook-static"`) so the existing Vite app deployment stays unaffected. |

---

## 7. Testing and Validation Strategy

Actual commands executed and results recorded:

- **`npm run test:coverage`** — **Passed** (16/16 suites, 65/65 tests).
  - Global coverage: **93.19% Stmts | 83.33% Branch | 99.07% Funcs | 96.09% Lines**.
  - UI components: `Button.jsx` (80% stmts / 80% lines), `Input.jsx` (100% all metrics), `ProductCard.jsx` (89.47% stmts / 94.44% lines).
- **`npm run build`** (Vite 8.3.8 production build of Cine-Stream) — **Passed** (`dist/` generated in 9.54s).
- **`npm run build-storybook`** (Storybook 10.6.11 static build) — **Passed** (`storybook-static/` generated with `Overview.mdx`, `Button.stories.jsx`, `Input.stories.jsx`, `ProductCard.stories.jsx`, `ui.css`, `index.css`, and `@storybook/addon-a11y`).
- **Storybook Index Verification (`storybook-static/index.json`)** — Verified 4 docs entries and 30 story entries indexed cleanly.
- **`npm run lint`** — **Passed** (exit code 0, 0 errors, 0 warnings).

---

## 8. Human Verification Performed / Pending

Because this environment ran CLI builds and unit tests without launching an interactive browser session or deploying to a live Vercel account, the following checks remain for manual human verification before final submission:

- [ ] Run `npm run storybook` locally and open `http://localhost:6006`.
- [ ] Toggle the **Theme** toolbar between **Dark (Default)** and **Light** across `Overview`, `Button`, `Input`, and `ProductCard`.
- [ ] Verify Storybook **Controls** dynamically update props (variant, size, disabled, loading, error, password toggle, discount, out-of-stock).
- [ ] Inspect browser DevTools console for zero runtime errors and review the **Accessibility** addon panel results.
- [ ] Run `npm run dev` to visually confirm the Cine-Stream app still loads and switches themes cleanly.
- [ ] Deploy `storybook-static` to Vercel using `vercel.storybook.json` and verify the live public URL.

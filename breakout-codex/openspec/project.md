# Project Context

## Purpose
Deliver a browser-based Breakout-style game that is easy for kids to pick up, localized for Traditional Chinese audiences, and runs smoothly on low-powered classroom devices. The experience should feel playful, reward progress with encouraging feedback, and be simple enough for teachers or parents to launch without extra setup.

## Tech Stack
- TypeScript + Vite for a fast development/build pipeline
- HTML5 Canvas API for rendering bricks, paddle, and ball interactions
- Tailwind CSS for lightweight UI styling around the game surface
- ESLint + Prettier for linting/formatting consistency
- Vitest + Playwright for logic and end-to-end confidence

## Project Conventions

### Code Style
Follow ESLint recommended rules with TypeScript-specific checks enabled. Prettier enforces formatting; do not hand-format. Prefer descriptive camelCase identifiers, and reserve PascalCase for classes/config objects exported from a module. Keep functions under ~40 lines; break apart longer routines into helpers.

### Architecture Patterns
Organize gameplay logic into small TypeScript modules under `src/game`. Use a simple state machine to track level progress and lives. Renderer modules own drawing to the Canvas, while controller modules handle input and physics updates. Keep assets (sounds, sprites) under `public/` and load them through Vite.

### Testing Strategy
Unit-test pure logic (collision detection, scoring, difficulty scaling) with Vitest. Use Playwright smoke tests to verify the main game loop, pause/resume, and win/lose flows in headless Chromium. Every change proposal that touches gameplay should include at least one new or updated test.

### Git Workflow
Work on short-lived feature branches named after the OpenSpec change ID (e.g., `feat/add-breakout-game`). Use conventional commits (`feat:`, `fix:`, `chore:`). Squash merge into `main` after the corresponding proposal is approved and validated.

## Domain Context
Target audience is elementary school kids familiar with Traditional Chinese. Instructions and UI labels should use kid-friendly Traditional Chinese wording (e.g., 「開始遊戲」, 「再玩一次」). Game speed must start slow and ramp gradually so new players can react. Audio feedback should be optional for quiet environments.

## Important Constraints
- Must run offline once assets are cached; avoid network-only dependencies.
- Support 1366×768 screens and basic Chrome/Edge browsers from school PCs.
- Keep bundle size under 3 MB to ensure quick classroom load times.
- No data collection or external analytics.

## External Dependencies
None today beyond standard browser APIs. Future integrations (e.g., leaderboard sync) require new proposals.

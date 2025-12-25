## Why
- Provide a Traditional Chinese localized Breakout experience tailored for kids who enjoy arcade-style games.
- Extend our catalog of offline-friendly classroom games so teachers have more variety without new tooling.
- Validate the rendering/input conventions outlined in the refreshed project context.

## What Changes
- Scaffold a Vite + TypeScript Canvas project dedicated to the Breakout gameplay loop.
- Implement localized UI flows: start menu, gameplay HUD, pause, win/lose screen with Traditional Chinese copy.
- Deliver core mechanics: paddle control, ball physics, brick collision, scoring, level progression, and simple power-ups.
- Add audio/visual feedback that can be toggled for quiet environments.
- Introduce unit and Playwright smoke tests that capture the happy path and a failure (loss) scenario.

## Impact
- Enables us to prototype additional Canvas-based games reusing the same tooling and conventions.
- Sets expectations for Traditional Chinese localization quality in future titles.
- Minimal risk to existing work—no other capabilities consume Breakout logic today.

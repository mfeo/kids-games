# Repository Guidelines

## Project Structure & Module Organization
`color-shape-game.html` is the single entry point; it wires the controls, loads speech assets, and pulls in the stylesheet and script. Visual styling and layout live in `color-shape-game.css`, which uses a BEM-flavored pattern such as `game__header` and `shape-card__figure` to group related rules. Gameplay logic, state handling, and speech synthesis are defined in `color-shape-game.js`; keep feedback strings and shape/color definitions near the top so localization changes stay centralized.

## Build, Test, and Development Commands
This is a static site. Launch a local server with `python3 -m http.server 5173` (from the repository root) or `npx serve` if Node.js is available, then open `http://localhost:5173/color-shape-game.html`. Edit files in place and refresh the browser; no bundling step is required.

## Coding Style & Naming Conventions
Follow the existing two-space indentation and prefer `const` or `let` with descriptive identifiers (`state`, `positiveFeedback`). Arrow functions keep event handlers succinct; stick with them unless a `this` binding is needed. Always terminate statements with semicolons. CSS classes should continue the `block__element--modifier` style (`button--primary`) so selectors stay predictable, and favor CSS custom properties (e.g., `--shape-index`) when adding animation hooks.

## Testing Guidelines
There is no automated test harness yet. Verify each change manually by stepping through a full round: start the game, confirm speech toggling, try correct and incorrect answers, and observe updates to `#feedback` and `#score`. When tweaking accessibility, retest with keyboard navigation and screen reader announcements; the aria attributes in `renderChoices` are the critical touchpoints.

## Commit & Pull Request Guidelines
This snapshot does not include Git history, so establish a consistent style going forward: use present-tense, imperative subjects (`Add mute button toggle`) and keep the first line under 72 characters. Describe user-facing impacts in the body when relevant. Pull requests should link any tracking issue, summarize gameplay or UI changes, list manual test steps, and include screenshots or short GIFs when the interface shifts.

## Localization & Accessibility Tips
The UI strings are Traditional Chinese, surfaced from the `colors`, `shapes`, and feedback arrays; update those arrays together so instructions, labels, and speech stay aligned. When adding new shapes or colors, ensure each has both a localized `name` and a matching CSS rule. Re-run speech tests after adjusting copy, because the Web Speech API pronunciation can vary with punctuation and tone marks.

# Fix-It Project Milestones & Acceptance Criteria

## Milestone 1: Project Setup, Fixtures & Engine Core
- Initialize Next.js 14 App Router with TypeScript, Tailwind CSS, Vitest, and Playwright.
- Create `/data/sample-diff.txt`, `/data/sample-fixture.ts`, and `/data/demo-run.json`.
- Implement `PLANS.md`, `AGENTS.md`, `.env.example`, `LICENSE`.
- **Acceptance Command**: `npm run typecheck`

## Milestone 2: Parser, Patch Applier & Review Engine (Vitest Suite)
- Implement `src/lib/diff-parser.ts` to convert unified diffs into structured file/line diff objects.
- Implement `src/lib/patch-applier.ts` to simulate/apply patches to target file content.
- Implement `src/lib/review-engine.ts` supporting both keyless Demo mode and Live OpenAI API mode.
- Write unit tests in `src/lib/__tests__/` for diff-parser, review-engine, and patch-applier.
- **Acceptance Command**: `npx vitest run`

## Milestone 3: Live Server Route & Agentic UI
- Implement `/api/review` App Router route handling agent request streaming & demo fallback.
- Build modern dark-theme React interface with:
  - Header & status badges (Demo Mode / Live Mode indicator).
  - Pre-filled sample diff & custom input pane.
  - Interactive Agent Progress Stream (Plan -> Analyse -> Patch -> Test -> Summarise).
  - Findings view with severity metrics (P0/P1/P2), code locations, bug explanation, and fixes.
  - Syntax-highlighted Diff Patch viewer with copy option.
  - Fail -> Pass test harness execution output.
  - Markdown Report Exporter ("Copy Report").
- **Acceptance Command**: `npm run build`

## Milestone 4: End-to-End Testing, Optimization & Deliverables
- Implement Playwright test in `e2e/smoke.spec.ts`.
- Write comprehensive `README.md` including run steps, Vercel 5-min deployment, prerequisites, architecture, and "How Codex built this".
- Run full test suite, type check, and build verification.
- Make git commits with `--author="Codex <codex@openai.com>"`.
- **Acceptance Command**: `npm run test && npm run build`

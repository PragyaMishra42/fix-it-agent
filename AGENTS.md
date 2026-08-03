# AGENTS.md - System & Agent Architecture Guidelines for "Fix-It"

## Overview
"Fix-It" is an AI-powered git diff review and patch engine designed to operate autonomously in both **Demo Mode** (keyless, instant canned execution) and **Live Mode** (powered by OpenAI GPT models).

## Core Principles
1. **Deterministic Fallback**: Demo mode MUST always work out of the box without requiring `OPENAI_API_KEY` or user login.
2. **Strict Server-Side Key Isolation**: OpenAI SDK calls (`openai`) are strictly confined to Next.js API server routes (`/api/review`). Keys are never sent to or exposed in the browser context.
3. **Simulated Verification Engine**: In Vercel serverless environments, executing dynamic test suites (e.g. `npm test`) against arbitrary user diffs is impossible due to lack of a git workspace and short (~10s) timeout limits. Therefore, test execution is simulated via static AST/heuristic verification in both Demo and Live mode.
4. **Structured Severity Output**: Findings must be categorized into `P0` (Critical security/bug/crash), `P1` (Warning/performance/edge-case), or `P2` (Improvement/refactor/missing test), complete with file path, line numbers, clear explanation, and proposed replacement patch.

## File Structure & Responsibilities
- `src/lib/diff-parser.ts`: Parses unified git diffs into structured file chunks and line change maps.
- `src/lib/patch-applier.ts`: Applies unified diff patches to source files or validates patch syntax.
- `src/lib/review-engine.ts`: Core reasoning engine that evaluates diffs and generates structured agent step streams, findings, patches, and simulated test outputs.
- `src/app/api/review/route.ts`: API handler connecting client requests to the review engine or demo data loader.
- `src/app/page.tsx`: Interactive single-page app displaying real-time agent workflow execution.
- `data/`: Contains sample unified diff (`sample-diff.txt`), target source file (`sample-fixture.ts`), and canned execution data (`demo-run.json`).

## Workflow Execution Steps
1. **Plan**: Analyze diff header, changed files, line numbers, and commit context.
2. **Analyse**: Inspect logic for bugs, security holes (e.g. injection, auth bypass, unhandled promises), performance bottlenecks, and missing tests.
3. **Propose Patch**: Construct valid unified git diff patch addressing all identified `P0` and `P1` issues.
4. **Run Tests**: Execute simulated test runner to verify patch fixes failing assertions.
5. **Summarise**: Generate final verdict, metrics summary, and copyable markdown report.

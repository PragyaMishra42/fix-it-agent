# 🚀 Project Name: Fix-It

**Track / Theme:** Agentic Coding (AI Code Review, Security Auditing & Auto-Patching)

---

### 🎯 1. Problem Statement

Software development teams face major operational and code quality challenges during Pull Request code reviews:
- **Manual Code Review Bottlenecks:** Engineers spend hours inspecting git diffs manually, causing PR backlogs and delayed release cycles.
- **Critical Vulnerability Escapes:** Security flaws—such as unverified JWT signature bypasses, missing expiration checks, and unsanitized error logging—frequently slip into production due to human reviewer fatigue.
- **Patch Creation Overhead:** Identifying a bug is only half the battle; writing, formatting, and verifying replacement diff patches requires tedious manual labor and context switching.
- **Serverless Execution Limits:** Standard cloud platforms like Vercel cannot run dynamic `npm test` commands against arbitrary pasted diffs due to short timeout limits (~10s) and the lack of a local git workspace.

---

### 💡 2. Solution Overview

Fix-It is an autonomous AI agent git diff reviewer and auto-patching engine built for modern developer workflows:
- **4-Stage Agentic Workflow (Plan → Analyse → Patch → Verify):** Executes a structured reasoning pipeline that parses unified git diffs, audits security vulnerabilities, constructs valid `.patch` files, and validates fixes.
- **Keyless Demo Mode (Zero Prerequisites):** Works 100% out-of-the-box (`DEMO_MODE=true`), replaying deterministic canned runs from `/data/demo-run.json` on a concrete sample diff without requiring API keys or user login.
- **Live Groq & OpenAI LLM Integration:** Powered server-side via Next.js `/api/review` route using Groq (`llama-3.3-70b-versatile`) and OpenAI (`gpt-4o-mini`) models.
- **Structured Severity Output (P0 / P1 / P2):** Categorizes issues into P0 Critical Security Bugs, P1 Warnings, and P2 Quality Refactors, complete with file:line anchors, plain-reason explanations, and suggested fixes.
- **Simulated Test Harness Verification:** Static heuristic test engine that simulates fail → pass test suite verification safely within Vercel serverless constraints.
- **1-Click Markdown Report Export:** Generates formatted markdown audit reports ready to paste directly into GitHub Pull Request review comments.

---

### 🛠️ 3. Technical Execution & Architecture

- **Frontend UI:** Next.js 14 App Router, React 18, Tailwind CSS, Lucide Icons, responsive dark-mode developer design system.
- **Backend API:** Next.js Server Route (`/api/review`) with strict server-side API key isolation.
- **Engine Libraries:** Custom unified diff parser (`src/lib/diff-parser.ts`), patch applier (`src/lib/patch-applier.ts`), and review engine (`src/lib/review-engine.ts`).
- **AI SDK & Models:** OpenAI Node SDK configured with Groq API compatibility endpoint (`https://api.groq.com/openai/v1`) using `llama-3.3-70b-versatile` and `gpt-4o-mini`.
- **Testing Suite:** Vitest unit test suite (7/7 tests passing) + Playwright E2E smoke test suite (`e2e/smoke.spec.ts`).

---

### 🤖 4. Agentic Codex Usage (Planning, Self-Review & Execution)

- **Multi-Step Planning:** Used OpenAI Codex to architect structured project milestones in `PLANS.md` with explicit acceptance commands for parser, review engine, and UI components.
- **Self-Healing & Code Review:** Codex performed automated TypeScript strict type checks (`npm run typecheck`), Vitest unit test verification, and error traceback resolution.
- **Refactoring & Polish:** Refined unified diff parsing algorithm for whitespace-tolerant hunk context matching and configured GitHub push protection secret safety.

---

### 🌐 5. Project Links

- **Live Application URL:** https://fix-it-agent.vercel.app/
- **GitHub Repository:** https://github.com/PragyaMishra42/fix-it-agent
- **Backend API Service:** https://fix-it-agent.vercel.app/api/review

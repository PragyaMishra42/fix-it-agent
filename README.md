# Fix-It 🛠️ | Autonomous AI Agent Git Diff Reviewer & Auto-Patcher

**Fix-It** is an agentic AI code review and auto-patching web application built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and the **OpenAI Node SDK**.

It models an autonomous agent workflow (**Plan → Analyse → Patch → Verify**) that inspects pasted unified git diffs for critical security vulnerabilities, logic flaws, and missing test coverage, generates a clean `.patch` file, and executes a heuristic test harness.

---

## ⚡ PREREQUISITES & MODES

### 1. Demo Mode (Default, Keyless)
- **NO login and NO OpenAI key required**.
- Uses `DEMO_MODE=true` (or auto-falls back when no key is set).
- Replays a canned execution run from [`/data/demo-run.json`](file:///c:/Users/91620/OneDrive/Desktop/codexproject/data/demo-run.json) on the concrete bundled sample diff [`/data/sample-diff.txt`](file:///c:/Users/91620/OneDrive/Desktop/codexproject/data/sample-diff.txt).

### 2. Live Mode (Optional)
- Activated by setting `DEMO_MODE=false` and providing `OPENAI_API_KEY`.
- Runs server-side analysis via `/api/review` using OpenAI models (e.g. `gpt-4o` or `gpt-4o-mini`).
- Keys are kept **strictly server-side** and never exposed to the client.

### ⚠️ IMPORTANT: Simulated Test Execution Engine
> [!IMPORTANT]
> The **"Run tests"** step is a **SIMULATED / heuristic result** in BOTH demo and live mode.
> Do **NOT** attempt to execute actual `npm test` subcommands against pasted diffs on Vercel serverless instances because Vercel functions operate in an isolated ephemeral environment without a git workspace or local file checkout, and are subject to strict ~10s execution timeout limits. Test verification is statically simulated via AST/heuristic rule matching for fast, safe serverless deployment.

---

## 🚀 QUICK START & LOCAL RUN

```bash
# 1. Clone & install dependencies
npm install

# 2. Run unit test suite (Vitest)
npm test

# 3. Type check project
npm run typecheck

# 4. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to test keyless Demo mode!

---

## ☁️ 5-MINUTE VERCEL DEPLOYMENT

1. **Push code to GitHub**:
   ```bash
   git add .
   git commit -m "feat: initial Fix-It release" --author="Codex <codex@openai.com>"
   git push origin main
   ```

2. **Deploy via Vercel CLI or Dashboard**:
   - **Vercel Dashboard**: Go to [vercel.com/new](https://vercel.com/new), import your repository, select Next.js framework preset, and click **Deploy**.
   - **Vercel CLI**:
     ```bash
     npx vercel
     ```

3. **Optional Environment Variables on Vercel**:
   - `DEMO_MODE`: `true` (default keyless demo) or `false` (for live mode).
   - `OPENAI_API_KEY`: `sk-proj-...` (optional, for live mode).
   - `OPENAI_MODEL`: `gpt-4o-mini` (optional).

---

## 🧪 TESTING & VERIFICATION

```bash
# Run Vitest unit tests (diff parser, patch applier, review engine)
npm test

# Run Playwright End-to-End Smoke Test
npx playwright test
```

---

## 🛠️ HOW CODEX BUILT THIS

1. **Architecture Planning**: Designed a decoupled agentic architecture split into parser (`diff-parser.ts`), patch applier (`patch-applier.ts`), reasoning review engine (`review-engine.ts`), and serverless API route (`/api/review`).
2. **Keyless-First Philosophy**: Engineered fallback mechanics ensuring instant keyless demo functionality using pre-built JSON fixtures without sacrificing live OpenAI capability.
3. **Responsive Dark-Theme Developer Experience**: Crafted a high-contrast UI with Tailwind CSS featuring streaming agent step cards, severity-badged findings (P0/P1/P2), syntax-highlighted diff viewers, and 1-click Markdown report copying.
4. **End-to-End Quality Gates**: Verified build integrity using TypeScript strict type-checking, Vitest unit testing, and Playwright end-to-end smoke testing.

---

## 📄 LICENSE

[MIT License](file:///c:/Users/91620/OneDrive/Desktop/codexproject/LICENSE) © 2026 Codex / OpenAI

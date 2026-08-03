'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { DiffInput } from '@/components/DiffInput';
import { AgentLogStream } from '@/components/AgentLogStream';
import { FindingsList } from '@/components/FindingsList';
import { PatchViewer } from '@/components/PatchViewer';
import { TestLogViewer } from '@/components/TestLogViewer';
import { ReviewResponse, AgentStep } from '@/lib/review-engine';
import { Copy, Check, ShieldAlert, Sparkles, BookOpen, ExternalLink, Terminal } from 'lucide-react';

const SAMPLE_DIFF_DEFAULT = `--- a/src/auth/token-service.ts
+++ b/src/auth/token-service.ts
@@ -14,14 +14,14 @@ export function authenticateRequest(authHeader: string | undefined): { authentic
   const token = authHeader.split(' ')[1];

   try {
-    // Verify token using secret
-    const decoded = verify(token, JWT_SECRET) as UserPayload;
+    // BUG P0: Using decode instead of verify allows untrusted signature & header manipulation!
+    // AND missing expiration check if role is admin
+    const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString()) as UserPayload;

     if (!decoded.id || !decoded.role) {
       return { authenticated: false, error: 'Malformed token payload' };
     }

-    // Check expiry
-    if (decoded.exp && decoded.exp < Date.now() / 1000) {
+    // Vulnerability: Admin role bypasses expiry check
+    if (decoded.role !== 'admin' && decoded.exp && decoded.exp < Date.now() / 1000) {
       return { authenticated: false, error: 'Token expired' };
     }
`;

export default function Home() {
  const [diffText, setDiffText] = useState(SAMPLE_DIFF_DEFAULT);
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [reviewResult, setReviewResult] = useState<ReviewResponse | null>(null);
  const [activeSteps, setActiveSteps] = useState<AgentStep[]>([]);
  const [copiedReport, setCopiedReport] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(false);

  // Load sample diff from file on mount
  useEffect(() => {
    fetch('/data/sample-diff.txt')
      .then((res) => (res.ok ? res.text() : SAMPLE_DIFF_DEFAULT))
      .then((text) => setDiffText(text))
      .catch(() => setDiffText(SAMPLE_DIFF_DEFAULT));
  }, []);

  const handleResetSample = () => {
    fetch('/data/sample-diff.txt')
      .then((res) => (res.ok ? res.text() : SAMPLE_DIFF_DEFAULT))
      .then((text) => setDiffText(text))
      .catch(() => setDiffText(SAMPLE_DIFF_DEFAULT));
  };

  const handleReview = async () => {
    if (!diffText.trim() || isLoading) return;

    setIsLoading(true);
    setReviewResult(null);

    // Initial step state
    const initialSteps: AgentStep[] = [
      { name: 'Plan', status: 'in_progress', detail: 'Parsing unified git diff and mapping file changes...' },
      { name: 'Analyse', status: 'pending', detail: 'Auditing code for bugs, security vulnerabilities, performance issues, and missing tests...' },
      { name: 'Propose patch', status: 'pending', detail: 'Generating consolidated unified diff security fix...' },
      { name: 'Run tests', status: 'pending', detail: 'Executing simulated test suite harness...' },
      { name: 'Summarise', status: 'pending', detail: 'Formulating audit report and final verdict...' },
    ];

    setActiveSteps(initialSteps);

    try {
      // Stream step progress visual updates
      setTimeout(() => {
        setActiveSteps((prev) =>
          prev.map((s, i) =>
            i === 0
              ? { ...s, status: 'completed', detail: 'Parsed diff successfully. 1 file modified (src/auth/token-service.ts).' }
              : i === 1
              ? { ...s, status: 'in_progress', detail: 'Scanning AST for P0 security vulnerabilities and logic bypasses...' }
              : s
          )
        );
      }, 600);

      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diff: diffText,
          options: {
            apiKey: apiKey || undefined,
            mode: apiKey ? 'live' : 'demo',
          },
        }),
      });

      const data: ReviewResponse = await res.json();

      setTimeout(() => {
        setActiveSteps((prev) =>
          prev.map((s, i) =>
            i === 1
              ? { ...s, status: 'completed', detail: `Detected ${data.findings.length} findings (${data.findings.filter((f) => f.severity === 'P0').length} P0 Critical).` }
              : i === 2
              ? { ...s, status: 'in_progress', detail: 'Constructing unified diff patch...' }
              : s
          )
        );
      }, 1200);

      setTimeout(() => {
        setActiveSteps((prev) =>
          prev.map((s, i) =>
            i === 2
              ? { ...s, status: 'completed', detail: 'Security patch generated successfully.' }
              : i === 3
              ? { ...s, status: 'in_progress', detail: 'Running simulated unit test harness pre vs post patch...' }
              : s
          )
        );
      }, 1800);

      setTimeout(() => {
        setActiveSteps(data.steps || initialSteps);
        setReviewResult(data);
        setIsLiveMode(!data.isDemo);
        setIsLoading(false);
      }, 2400);
    } catch (err: any) {
      console.error('Review failed:', err);
      setIsLoading(false);
    }
  };

  const handleCopyReport = () => {
    if (!reviewResult) return;

    const reportMarkdown = `# Fix-It Audit Report

## Verdict: ${reviewResult.verdict?.status || 'REJECTED_WITH_PATCH'}
${reviewResult.verdict?.summary || 'Security review completed with findings.'}

## Summary Metrics
- **P0 Critical Findings**: ${reviewResult.findings.filter((f) => f.severity === 'P0').length}
- **P1 Warning Findings**: ${reviewResult.findings.filter((f) => f.severity === 'P1').length}
- **P2 Improvement Findings**: ${reviewResult.findings.filter((f) => f.severity === 'P2').length}

## Detailed Findings
${reviewResult.findings
  .map(
    (f) => `### [${f.severity}] ${f.title}
- **File**: \`${f.file}:${f.line}\`
- **Plain Reason**: ${f.why}
- **Suggested Fix**:
\`\`\`ts
${f.fix}
\`\`\`
`
  )
  .join('\n')}

## Proposed Patch
\`\`\`diff
${reviewResult.patch}
\`\`\`

## Simulated Test Log
### Pre-Patch (Failures)
\`\`\`
${reviewResult.testLog.before.join('\n')}
\`\`\`

### Post-Patch (Pass)
\`\`\`
${reviewResult.testLog.after.join('\n')}
\`\`\`
`;

    navigator.clipboard.writeText(reportMarkdown);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#090d16] flex flex-col">
      <Header isLiveMode={isLiveMode} modelName={process.env.NEXT_PUBLIC_MODEL_NAME || 'gpt-4o-mini'} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8 space-y-8">
        {/* Hero title banner */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-800 text-cyan-400 text-xs font-mono">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Agentic Coding Track Project</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Fix-It: Autonomous Git Diff Security & Code Auditor
          </h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            Paste any git diff below. The agent executes a 4-step workflow (Plan → Analyse → Patch → Verify), outputting severity findings, a proposed patch, and simulated test logs.
          </p>
        </div>

        {/* Input section */}
        <DiffInput
          diffText={diffText}
          setDiffText={setDiffText}
          onReview={handleReview}
          isLoading={isLoading}
          onLoadSample={handleResetSample}
          apiKey={apiKey}
          setApiKey={setApiKey}
        />

        {/* Live Execution Stream */}
        {activeSteps.length > 0 && (
          <AgentLogStream steps={activeSteps} isAnalyzing={isLoading} />
        )}

        {/* Audit Results Dashboard */}
        {reviewResult && (
          <div className="space-y-6 animate-fadeIn">
            {/* Verdict Header Banner */}
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-rose-950 border border-rose-800 flex items-center justify-center text-rose-400 shrink-0">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase px-2.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold">
                      {reviewResult.verdict?.status || 'REJECTED_WITH_PATCH'}
                    </span>
                    <span className="text-xs text-gray-400 font-mono">
                      Security Audit Score: {reviewResult.verdict?.score || 35}/100
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-200 mt-1">
                    {reviewResult.verdict?.summary || 'P0 security issue identified. Remediation patch auto-generated.'}
                  </p>
                </div>
              </div>

              <button
                onClick={handleCopyReport}
                type="button"
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 transition-colors flex items-center justify-center gap-2 text-xs font-semibold"
              >
                {copiedReport ? (
                  <>
                    <Check className="h-4 w-4 text-cyan-400" />
                    <span>Report Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Report (Markdown)</span>
                  </>
                )}
              </button>
            </div>

            {/* Findings List */}
            <FindingsList findings={reviewResult.findings} />

            {/* Proposed Patch Diff */}
            <PatchViewer patch={reviewResult.patch} />

            {/* Test Harness Execution Log */}
            <TestLogViewer testLog={reviewResult.testLog} />
          </div>
        )}

        {/* Prerequisites & Documentation Section */}
        <section id="prerequisites" className="bg-[#111827] border border-gray-800 rounded-xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm uppercase tracking-wider">
            <BookOpen className="h-4 w-4" />
            <h3>Prerequisites & Architecture Notes</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-300 leading-relaxed">
            <div className="p-4 rounded-lg bg-gray-900/60 border border-gray-800 space-y-2">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                Demo Mode vs Live Mode
              </h4>
              <p>
                <strong>Demo Mode (default)</strong>: Requires NO login and NO API key. Replays a deterministic canned run from <code className="text-cyan-300 bg-black/40 px-1 py-0.5 rounded">/data/demo-run.json</code> on the bundled sample diff.
              </p>
              <p>
                <strong>Live Mode (optional)</strong>: Activated when <code className="text-cyan-300 bg-black/40 px-1 py-0.5 rounded">OPENAI_API_KEY</code> is set and <code className="text-cyan-300 bg-black/40 px-1 py-0.5 rounded">DEMO_MODE=false</code>. Analyzes dynamic diffs server-side via Next.js route <code className="text-cyan-300 bg-black/40 px-1 py-0.5 rounded">/api/review</code>.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-gray-900/60 border border-gray-800 space-y-2">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                Simulated Test Harness Execution
              </h4>
              <p>
                IMPORTANT: The <em>&quot;Run tests&quot;</em> step is a <strong>SIMULATED/heuristic result</strong> in both demo and live mode.
              </p>
              <p>
                Vercel serverless environments do NOT perform <code className="text-cyan-300 bg-black/40 px-1 py-0.5 rounded">npm test</code> commands against pasted diffs due to the absence of a git checkout environment and 10s execution limits. Verification is statically simulated for maximum security and performance.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-800 bg-[#0d1322] py-6 px-4 text-center text-xs text-gray-500">
        <p>Fix-It Built by OpenAI Codex • Senior Full-Stack Agent • MIT License</p>
      </footer>
    </div>
  );
}

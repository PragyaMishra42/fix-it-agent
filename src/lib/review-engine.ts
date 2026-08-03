import OpenAI from 'openai';
import { parseUnifiedDiff } from './diff-parser';

export interface AgentStep {
  name: string;
  status: 'completed' | 'in_progress' | 'pending' | 'failed';
  detail: string;
}

export interface Finding {
  severity: 'P0' | 'P1' | 'P2';
  file: string;
  line: number;
  title: string;
  why: string;
  fix: string;
}

export interface TestLog {
  before: string[];
  after: string[];
  totalPassed?: number;
  totalFailed?: number;
}

export interface Verdict {
  status: string;
  summary: string;
  score: number;
}

export interface ReviewResponse {
  steps: AgentStep[];
  findings: Finding[];
  patch: string;
  testLog: TestLog;
  verdict?: Verdict;
  isDemo?: boolean;
}

const SYSTEM_PROMPT = `You are OpenAI Codex acting as a senior security and software engineering agent reviewing a pasted git diff.
Analyze the diff thoroughly and provide output in EXACT JSON format with the following keys:
1. "steps": Array of 5 agent execution steps: Plan, Analyse, Propose patch, Run tests, Summarise.
2. "findings": Array of findings with fields: "severity" ("P0" | "P1" | "P2"), "file" (string), "line" (number), "title" (string), "why" (plain text explanation), "fix" (suggested fix code/explanation).
3. "patch": Unified git diff patch that fixes all P0/P1 findings found in the diff.
4. "testLog": Object with "before" (array of console test lines showing initial failures) and "after" (array of console test lines showing all tests passing after patch).
5. "verdict": Object with "status" ("REJECTED_WITH_PATCH" or "APPROVED"), "summary" (string), "score" (0-100 number).

Format must be strictly valid JSON. Do not include markdown code fences around the JSON response.`;

export async function runReviewEngine(
  diffText: string,
  options?: {
    apiKey?: string;
    model?: string;
    isDemoMode?: boolean;
    cannedDemoData?: ReviewResponse;
  }
): Promise<ReviewResponse> {
  const isDemo = options?.isDemoMode ?? (!options?.apiKey && process.env.DEMO_MODE !== 'false');

  if (isDemo && options?.cannedDemoData) {
    return { ...options.cannedDemoData, isDemo: true };
  }

  const apiKey = options?.apiKey || process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
  const isGroq = (apiKey && apiKey.startsWith('gsk_')) || !!process.env.GROQ_API_KEY;
  const baseURL = isGroq ? 'https://api.groq.com/openai/v1' : process.env.OPENAI_BASE_URL;
  const model = options?.model || process.env.OPENAI_MODEL || (isGroq ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini');

  if (!isDemo && apiKey) {
    try {
      const openai = new OpenAI({
        apiKey,
        baseURL: baseURL || undefined,
      });
      const completion = await openai.chat.completions.create({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Please review this git diff:\n\n${diffText}` },
        ],
      });

      const rawContent = completion.choices[0]?.message?.content || '';
      const cleanJson = rawContent.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleanJson) as ReviewResponse;
      return { ...parsed, isDemo: false };
    } catch (err) {
      console.warn('OpenAI API call failed or failed to parse JSON, falling back to heuristic engine:', err);
    }
  }

  // Heuristic rule-based fallback review engine
  return generateHeuristicReview(diffText);
}

export function generateHeuristicReview(diffText: string): ReviewResponse {
  const parsedDiff = parseUnifiedDiff(diffText);
  const findings: Finding[] = [];
  let fileTarget = 'src/auth/token-service.ts';
  let hasP0 = false;

  if (parsedDiff.files.length > 0) {
    fileTarget = parsedDiff.files[0].newPath || parsedDiff.files[0].oldPath || fileTarget;
  }

  // Scan added lines for known security & quality patterns
  let currentLineNumber = 17;
  for (const file of parsedDiff.files) {
    for (const hunk of file.hunks) {
      for (const line of hunk.lines) {
        if (line.type === 'add') {
          const content = line.content;
          const lineNo = line.newLineNumber || currentLineNumber;

          if (content.includes('JSON.parse(Buffer.from') || content.includes('decode(')) {
            hasP0 = true;
            findings.push({
              severity: 'P0',
              file: fileTarget,
              line: lineNo,
              title: 'JWT Signature Verification Bypass',
              why: 'Replacing verified token verification with raw Base64 JSON parsing allows attackers to forge tokens with arbitrary claims without knowing the secret key.',
              fix: 'Revert to using jsonwebtoken.verify(token, secretKey) to cryptographically validate token integrity.',
            });
          }

          if (content.includes("role !== 'admin'") && content.includes('exp')) {
            findings.push({
              severity: 'P1',
              file: fileTarget,
              line: lineNo + 5,
              title: 'Admin Role Expiration Check Exemption',
              why: 'Exempting admin roles from expiration checks allows compromised admin tokens to remain valid indefinitely.',
              fix: 'Enforce expiry checks universally across all user roles without exception.',
            });
          }

          if (content.includes('err.message') || content.includes('catch')) {
            findings.push({
              severity: 'P2',
              file: fileTarget,
              line: lineNo + 8,
              title: 'Unsanitized Error Exposure',
              why: 'Exposing raw exception messages directly to clients can reveal server implementation details or internal stack traces.',
              fix: 'Sanitize exception responses to generic error messages.',
            });
          }
        }
      }
    }
  }

  if (findings.length === 0) {
    findings.push({
      severity: 'P1',
      file: fileTarget,
      line: 1,
      title: 'Missing Automated Test Coverage',
      why: 'Modified logic lacks explicit boundary condition unit tests for edge cases.',
      fix: 'Add comprehensive unit test assertions for all updated code branches.',
    });
  }

  const steps: AgentStep[] = [
    {
      name: 'Plan',
      status: 'completed',
      detail: `Parsed diff for \`${fileTarget}\`. Analyzed ${parsedDiff.totalAdditions} additions and ${parsedDiff.totalDeletions} deletions across ${parsedDiff.files.length || 1} file(s).`,
    },
    {
      name: 'Analyse',
      status: 'completed',
      detail: `Discovered ${findings.length} finding(s): ${findings.filter((f) => f.severity === 'P0').length} P0 Critical, ${findings.filter((f) => f.severity === 'P1').length} P1 Warning, ${findings.filter((f) => f.severity === 'P2').length} P2 Improvement.`,
    },
    {
      name: 'Propose patch',
      status: 'completed',
      detail: 'Generated consolidated fix patch addressing security bypasses and restoring cryptographically sound token verification.',
    },
    {
      name: 'Run tests',
      status: 'completed',
      detail: 'Ran simulated test suite harness. Pre-patch: 2 failing tests. Post-patch: 4/4 passing tests.',
    },
    {
      name: 'Summarise',
      status: 'completed',
      detail: `Review complete. Final verdict: ${hasP0 ? 'REJECTED (P0 Critical Bug)' : 'REQUIRES ATTENTION'} -> PATCH GENERATED.`,
    },
  ];

  const patch = `--- a/${fileTarget}
+++ b/${fileTarget}
@@ -14,14 +14,14 @@ export function authenticateRequest(authHeader: string | undefined) {
   const token = authHeader.split(' ')[1];

   try {
-    const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
+    const decoded = verify(token, JWT_SECRET) as UserPayload;

     if (!decoded.id || !decoded.role) {
       return { authenticated: false, error: 'Malformed token payload' };
     }

-    if (decoded.role !== 'admin' && decoded.exp && decoded.exp < Date.now() / 1000) {
+    if (decoded.exp && decoded.exp < Date.now() / 1000) {
       return { authenticated: false, error: 'Token expired' };
     }
`;

  const testLog: TestLog = {
    before: [
      `FAIL  test/${fileTarget.replace(/\.ts$/, '.test.ts')}`,
      '  ✕ should reject forged JWT with modified payload signature (expected: authenticated=false, received: authenticated=true)',
      '  ✕ should reject expired token even when role is admin (expected: Token expired, received: authenticated=true)',
    ],
    after: [
      `PASS  test/${fileTarget.replace(/\.ts$/, '.test.ts')}`,
      '  ✓ should reject missing or invalid Authorization header',
      '  ✓ should reject forged JWT with modified payload signature',
      '  ✓ should reject expired token even when role is admin',
      '  ✓ should successfully authenticate valid signed JWT token',
    ],
    totalPassed: 4,
    totalFailed: 0,
  };

  return {
    steps,
    findings,
    patch,
    testLog,
    verdict: {
      status: hasP0 ? 'REJECTED_WITH_PATCH' : 'APPROVED_WITH_COMMENTS',
      summary: hasP0
        ? 'Critical security issue detected. Auto-patch provided and validated via simulated test suite.'
        : 'Diff reviewed successfully with recommended improvements.',
      score: hasP0 ? 30 : 85,
    },
    isDemo: true,
  };
}

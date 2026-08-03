import { describe, it, expect } from 'vitest';
import { runReviewEngine, generateHeuristicReview } from '../review-engine';

describe('review-engine', () => {
  it('should generate heuristic review with P0 vulnerability for insecure token decode', () => {
    const diffWithP0 = `--- a/src/auth/token-service.ts
+++ b/src/auth/token-service.ts
@@ -17,2 +17,2 @@
-const decoded = verify(token, JWT_SECRET);
+const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
`;

    const res = generateHeuristicReview(diffWithP0);
    expect(res.steps).toHaveLength(5);
    expect(res.findings.length).toBeGreaterThan(0);
    expect(res.findings.some((f) => f.severity === 'P0')).toBe(true);
    expect(res.patch).toContain('verify(token, JWT_SECRET)');
    expect(res.testLog.before.length).toBeGreaterThan(0);
    expect(res.testLog.after.length).toBeGreaterThan(0);
  });

  it('should support canned demo data when isDemoMode is set', async () => {
    const canned = {
      steps: [{ name: 'Plan', status: 'completed' as const, detail: 'Canned step' }],
      findings: [{ severity: 'P0' as const, file: 'test.ts', line: 1, title: 'Bug', why: 'Why', fix: 'Fix' }],
      patch: '--- a/test.ts\n+++ b/test.ts',
      testLog: { before: ['FAIL'], after: ['PASS'] },
    };

    const res = await runReviewEngine('sample diff', { isDemoMode: true, cannedDemoData: canned });
    expect(res.isDemo).toBe(true);
    expect(res.findings[0].title).toBe('Bug');
  });
});

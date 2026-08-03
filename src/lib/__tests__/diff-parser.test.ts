import { describe, it, expect } from 'vitest';
import { parseUnifiedDiff } from '../diff-parser';

describe('diff-parser', () => {
  it('should return empty result for empty string', () => {
    const result = parseUnifiedDiff('');
    expect(result.files).toHaveLength(0);
    expect(result.totalAdditions).toBe(0);
    expect(result.totalDeletions).toBe(0);
  });

  it('should correctly parse unified diff with headers and hunks', () => {
    const sampleDiff = `--- a/src/auth/token-service.ts
+++ b/src/auth/token-service.ts
@@ -14,4 +14,4 @@ export function authenticateRequest() {
-    const decoded = verify(token, JWT_SECRET);
+    const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());`;

    const parsed = parseUnifiedDiff(sampleDiff);
    expect(parsed.files).toHaveLength(1);

    const file = parsed.files[0];
    expect(file.oldPath).toBe('src/auth/token-service.ts');
    expect(file.newPath).toBe('src/auth/token-service.ts');
    expect(file.additions).toBe(1);
    expect(file.deletions).toBe(1);

    const hunk = file.hunks[0];
    expect(hunk.oldStart).toBe(14);
    expect(hunk.newStart).toBe(14);
    expect(hunk.lines).toHaveLength(2);
    expect(hunk.lines[0].type).toBe('delete');
    expect(hunk.lines[1].type).toBe('add');
  });

  it('should track additions and deletions accurately', () => {
    const multiDiff = `--- a/file1.ts
+++ b/file1.ts
@@ -1,3 +1,5 @@
 context
+added line 1
+added line 2
-deleted line 1
 context
`;
    const parsed = parseUnifiedDiff(multiDiff);
    expect(parsed.totalAdditions).toBe(2);
    expect(parsed.totalDeletions).toBe(1);
  });
});

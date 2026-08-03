import { describe, it, expect } from 'vitest';
import { applyPatch } from '../patch-applier';

describe('patch-applier', () => {
  it('should return failure for invalid diff', () => {
    const res = applyPatch('original content', 'not a valid patch');
    expect(res.success).toBe(false);
    expect(res.appliedHunks).toBe(0);
  });

  it('should successfully apply a simple patch replacement', () => {
    const original = `function foo() {\n  const secret = 'vulnerable';\n  return secret;\n}`;
    const diff = `--- a/foo.js
+++ b/foo.js
@@ -1,4 +1,4 @@
  function foo() {
-  const secret = 'vulnerable';
+  const secret = process.env.SECRET;
   return secret;
- }
+ }`;

    const res = applyPatch(original, diff);
    expect(res.success).toBe(true);
    expect(res.appliedHunks).toBe(1);
    expect(res.patchedContent).toContain("const secret = process.env.SECRET;");
    expect(res.patchedContent).not.toContain("const secret = 'vulnerable';");
  });
});

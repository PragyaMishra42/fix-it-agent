import { parseUnifiedDiff, FileDiff } from './diff-parser';

export interface PatchResult {
  success: boolean;
  patchedContent: string;
  appliedHunks: number;
  totalHunks: number;
  error?: string;
}

export function applyPatch(originalContent: string, unifiedDiff: string): PatchResult {
  const parsed = parseUnifiedDiff(unifiedDiff);
  if (parsed.files.length === 0) {
    return {
      success: false,
      patchedContent: originalContent,
      appliedHunks: 0,
      totalHunks: 0,
      error: 'No valid file diff hunks found in patch string',
    };
  }

  let contentLines = originalContent.split(/\r?\n/);
  const fileDiff = parsed.files[0];
  let appliedHunks = 0;

  for (const hunk of fileDiff.hunks) {
    // Collect expected deletion/context lines from hunk to find match in original content
    const matchLines = hunk.lines
      .filter((l) => l.type === 'delete' || l.type === 'context')
      .map((l) => l.content.trim());

    if (matchLines.length === 0) continue;

    // Search for match starting near oldStart
    const searchStartIndex = Math.max(0, hunk.oldStart - 1);
    let matchIndex = -1;

    // Match attempt scanning content lines
    for (let offset = 0; offset < contentLines.length; offset++) {
      const idx = (searchStartIndex + offset) % contentLines.length;
      let matched = true;
      for (let m = 0; m < matchLines.length; m++) {
        if (idx + m >= contentLines.length || contentLines[idx + m].trim() !== matchLines[m]) {
          matched = false;
          break;
        }
      }
      if (matched) {
        matchIndex = idx;
        break;
      }
    }

    if (matchIndex !== -1) {
      const newHunkLines: string[] = [];
      for (const line of hunk.lines) {
        if (line.type === 'add' || line.type === 'context') {
          newHunkLines.push(line.content);
        }
      }

      contentLines.splice(matchIndex, matchLines.length, ...newHunkLines);
      appliedHunks++;
    }
  }

  const success = appliedHunks > 0;
  return {
    success,
    patchedContent: contentLines.join('\n'),
    appliedHunks,
    totalHunks: fileDiff.hunks.length,
    error: success ? undefined : 'Failed to match hunk context lines against original source',
  };
}

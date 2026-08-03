'use client';

import React, { useState } from 'react';
import { FileDiff, Copy, Check, Download } from 'lucide-react';

interface PatchViewerProps {
  patch: string;
}

export const PatchViewer: React.FC<PatchViewerProps> = ({ patch }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(patch);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([patch], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fix-it-security.patch';
    link.click();
    URL.revokeObjectURL(url);
  };

  const lines = patch ? patch.split(/\r?\n/) : [];

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-800 mb-4">
        <div className="flex items-center gap-2">
          <FileDiff className="h-4 w-4 text-emerald-400" />
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-200">
              Proposed Security Patch
            </h3>
            <p className="text-xs text-gray-400">Unified Git Diff ready to apply via `git apply`</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            type="button"
            className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors flex items-center gap-1.5 border border-gray-700"
          >
            <Download className="h-3.5 w-3.5" />
            Download .patch
          </button>

          <button
            onClick={handleCopy}
            type="button"
            className="text-xs px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 transition-colors flex items-center gap-1.5 font-medium"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Patch Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Patch Diff</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Container */}
      <div className="bg-[#090d16] border border-gray-800 rounded-lg p-4 font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
        {lines.map((line, i) => {
          let lineStyle = 'text-gray-400';
          if (line.startsWith('+') && !line.startsWith('+++')) {
            lineStyle = 'bg-emerald-950/40 text-emerald-300 border-l-2 border-emerald-500 pl-2';
          } else if (line.startsWith('-') && !line.startsWith('---')) {
            lineStyle = 'bg-rose-950/40 text-rose-300 border-l-2 border-rose-500 pl-2';
          } else if (line.startsWith('@@')) {
            lineStyle = 'text-cyan-400 font-bold bg-cyan-950/30 py-0.5 px-2 my-1 rounded';
          } else if (line.startsWith('---') || line.startsWith('+++')) {
            lineStyle = 'text-purple-400 font-bold';
          }

          return (
            <div key={i} className={`whitespace-pre ${lineStyle}`}>
              {line || ' '}
            </div>
          );
        })}
      </div>
    </div>
  );
};

'use client';

import React, { useState } from 'react';
import { Terminal, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { TestLog } from '@/lib/review-engine';

interface TestLogViewerProps {
  testLog: TestLog;
}

export const TestLogViewer: React.FC<TestLogViewerProps> = ({ testLog }) => {
  const [activeTab, setActiveTab] = useState<'comparison' | 'before' | 'after'>('comparison');

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-800 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-200">
              Simulated Test Execution Harness
            </h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Heuristic test suite verification (Fail → Pass validation)
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-lg border border-gray-800 text-xs">
          <button
            onClick={() => setActiveTab('comparison')}
            type="button"
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'comparison' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Fail → Pass Diff
          </button>
          <button
            onClick={() => setActiveTab('before')}
            type="button"
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'before' ? 'bg-rose-950 text-rose-300' : 'text-rose-400 hover:text-rose-300'
            }`}
          >
            Pre-Patch Fail ({testLog.before.length})
          </button>
          <button
            onClick={() => setActiveTab('after')}
            type="button"
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeTab === 'after' ? 'bg-emerald-950 text-emerald-300' : 'text-emerald-400 hover:text-emerald-300'
            }`}
          >
            Post-Patch Pass ({testLog.after.length})
          </button>
        </div>
      </div>

      {/* Terminal View */}
      <div className="bg-[#090d16] border border-gray-800 rounded-lg p-4 font-mono text-xs overflow-x-auto space-y-4">
        {activeTab === 'comparison' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pre-patch column */}
            <div className="p-3 rounded bg-rose-950/20 border border-rose-900/40">
              <div className="flex items-center gap-1.5 text-rose-400 font-bold mb-2 pb-2 border-b border-rose-900/30">
                <XCircle className="h-4 w-4" />
                <span>BEFORE PATCH (2 Failures)</span>
              </div>
              <div className="space-y-1.5 leading-relaxed">
                {testLog.before.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('FAIL')
                        ? 'text-rose-400 font-bold'
                        : line.includes('✕')
                        ? 'text-rose-300 pl-2'
                        : 'text-gray-400'
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>

            {/* Post-patch column */}
            <div className="p-3 rounded bg-emerald-950/20 border border-emerald-900/40">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold mb-2 pb-2 border-b border-emerald-900/30">
                <CheckCircle2 className="h-4 w-4" />
                <span>AFTER PATCH (All Green)</span>
              </div>
              <div className="space-y-1.5 leading-relaxed">
                {testLog.after.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('PASS')
                        ? 'text-emerald-400 font-bold'
                        : line.includes('✓')
                        ? 'text-emerald-300 pl-2'
                        : 'text-gray-400'
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'before' && (
          <div className="text-rose-300 space-y-1">
            {testLog.before.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        )}

        {activeTab === 'after' && (
          <div className="text-emerald-300 space-y-1">
            {testLog.after.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 text-[11px] text-gray-500 italic flex items-center gap-1">
        <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
        Note: Verification uses simulated heuristic static analysis safe for Vercel serverless execution.
      </div>
    </div>
  );
};

'use client';

import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, Info, CheckCircle2, FileCode } from 'lucide-react';
import { Finding } from '@/lib/review-engine';

interface FindingsListProps {
  findings: Finding[];
}

export const FindingsList: React.FC<FindingsListProps> = ({ findings }) => {
  const [filter, setFilter] = useState<'ALL' | 'P0' | 'P1' | 'P2'>('ALL');

  const p0Count = findings.filter((f) => f.severity === 'P0').length;
  const p1Count = findings.filter((f) => f.severity === 'P1').length;
  const p2Count = findings.filter((f) => f.severity === 'P2').length;

  const filteredFindings = findings.filter((f) => filter === 'ALL' || f.severity === filter);

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-xl">
      {/* Header & Filter tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-800 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-200">
              Audit Findings ({findings.length})
            </h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">Categorized by severity and file location</p>
        </div>

        {/* Severity Tabs */}
        <div className="flex items-center gap-1.5 bg-gray-900 p-1 rounded-lg border border-gray-800 text-xs">
          <button
            onClick={() => setFilter('ALL')}
            type="button"
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              filter === 'ALL' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            All ({findings.length})
          </button>
          <button
            onClick={() => setFilter('P0')}
            type="button"
            className={`px-2.5 py-1 rounded font-medium transition-colors flex items-center gap-1 ${
              filter === 'P0' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'text-rose-400 hover:text-rose-300'
            }`}
          >
            P0 ({p0Count})
          </button>
          <button
            onClick={() => setFilter('P1')}
            type="button"
            className={`px-2.5 py-1 rounded font-medium transition-colors flex items-center gap-1 ${
              filter === 'P1' ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'text-amber-400 hover:text-amber-300'
            }`}
          >
            P1 ({p1Count})
          </button>
          <button
            onClick={() => setFilter('P2')}
            type="button"
            className={`px-2.5 py-1 rounded font-medium transition-colors flex items-center gap-1 ${
              filter === 'P2' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-cyan-400 hover:text-cyan-300'
            }`}
          >
            P2 ({p2Count})
          </button>
        </div>
      </div>

      {/* Findings List */}
      {filteredFindings.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-xs font-mono">
          No findings matching the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFindings.map((finding, idx) => {
            const isP0 = finding.severity === 'P0';
            const isP1 = finding.severity === 'P1';

            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border transition-all ${
                  isP0
                    ? 'bg-rose-950/20 border-rose-900/60 shadow-lg shadow-rose-950/30'
                    : isP1
                    ? 'bg-amber-950/20 border-amber-900/50'
                    : 'bg-cyan-950/10 border-cyan-900/40'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded font-mono font-bold uppercase ${
                        isP0
                          ? 'bg-rose-900 text-rose-200 border border-rose-700'
                          : isP1
                          ? 'bg-amber-900 text-amber-200 border border-amber-700'
                          : 'bg-cyan-900 text-cyan-200 border border-cyan-700'
                      }`}
                    >
                      {finding.severity}
                    </span>
                    <h4 className="font-semibold text-sm text-gray-100">{finding.title}</h4>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-gray-400 font-mono bg-black/40 px-2.5 py-1 rounded border border-gray-800">
                    <FileCode className="h-3.5 w-3.5 text-cyan-400" />
                    <span>
                      {finding.file}:{finding.line}
                    </span>
                  </div>
                </div>

                {/* Why Explanation */}
                <div className="mt-3 bg-black/30 p-3 rounded-lg border border-gray-800">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-400 block mb-1">
                    Plain Reason (Why it is a bug)
                  </span>
                  <p className="text-xs text-gray-300 leading-relaxed">{finding.why}</p>
                </div>

                {/* Suggested Fix */}
                <div className="mt-3 bg-black/40 p-3 rounded-lg border border-gray-800">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                    Suggested Fix
                  </span>
                  <pre className="text-xs text-emerald-300 font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed">
                    {finding.fix}
                  </pre>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

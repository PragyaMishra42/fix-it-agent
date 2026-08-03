'use client';

import React from 'react';
import { CheckCircle2, Loader2, Circle, AlertTriangle, Terminal } from 'lucide-react';
import { AgentStep } from '@/lib/review-engine';

interface AgentLogStreamProps {
  steps: AgentStep[];
  isAnalyzing: boolean;
}

export const AgentLogStream: React.FC<AgentLogStreamProps> = ({ steps, isAnalyzing }) => {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-xl">
      <div className="flex items-center justify-between pb-4 border-b border-gray-800 mb-4">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-200">
            Live Agent Execution Log
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {isAnalyzing && (
            <span className="flex items-center gap-1.5 text-xs text-cyan-400 bg-cyan-950/60 px-2.5 py-1 rounded-full border border-cyan-800">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Streaming Agent Reasoning...</span>
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step, idx) => {
          const isDone = step.status === 'completed';
          const isCurrent = step.status === 'in_progress';
          const isPending = step.status === 'pending';

          return (
            <div
              key={idx}
              className={`p-3.5 rounded-lg border transition-all ${
                isDone
                  ? 'bg-emerald-950/20 border-emerald-900/50 text-gray-200'
                  : isCurrent
                  ? 'bg-cyan-950/30 border-cyan-700 text-white glow-cyan'
                  : 'bg-gray-900/40 border-gray-800/80 text-gray-500'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : isCurrent ? (
                    <Loader2 className="h-5 w-5 text-cyan-400 animate-spin" />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-600" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold tracking-wide uppercase text-gray-200">
                      Step {idx + 1}: {step.name}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase ${
                        isDone
                          ? 'bg-emerald-900/50 text-emerald-300'
                          : isCurrent
                          ? 'bg-cyan-900/60 text-cyan-300'
                          : 'bg-gray-800 text-gray-500'
                      }`}
                    >
                      {step.status}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-gray-300 font-mono leading-relaxed break-words">
                    {step.detail}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

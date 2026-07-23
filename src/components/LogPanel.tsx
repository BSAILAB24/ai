import React from 'react';
import { TrainingLogEntry } from '../types';
import { Calculator, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

interface LogPanelProps {
  logs: TrainingLogEntry[];
  onClearLogs: () => void;
}

export const LogPanel: React.FC<LogPanelProps> = ({ logs, onClearLogs }) => {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-indigo-600" />
          <h3 className="font-bold text-sm text-slate-800">실시간 가중치 수정 과정 기록 (최근 {logs.length}개)</h3>
        </div>
        {logs.length > 0 && (
          <button
            type="button"
            onClick={onClearLogs}
            className="text-[11px] text-slate-400 hover:text-slate-600 underline"
          >
            기록 지우기
          </button>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          '1회 반복' 또는 '자동 학습'을 실행하면 오분류점에 대한 가중치 수정 과정이 여기에 표시됩니다.
        </div>
      ) : (
        <div className="max-h-52 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
          {logs.slice(-10).reverse().map((log) => (
            <div
              key={log.id}
              className="p-3 bg-slate-50 rounded-xl border border-slate-200 hover:bg-slate-100/80 transition-colors space-y-1.5"
            >
              <div className="flex items-center justify-between text-[11px] font-sans">
                <span className="font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                  Step #{log.step}
                </span>
                <span className="flex items-center gap-1 text-red-600 font-bold">
                  <AlertCircle className="w-3 h-3" />
                  점 ({log.point.x}, {log.point.y}) 오분류 발생 [실제: {log.target > 0 ? '+1' : '-1'}, 예측: {log.prediction > 0 ? '+1' : '-1'}]
                </span>
              </div>

              {/* Weight modification math breakdown */}
              <div className="grid grid-cols-3 gap-2 text-[11px] bg-white p-2 rounded-lg border border-slate-200 text-slate-800">
                <div>
                  <span className="text-slate-400">Δw₁ = </span>
                  <span className="font-bold">{log.deltaW1 >= 0 ? `+${log.deltaW1}` : log.deltaW1}</span>
                  <div className="text-[10px] text-slate-500">
                    w₁: {log.oldWeights.w1} <ArrowRight className="inline w-2.5 h-2.5" /> {log.newWeights.w1}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400">Δw₂ = </span>
                  <span className="font-bold">{log.deltaW2 >= 0 ? `+${log.deltaW2}` : log.deltaW2}</span>
                  <div className="text-[10px] text-slate-500">
                    w₂: {log.oldWeights.w2} <ArrowRight className="inline w-2.5 h-2.5" /> {log.newWeights.w2}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400">Δb = </span>
                  <span className="font-bold">{log.deltaB >= 0 ? `+${log.deltaB}` : log.deltaB}</span>
                  <div className="text-[10px] text-slate-500">
                    b: {log.oldWeights.b} <ArrowRight className="inline w-2.5 h-2.5" /> {log.newWeights.b}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { PerceptronWeights } from '../types';
import { CheckCircle2, AlertTriangle, Activity, Target } from 'lucide-react';

interface StatusCardProps {
  weights: PerceptronWeights;
  stepCount: number;
  totalPoints: number;
  errorCount: number;
  accuracy: number;
  isCompleted: boolean;
}

export const StatusCard: React.FC<StatusCardProps> = ({
  weights,
  stepCount,
  totalPoints,
  errorCount,
  accuracy,
  isCompleted,
}) => {
  // Format math equation string
  const formatCoeff = (val: number, varName: string, isFirst = false) => {
    if (val === 0) return '';
    const sign = val < 0 ? '− ' : isFirst ? '' : '+ ';
    const absVal = Math.abs(val).toFixed(2);
    return `${sign}${absVal}${varName} `;
  };

  const eqW1 = formatCoeff(weights.w1, 'x₁', true);
  const eqW2 = formatCoeff(weights.w2, 'x₂');
  const eqB = weights.b < 0 ? `− ${Math.abs(weights.b).toFixed(2)}` : `+ ${weights.b.toFixed(2)}`;

  const equationStr = `${eqW1}${eqW2}${eqB} = 0`;

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
      {/* Top Header & Learning Status Badge */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-600" />
          <h2 className="font-extrabold text-base text-slate-800">퍼셉트론 학습 현황</h2>
        </div>

        {totalPoints === 0 ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
            점 필요
          </span>
        ) : isCompleted ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 animate-pulse">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            100% 분류 완료! 🎉
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            오분류 {errorCount}개 존재
          </span>
        )}
      </div>

      {/* Decision Boundary Line Equation Display */}
      <div className="bg-slate-900 text-white rounded-xl p-3.5 text-center shadow-inner space-y-1">
        <p className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
          결정 경계 직선 방정식 (Decision Boundary)
        </p>
        <p className="font-mono text-base sm:text-lg font-bold text-indigo-300 tracking-wide">
          {equationStr}
        </p>
      </div>

      {/* Grid Metrics: w1, w2, b, Steps, Misclassified */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
        {/* w1 */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center">
          <p className="text-[11px] text-slate-500 font-bold">가중치 w₁</p>
          <p className="font-mono font-extrabold text-base text-slate-900 mt-0.5">
            {weights.w1.toFixed(2)}
          </p>
        </div>

        {/* w2 */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center">
          <p className="text-[11px] text-slate-500 font-bold">가중치 w₂</p>
          <p className="font-mono font-extrabold text-base text-slate-900 mt-0.5">
            {weights.w2.toFixed(2)}
          </p>
        </div>

        {/* bias */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center">
          <p className="text-[11px] text-slate-500 font-bold">편향 b</p>
          <p className="font-mono font-extrabold text-base text-slate-900 mt-0.5">
            {weights.b.toFixed(2)}
          </p>
        </div>

        {/* Step / Epoch */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center">
          <p className="text-[11px] text-slate-500 font-bold">반복 횟수</p>
          <p className="font-mono font-extrabold text-base text-indigo-600 mt-0.5">
            {stepCount}회
          </p>
        </div>

        {/* Misclassified / Accuracy */}
        <div
          className={`col-span-2 sm:col-span-1 border rounded-xl p-2.5 text-center ${
            errorCount === 0 && totalPoints > 0
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <p className="text-[11px] font-bold opacity-80">오분류 / 정확도</p>
          <p className="font-mono font-extrabold text-base mt-0.5">
            {errorCount}개 <span className="text-xs font-normal">({accuracy}%)</span>
          </p>
        </div>
      </div>
    </div>
  );
};

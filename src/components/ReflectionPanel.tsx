import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Lightbulb, PlayCircle, Sparkles } from 'lucide-react';
import { PresetType } from '../types';

interface ReflectionPanelProps {
  onLoadPreset: (preset: PresetType) => void;
  onChangeLearningRate: (rate: number) => void;
}

export const ReflectionPanel: React.FC<ReflectionPanelProps> = ({
  onLoadPreset,
  onChangeLearningRate,
}) => {
  const [openQ1, setOpenQ1] = useState(false);
  const [openQ2, setOpenQ2] = useState(false);

  return (
    <div className="w-full bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-800 space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <div className="p-1.5 bg-indigo-500/20 rounded-lg text-indigo-400">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-extrabold text-base text-white">생각해보기 (학습 탐구 과제)</h2>
          <p className="text-xs text-slate-400">시뮬레이션을 직접 조작하며 질문의 답을 스스로 찾아보세요!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Question 1 Card */}
        <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80 hover:border-slate-600 transition-all space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <span className="inline-block text-[10px] font-extrabold tracking-wider uppercase px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded">
                질문 Q1
              </span>
              <h3 className="font-bold text-sm text-slate-100 leading-snug">
                학습률을 크게 하면 더 빨리 정확해지나요?
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpenQ1(!openQ1)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              {openQ1 ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {/* Collapsible Hint / Try Guide */}
          {openQ1 && (
            <div className="pt-2 border-t border-slate-700 text-xs text-slate-300 space-y-2 animate-fadeIn">
              <p className="leading-relaxed">
                💡 <strong className="text-amber-300">실험해보기:</strong> 학습률(η)을 <strong className="text-white">1.0</strong>으로 설정하고 학습을 돌려본 뒤, <strong className="text-white">0.05</strong>로 설정했을 때와 비교해보세요!
              </p>
              <div className="p-2.5 bg-slate-900/80 rounded-lg text-[11px] text-slate-300 space-y-1 border border-slate-700">
                <p>• 학습률이 너무 크면 결정 경계선이 크게 진동하며 정답을 지나칠 수 있습니다.</p>
                <p>• 학습률이 너무 작으면 가중치가 미세하게 변해 수렴하는 데 오랜 시간이 걸립니다.</p>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onChangeLearningRate(1.0)}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] font-bold transition-colors"
                >
                  학습률 1.0 (큰 값) 설정
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLearningRate(0.05)}
                  className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-[11px] font-bold transition-colors"
                >
                  학습률 0.05 (작은 값) 설정
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Question 2 Card */}
        <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80 hover:border-slate-600 transition-all space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <span className="inline-block text-[10px] font-extrabold tracking-wider uppercase px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded">
                질문 Q2
              </span>
              <h3 className="font-bold text-sm text-slate-100 leading-snug">
                아무리 반복해도 경계가 정해지지 않는 점 배치를 만들어 보세요.
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpenQ2(!openQ2)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              {openQ2 ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {/* Collapsible Hint / Try Guide */}
          {openQ2 && (
            <div className="pt-2 border-t border-slate-700 text-xs text-slate-300 space-y-2 animate-fadeIn">
              <p className="leading-relaxed">
                💡 <strong className="text-amber-300">탐구 힌트:</strong> 4개의 점을 서로 대각선 방향으로 엇갈리게 배치해보세요! 하나의 직선만으로 두 색깔을 완전히 나눌 수 있을까요?
              </p>
              <div className="p-2.5 bg-slate-900/80 rounded-lg text-[11px] text-slate-300 space-y-1 border border-slate-700">
                <p>• 퍼셉트론은 오직 <strong className="text-white">'하나의 직선(선형 경계)'</strong>만을 만들어낼 수 있습니다.</p>
                <p>• 대각선으로 엇갈린 배치에서는 아무리 학습을 반복해도 오분류가 계속 발생합니다!</p>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onLoadPreset('xor_impossible')}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  XOR 테스트 데이터셋 바로 배치하기
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

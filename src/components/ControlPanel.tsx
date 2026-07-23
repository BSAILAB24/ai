import React from 'react';
import { PresetType } from '../types';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Trash2,
  PlusCircle,
  MinusCircle,
  Sliders,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

interface ControlPanelProps {
  selectedClass: 1 | -1;
  onSelectClass: (c: 1 | -1) => void;
  learningRate: number;
  onChangeLearningRate: (rate: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: () => void;
  onResetWeights: () => void;
  onClearPoints: () => void;
  onLoadPreset: (preset: PresetType) => void;
  playSpeed: number;
  onChangePlaySpeed: (speed: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  selectedClass,
  onSelectClass,
  learningRate,
  onChangeLearningRate,
  isPlaying,
  onTogglePlay,
  onStep,
  onResetWeights,
  onClearPoints,
  onLoadPreset,
  playSpeed,
  onChangePlaySpeed,
}) => {
  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-5">
      {/* 1. Point Class Toggle Button */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
            1. 추가할 점의 클래스 (클릭 시 생성)
          </span>
          <span className="text-[11px] font-normal text-slate-500">선택된 클래스가 찍힙니다</span>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelectClass(1)}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 font-bold text-sm transition-all duration-150 ${
              selectedClass === 1
                ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm ring-2 ring-blue-500/20'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PlusCircle className="w-4 h-4 text-blue-600" />
            <span>파란 점 (클래스 +1)</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectClass(-1)}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 font-bold text-sm transition-all duration-150 ${
              selectedClass === -1
                ? 'bg-red-50 border-red-500 text-red-700 shadow-sm ring-2 ring-red-500/20'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MinusCircle className="w-4 h-4 text-red-500" />
            <span>빨간 점 (클래스 -1)</span>
          </button>
        </div>
      </div>

      {/* 2. Learning Rate Slider */}
      <div className="space-y-2 pt-1 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-indigo-600" />
            2. 학습률 설정 (Learning Rate η)
          </label>
          <div className="flex items-center gap-1">
            <span className="font-mono font-extrabold text-sm text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
              η = {learningRate.toFixed(2)}
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              {learningRate >= 0.5 ? '(매우 큼)' : learningRate >= 0.1 ? '(적정)' : '(미세)'}
            </span>
          </div>
        </div>

        <input
          type="range"
          min={0.01}
          max={1.0}
          step={0.01}
          value={learningRate}
          onChange={(e) => onChangeLearningRate(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />

        <div className="flex justify-between text-[10px] text-slate-400 font-mono px-0.5">
          <span>0.01 (천천히 수정)</span>
          <span>0.50</span>
          <span>1.00 (과격하게 수정)</span>
        </div>
      </div>

      {/* 3. Execution Control Buttons */}
      <div className="space-y-2 pt-1 border-t border-slate-100">
        <label className="text-xs font-bold text-slate-700 block">
          3. 학습 실행 조작
        </label>

        <div className="grid grid-cols-2 gap-2">
          {/* Step 1 button */}
          <button
            type="button"
            onClick={onStep}
            disabled={isPlaying}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl border border-indigo-200 transition-colors disabled:opacity-50"
          >
            <SkipForward className="w-4 h-4" />
            <span>1회 반복 (Step)</span>
          </button>

          {/* Auto Play / Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-3 font-bold text-xs rounded-xl transition-all ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-md'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>일시정지</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>자동 학습 실행</span>
              </>
            )}
          </button>
        </div>

        {/* Speed & Utility controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <span>속도:</span>
            {[300, 150, 50].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangePlaySpeed(s)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  playSpeed === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s === 300 ? '1x' : s === 150 ? '2x' : '4x'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onResetWeights}
              title="가중치를 랜덤으로 다시 생성합니다"
              className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              가중치 초기화
            </button>

            <button
              type="button"
              onClick={onClearPoints}
              title="모든 점을 지웁니다"
              className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 rounded-lg text-[11px] font-bold transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              전체 지우기
            </button>
          </div>
        </div>
      </div>

      {/* 4. Preset Datasets */}
      <div className="space-y-2 pt-1 border-t border-slate-100">
        <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            4. 샘플 데이터셋 예제
          </span>
          <span className="text-[10px] text-slate-400">클릭 시 자동 배치</span>
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => onLoadPreset('separable_easy')}
            className="py-1.5 px-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg text-[11px] font-semibold text-slate-700 hover:text-blue-700 text-center transition-all"
          >
            선형 분리 (쉬움)
          </button>
          <button
            type="button"
            onClick={() => onLoadPreset('separable_diagonal')}
            className="py-1.5 px-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg text-[11px] font-semibold text-slate-700 hover:text-blue-700 text-center transition-all"
          >
            대각선 분리
          </button>
          <button
            type="button"
            onClick={() => onLoadPreset('xor_impossible')}
            className="py-1.5 px-2 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-lg text-[11px] font-bold text-amber-800 text-center transition-all"
          >
            XOR 형태 (Q2용)
          </button>
          <button
            type="button"
            onClick={() => onLoadPreset('random_clusters')}
            className="py-1.5 px-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg text-[11px] font-semibold text-slate-700 hover:text-blue-700 text-center transition-all"
          >
            랜덤 클러스터
          </button>
        </div>
      </div>
    </div>
  );
};

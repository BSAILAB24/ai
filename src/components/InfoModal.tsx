import React from 'react';
import { X, BookOpen, CheckCircle, ArrowRight, Lightbulb } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg text-slate-800">퍼셉트론 시뮬레이터 사용 안내</h2>
              <p className="text-xs text-slate-500">고등학교 정보(인공지능) 학습 가이드</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
          <div className="p-3 bg-indigo-50/80 rounded-xl border border-indigo-100 text-indigo-900 font-medium space-y-1">
            <p className="font-bold text-indigo-950 flex items-center gap-1">
              <Lightbulb className="w-4 h-4 text-indigo-600" /> 핵심 개념
            </p>
            <p>
              인공지능의 가장 기초가 되는 <strong>퍼셉트론(Perceptron)</strong>은 데이터의 분류 기준이 되는 <strong>직선 방정식($w_1 x_1 + w_2 x_2 + b = 0$)</strong>의 가중치($w_1, w_2$)와 편향($b$)을 오차에 따라 조금씩 수정해나가는 기계학습 모델입니다.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-slate-800 text-sm">💡 어떻게 조작하나요?</h3>
            <ul className="space-y-1.5 pl-1">
              <li className="flex items-start gap-2">
                <span className="font-bold text-indigo-600">1.</span>
                <span><strong>점 찍기:</strong> 좌측 조작반에서 클래스(+1 파랑 / -1 빨강)를 선택 후 좌표평면을 클릭하여 데이터 점을 생성합니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-indigo-600">2.</span>
                <span><strong>학습 실행:</strong> '1회 반복' 버튼을 누르면 오분류된 점 하나에 대해 가중치를 수정합니다. '자동 학습'을 통해 경계선이 움직이는 과정을 관찰해보세요.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-bold text-indigo-600">3.</span>
                <span><strong>학습률(η) 조절:</strong> 슬라이더를 통해 학습률을 바꾸며 경계선의 변화 폭이 어떻게 달라지는지 확인해보세요.</span>
              </li>
            </ul>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h3 className="font-bold text-slate-800 text-sm">📐 가중치 수정 공식 (Weight Update Rule)</h3>
            <div className="p-3 bg-slate-900 text-slate-100 font-mono rounded-xl space-y-1 text-[11px]">
              <p className="text-amber-300">// 오분류가 일어났을 때만 아래 공식 적용</p>
              <p>w₁ ← w₁ + η · (실제값 y) · x₁</p>
              <p>w₂ ← w₂ + η · (실제값 y) · x₂</p>
              <p>b  ← b  + η · (실제값 y)</p>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
          >
            시뮬레이션 시작하기
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DataPoint, PerceptronWeights, TrainingLogEntry, PresetType } from './types';
import {
  evaluatePoints,
  trainOneStep,
  getRandomWeights,
  getPresetPoints,
} from './utils/perceptron';

import { CoordinateCanvas } from './components/CoordinateCanvas';
import { ControlPanel } from './components/ControlPanel';
import { StatusCard } from './components/StatusCard';
import { LogPanel } from './components/LogPanel';
import { ReflectionPanel } from './components/ReflectionPanel';
import { InfoModal } from './components/InfoModal';

import {
  Brain,
  HelpCircle,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';

export default function App() {
  // 1. Core State
  const [points, setPoints] = useState<DataPoint[]>(() => getPresetPoints('separable_easy'));
  const [weights, setWeights] = useState<PerceptronWeights>(() => ({ w1: 0.2, w2: -0.5, b: 0.1 }));
  const [selectedClass, setSelectedClass] = useState<1 | -1>(1);
  const [learningRate, setLearningRate] = useState<number>(0.1);
  const [stepCount, setStepCount] = useState<number>(0);

  // Auto-play state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(150);

  // History & Visual aids
  const [logs, setLogs] = useState<TrainingLogEntry[]>([]);
  const [activeUpdatedPointId, setActiveUpdatedPointId] = useState<string | null>(null);
  const [showVector, setShowVector] = useState<boolean>(true);
  const [showBackgroundRegion, setShowBackgroundRegion] = useState<boolean>(true);

  // Modal & Audio
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Web Audio Synth for interactive feedback
  const playSound = useCallback(
    (type: 'step' | 'complete' | 'add') => {
      if (!soundEnabled) return;
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;

        if (type === 'step') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
          osc.start(now);
          osc.stop(now + 0.08);
        } else if (type === 'complete') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now); // C5
          osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
          osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.35);
          osc.start(now);
          osc.stop(now + 0.35);
        } else if (type === 'add') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
          osc.start(now);
          osc.stop(now + 0.05);
        }
      } catch {
        // Fallback silently if audio context restricted
      }
    },
    [soundEnabled]
  );

  // Evaluate current accuracy and misclassifications
  const evaluation = evaluatePoints(points, weights);
  const isCompleted = evaluation.total > 0 && evaluation.errors === 0;

  // Single step training execution
  const executeStep = useCallback(() => {
    if (points.length === 0) return false;

    const { newWeights, logEntry, updatedPointId } = trainOneStep(
      points,
      weights,
      learningRate,
      stepCount + 1
    );

    if (logEntry) {
      setWeights(newWeights);
      setStepCount((prev) => prev + 1);
      setActiveUpdatedPointId(updatedPointId);
      setLogs((prev) => [...prev, logEntry]);
      playSound('step');

      // Check if this step made it 100% complete
      const nextEval = evaluatePoints(points, newWeights);
      if (nextEval.errors === 0) {
        playSound('complete');
      }

      return true; // Made a weight change
    } else {
      // No change needed (100% correct)
      setIsPlaying(false);
      return false;
    }
  }, [points, weights, learningRate, stepCount, playSound]);

  // Auto-play loop
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isPlaying) {
      timer = setInterval(() => {
        const changed = executeStep();
        if (!changed) {
          setIsPlaying(false);
        }
      }, playSpeed);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, playSpeed, executeStep]);

  // Handlers
  const handleAddPoint = (x: number, y: number) => {
    const newPt: DataPoint = {
      id: `p-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      x,
      y,
      label: selectedClass,
    };
    setPoints((prev) => [...prev, newPt]);
    playSound('add');
  };

  const handleMovePoint = (id: string, x: number, y: number) => {
    setPoints((prev) =>
      prev.map((p) => (p.id === id ? { ...p, x, y } : p))
    );
  };

  const handleDeletePoint = (id: string) => {
    setPoints((prev) => prev.filter((p) => p.id !== id));
  };

  const handleResetWeights = () => {
    setWeights(getRandomWeights());
    setStepCount(0);
    setLogs([]);
    setActiveUpdatedPointId(null);
    setIsPlaying(false);
  };

  const handleClearPoints = () => {
    setPoints([]);
    setStepCount(0);
    setLogs([]);
    setActiveUpdatedPointId(null);
    setIsPlaying(false);
  };

  const handleLoadPreset = (preset: PresetType) => {
    setPoints(getPresetPoints(preset));
    setStepCount(0);
    setLogs([]);
    setActiveUpdatedPointId(null);
    setIsPlaying(false);
    playSound('add');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col justify-between selection:bg-indigo-500 selection:text-white">
      {/* Header Bar */}
      <header className="bg-slate-900 text-white shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-xl shadow-inner text-white">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-black text-lg sm:text-xl tracking-tight leading-none text-white">
                인공지능 퍼셉트론 시뮬레이터
              </h1>
              <p className="text-[11px] text-slate-400 mt-1 font-medium">
                고등학교 정보 · 분류 알고리즘 및 가중치 학습 탐구
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle Audio */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? '음성 효과 끄기' : '음성 효과 켜기'}
              className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-xs flex items-center gap-1.5"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>

            {/* View Guide Modal Button */}
            <button
              onClick={() => setIsInfoOpen(true)}
              className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>사용 방법</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
      <main className="max-w-7xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 flex-1 space-y-4 sm:space-y-6">
        {/* Top Status & Metrics Card */}
        <StatusCard
          weights={weights}
          stepCount={stepCount}
          totalPoints={points.length}
          errorCount={evaluation.errors}
          accuracy={evaluation.accuracy}
          isCompleted={isCompleted}
        />

        {/* 2-Column Responsive Layout: Left Canvas / Right Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Left Column: Interactive Coordinate Canvas */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                좌표평면 시각화
              </span>

              {/* Toggles for region and vector */}
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900">
                  <input
                    type="checkbox"
                    checked={showBackgroundRegion}
                    onChange={(e) => setShowBackgroundRegion(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  영역 색상
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900">
                  <input
                    type="checkbox"
                    checked={showVector}
                    onChange={(e) => setShowVector(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  가중치 벡터 (w⃗)
                </label>
              </div>
            </div>

            <CoordinateCanvas
              points={points}
              weights={weights}
              selectedClass={selectedClass}
              misclassifiedIds={evaluation.misclassifiedIds}
              activeUpdatedPointId={activeUpdatedPointId}
              onAddPoint={handleAddPoint}
              onMovePoint={handleMovePoint}
              onDeletePoint={handleDeletePoint}
              showVector={showVector}
              showBackgroundRegion={showBackgroundRegion}
            />
          </div>

          {/* Right Column: Controls & Real-time Math Logs */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-6">
            <ControlPanel
              selectedClass={selectedClass}
              onSelectClass={setSelectedClass}
              learningRate={learningRate}
              onChangeLearningRate={setLearningRate}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying(!isPlaying)}
              onStep={executeStep}
              onResetWeights={handleResetWeights}
              onClearPoints={handleClearPoints}
              onLoadPreset={handleLoadPreset}
              playSpeed={playSpeed}
              onChangePlaySpeed={setPlaySpeed}
            />

            <LogPanel logs={logs} onClearLogs={() => setLogs([])} />
          </div>
        </div>

        {/* Bottom Fixed Section: MANDATED "생각해보기" Reflection Questions */}
        <ReflectionPanel
          onLoadPreset={handleLoadPreset}
          onChangeLearningRate={setLearningRate}
        />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-3 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>고등학교 정보 과목 인공지능 기초 교육용 웹 시뮬레이터</span>
          <span className="text-slate-500">
            단층 퍼셉트론 (Single-Layer Perceptron) 가중치 수정 수렴 과정 시각화
          </span>
        </div>
      </footer>

      {/* Guide Modal */}
      <InfoModal isOpen={isInfoOpen} onClose={() => setIsInfoOpen(false)} />
    </div>
  );
}

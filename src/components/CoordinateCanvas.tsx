import React, { useRef, useEffect, useState, useCallback } from 'react';
import { DataPoint, PerceptronWeights } from '../types';
import { predictRaw, predictClass, getLineEndpoints } from '../utils/perceptron';
import { Info, Move, Trash2 } from 'lucide-react';

interface CoordinateCanvasProps {
  points: DataPoint[];
  weights: PerceptronWeights;
  selectedClass: 1 | -1;
  misclassifiedIds: Set<string>;
  activeUpdatedPointId: string | null;
  onAddPoint: (x: number, y: number) => void;
  onMovePoint: (id: string, x: number, y: number) => void;
  onDeletePoint: (id: string) => void;
  showVector?: boolean;
  showBackgroundRegion?: boolean;
}

export const CoordinateCanvas: React.FC<CoordinateCanvasProps> = ({
  points,
  weights,
  selectedClass,
  misclassifiedIds,
  activeUpdatedPointId,
  onAddPoint,
  onMovePoint,
  onDeletePoint,
  showVector = true,
  showBackgroundRegion = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Canvas coordinate domain: [-5, 5]
  const MIN_VAL = -5;
  const MAX_VAL = 5;

  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [draggingPointId, setDraggingPointId] = useState<string | null>(null);

  // Helper: Convert Math Coordinate (x, y) [-5, 5] to Canvas Pixel (px, py)
  const mathToPixel = useCallback(
    (mx: number, my: number, width: number, height: number) => {
      const padding = 36;
      const drawW = width - padding * 2;
      const drawH = height - padding * 2;

      const px = padding + ((mx - MIN_VAL) / (MAX_VAL - MIN_VAL)) * drawW;
      const py = height - padding - ((my - MIN_VAL) / (MAX_VAL - MIN_VAL)) * drawH;
      return { px, py };
    },
    [MIN_VAL, MAX_VAL]
  );

  // Helper: Convert Canvas Pixel (px, py) to Math Coordinate (x, y)
  const pixelToMath = useCallback(
    (px: number, py: number, width: number, height: number) => {
      const padding = 36;
      const drawW = width - padding * 2;
      const drawH = height - padding * 2;

      let mx = MIN_VAL + ((px - padding) / drawW) * (MAX_VAL - MIN_VAL);
      let my = MIN_VAL + ((height - padding - py) / drawH) * (MAX_VAL - MIN_VAL);

      // Clamp to bounds
      mx = Math.max(MIN_VAL, Math.min(MAX_VAL, mx));
      my = Math.max(MIN_VAL, Math.min(MAX_VAL, my));

      // Round to 1 decimal place for clean coordinates
      return {
        x: Number(mx.toFixed(1)),
        y: Number(my.toFixed(1)),
      };
    },
    [MIN_VAL, MAX_VAL]
  );

  // Draw loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear background
    ctx.clearRect(0, 0, width, height);

    // Fill background base
    ctx.fillStyle = '#f8fafc'; // Slate-50
    ctx.fillRect(0, 0, width, height);

    const padding = 36;

    // 1. Draw Decision Boundary Regions (Semi-transparent background tint)
    if (showBackgroundRegion && (weights.w1 !== 0 || weights.w2 !== 0)) {
      const gridResolution = 40;
      const cellW = (width - padding * 2) / gridResolution;
      const cellH = (height - padding * 2) / gridResolution;

      for (let i = 0; i < gridResolution; i++) {
        for (let j = 0; j < gridResolution; j++) {
          const px = padding + i * cellW + cellW / 2;
          const py = padding + j * cellH + cellH / 2;

          const math = pixelToMath(px, py, width, height);
          const z = predictRaw(math.x, math.y, weights);

          if (z >= 0) {
            ctx.fillStyle = 'rgba(59, 130, 246, 0.08)'; // Light blue for +1 region
          } else {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.08)'; // Light red for -1 region
          }
          ctx.fillRect(padding + i * cellW, padding + j * cellH, cellW + 0.5, cellH + 0.5);
        }
      }
    }

    // 2. Draw Grid Lines
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#e2e8f0'; // Slate-200

    for (let i = MIN_VAL; i <= MAX_VAL; i++) {
      if (i === 0) continue; // Skip origin axis line, draw later thicker

      const pVertical = mathToPixel(i, 0, width, height);
      ctx.beginPath();
      ctx.moveTo(pVertical.px, padding);
      ctx.lineTo(pVertical.px, height - padding);
      ctx.stroke();

      const pHorizontal = mathToPixel(0, i, width, height);
      ctx.beginPath();
      ctx.moveTo(padding, pHorizontal.py);
      ctx.lineTo(width - padding, pHorizontal.py);
      ctx.stroke();

      // Axis Tick Numbers
      ctx.fillStyle = '#64748b'; // Slate-500
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`${i}`, pVertical.px, height - padding + 6);

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${i}`, padding - 8, pHorizontal.py);
    }

    // 3. Draw Main Origin Axes (x1 and x2)
    const origin = mathToPixel(0, 0, width, height);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#475569'; // Slate-600

    // Horizontal Axis (x1)
    ctx.beginPath();
    ctx.moveTo(padding, origin.py);
    ctx.lineTo(width - padding, origin.py);
    ctx.stroke();

    // Vertical Axis (x2)
    ctx.beginPath();
    ctx.moveTo(origin.px, padding);
    ctx.lineTo(origin.px, height - padding);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#1e293b'; // Slate-800
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('x₁', width - padding + 28, origin.py + 4);
    ctx.textAlign = 'center';
    ctx.fillText('x₂', origin.px, padding - 18);

    // 4. Draw Decision Boundary Line (w1*x1 + w2*x2 + b = 0)
    const lineEndpoints = getLineEndpoints(weights, MIN_VAL, MAX_VAL);
    if (lineEndpoints) {
      const p1Pixel = mathToPixel(lineEndpoints.p1.x, lineEndpoints.p1.y, width, height);
      const p2Pixel = mathToPixel(lineEndpoints.p2.x, lineEndpoints.p2.y, width, height);

      // Line shadow / glow
      ctx.shadowColor = 'rgba(79, 70, 229, 0.4)';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#4f46e5'; // Indigo-600

      ctx.beginPath();
      ctx.moveTo(p1Pixel.px, p1Pixel.py);
      ctx.lineTo(p2Pixel.px, p2Pixel.py);
      ctx.stroke();

      // Reset shadow
      ctx.shadowBlur = 0;

      // 5. Draw Weight Vector Arrow (w1, w2) if enabled
      if (showVector && (weights.w1 !== 0 || weights.w2 !== 0)) {
        const vLen = Math.hypot(weights.w1, weights.w2);
        if (vLen > 0.05) {
          // Normal vector endpoint scaled for visibility
          const scale = 1.2 / vLen;
          const arrowMath = { x: weights.w1 * scale, y: weights.w2 * scale };
          const pArrow = mathToPixel(arrowMath.x, arrowMath.y, width, height);

          ctx.lineWidth = 2;
          ctx.strokeStyle = '#d97706'; // Amber-600
          ctx.beginPath();
          ctx.moveTo(origin.px, origin.py);
          ctx.lineTo(pArrow.px, pArrow.py);
          ctx.stroke();

          // Arrowhead
          const angle = Math.atan2(pArrow.py - origin.py, pArrow.px - origin.px);
          const headLen = 8;
          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.moveTo(pArrow.px, pArrow.py);
          ctx.lineTo(
            pArrow.px - headLen * Math.cos(angle - Math.PI / 6),
            pArrow.py - headLen * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            pArrow.px - headLen * Math.cos(angle + Math.PI / 6),
            pArrow.py - headLen * Math.sin(angle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fill();

          // Label for weight vector
          ctx.fillStyle = '#b45309';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('w⃗', pArrow.px + 6, pArrow.py - 6);
        }
      }
    }

    // 6. Draw Data Points
    points.forEach((p) => {
      const pos = mathToPixel(p.x, p.y, width, height);
      const isMisclassified = misclassifiedIds.has(p.id);
      const isJustUpdated = p.id === activeUpdatedPointId;

      // Misclassified Highlight Ring (Requirement: 오분류된 점은 테두리를 굵게 강조)
      if (isMisclassified) {
        ctx.beginPath();
        ctx.arc(pos.px, pos.py, 18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'; // Glowing red pulse
        ctx.fill();

        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#dc2626'; // Deep red thick ring
        ctx.stroke();

        // Small "오분류" label floating above
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('오분류', pos.px, pos.py - 22);
      }

      // Just updated pulse
      if (isJustUpdated) {
        ctx.beginPath();
        ctx.arc(pos.px, pos.py, 22, 0, Math.PI * 2);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#3b82f6';
        ctx.stroke();
      }

      // Point Circle
      const radius = 11;
      ctx.beginPath();
      ctx.arc(pos.px, pos.py, radius, 0, Math.PI * 2);

      if (p.label === 1) {
        // Class +1 (Blue)
        ctx.fillStyle = '#2563eb'; // Blue-600
        ctx.strokeStyle = '#1d4ed8'; // Blue-700
      } else {
        // Class -1 (Red)
        ctx.fillStyle = '#ef4444'; // Red-500
        ctx.strokeStyle = '#b91c1c'; // Red-700
      }

      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      // Plus / Minus Sign inside point
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label === 1 ? '+' : '−', pos.px, pos.py + 0.5);
    });
  }, [
    points,
    weights,
    misclassifiedIds,
    activeUpdatedPointId,
    showVector,
    showBackgroundRegion,
    mathToPixel,
    pixelToMath,
  ]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const size = Math.min(containerRef.current.clientWidth, 600);
        canvasRef.current.width = size;
        canvasRef.current.height = size;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Point Interaction Helpers
  const findPointAtPixel = (px: number, py: number): DataPoint | null => {
    if (!canvasRef.current) return null;
    const width = canvasRef.current.width;
    const height = canvasRef.current.height;

    for (const p of points) {
      const pos = mathToPixel(p.x, p.y, width, height);
      const dist = Math.hypot(pos.px - px, pos.py - py);
      if (dist <= 18) {
        return p;
      }
    }
    return null;
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return { px: 0, py: 0 };
    const rect = canvasRef.current.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if (e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const px = (clientX - rect.left) * (canvasRef.current.width / rect.width);
    const py = (clientY - rect.top) * (canvasRef.current.height / rect.height);

    return { px, py };
  };

  const handlePointerDown = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const { px, py } = getCanvasCoords(e);
    const hit = findPointAtPixel(px, py);

    if (hit) {
      setDraggingPointId(hit.id);
    } else {
      // Add point
      if (canvasRef.current) {
        const math = pixelToMath(px, py, canvasRef.current.width, canvasRef.current.height);
        onAddPoint(math.x, math.y);
      }
    }
  };

  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const { px, py } = getCanvasCoords(e);

    if (draggingPointId && canvasRef.current) {
      const math = pixelToMath(px, py, canvasRef.current.width, canvasRef.current.height);
      onMovePoint(draggingPointId, math.x, math.y);
    } else {
      // Hover detection
      const hit = findPointAtPixel(px, py);
      setHoveredPoint(hit);
      if (hit) {
        setTooltipPos({ x: px, y: py });
      } else {
        setTooltipPos(null);
      }
    }
  };

  const handlePointerUp = () => {
    setDraggingPointId(null);
  };

  return (
    <div className="flex flex-col items-center w-full" ref={containerRef}>
      {/* Canvas Top Bar Indicator */}
      <div className="w-full flex items-center justify-between px-2 py-1.5 mb-1 bg-slate-100 rounded-lg text-xs text-slate-600 font-medium">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
            <Move className="w-3.5 h-3.5 text-indigo-600" />
            좌표평면 (-5 ~ +5)
          </span>
          <span className="hidden sm:inline text-slate-500">
            | 클릭: 점 추가, 드래그: 위치 이동
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-blue-700">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> 클래스 +1
          </span>
          <span className="inline-flex items-center gap-1 text-red-700">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> 클래스 -1
          </span>
        </div>
      </div>

      {/* Main Canvas Canvas Element */}
      <div className="relative w-full aspect-square max-w-[560px] border-2 border-slate-300 rounded-xl shadow-md overflow-hidden bg-slate-50 select-none touch-none">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          className="w-full h-full cursor-crosshair"
        />

        {/* Empty Canvas Overlay Guidance */}
        {points.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-slate-900/10 backdrop-blur-[2px] text-center pointer-events-none">
            <div className="p-4 bg-white/95 rounded-xl shadow-lg border border-slate-200 max-w-xs space-y-2">
              <p className="text-sm font-bold text-slate-800">📍 점이 아직 없습니다!</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                좌표평면 임의의 위치를 <strong className="text-indigo-600">클릭</strong>하거나 아래 <strong className="text-indigo-600">샘플 데이터셋</strong> 버튼을 눌러 점을 추가하세요.
              </p>
            </div>
          </div>
        )}

        {/* Hover Tooltip Card */}
        {hoveredPoint && tooltipPos && (
          <div
            className="absolute z-20 px-3 py-2 bg-slate-900/90 text-white rounded-lg text-xs shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full mb-3 space-y-1 backdrop-blur-sm"
            style={{ left: `${(tooltipPos.x / (canvasRef.current?.width || 500)) * 100}%`, top: `${(tooltipPos.y / (canvasRef.current?.height || 500)) * 100}%` }}
          >
            <div className="flex items-center justify-between gap-3 font-bold border-b border-slate-700 pb-1">
              <span>좌표 ({hoveredPoint.x}, {hoveredPoint.y})</span>
              <span className={hoveredPoint.label === 1 ? 'text-blue-400' : 'text-red-400'}>
                실제 클래스: {hoveredPoint.label === 1 ? '+1 (파랑)' : '-1 (빨강)'}
              </span>
            </div>
            <div className="text-[11px] text-slate-300">
              계산값 z = {predictRaw(hoveredPoint.x, hoveredPoint.y, weights).toFixed(2)}
            </div>
            <div className="text-[11px]">
              예측: {' '}
              <span className={predictClass(hoveredPoint.x, hoveredPoint.y, weights) === hoveredPoint.label ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                {predictClass(hoveredPoint.x, hoveredPoint.y, weights) === 1 ? '+1' : '-1'}
                {predictClass(hoveredPoint.x, hoveredPoint.y, weights) === hoveredPoint.label ? ' (정확)' : ' (오분류)'}
              </span>
            </div>
            <div className="pt-1 text-[10px] text-slate-400 border-t border-slate-800 flex items-center justify-between">
              <span>클릭하여 삭제 가능</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeletePoint(hoveredPoint.id);
                }}
                className="text-red-400 hover:underline flex items-center gap-0.5 pointer-events-auto"
              >
                <Trash2 className="w-3 h-3" /> 삭제
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

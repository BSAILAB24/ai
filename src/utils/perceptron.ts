import { DataPoint, PerceptronWeights, TrainingLogEntry, PresetType } from '../types';

/**
 * Calculates prediction z = w1*x1 + w2*x2 + b
 */
export function predictRaw(x1: number, x2: number, weights: PerceptronWeights): number {
  return weights.w1 * x1 + weights.w2 * x2 + weights.b;
}

/**
 * Returns class label (+1 or -1) based on raw logit
 */
export function predictClass(x1: number, x2: number, weights: PerceptronWeights): 1 | -1 {
  const z = predictRaw(x1, x2, weights);
  return z >= 0 ? 1 : -1;
}

/**
 * Evaluates all points and identifies misclassified points
 */
export function evaluatePoints(points: DataPoint[], weights: PerceptronWeights) {
  let errors = 0;
  const misclassifiedIds = new Set<string>();

  for (const p of points) {
    const pred = predictClass(p.x, p.y, weights);
    if (pred !== p.label) {
      errors++;
      misclassifiedIds.add(p.id);
    }
  }

  const accuracy = points.length === 0 ? 100 : Math.round(((points.length - errors) / points.length) * 100);

  return {
    errors,
    total: points.length,
    accuracy,
    misclassifiedIds,
  };
}

/**
 * Performs a single perceptron learning step over all points or until first misclassified point
 */
export function trainOneStep(
  points: DataPoint[],
  currentWeights: PerceptronWeights,
  learningRate: number,
  stepNumber: number
): {
  newWeights: PerceptronWeights;
  logEntry: TrainingLogEntry | null;
  updatedPointId: string | null;
} {
  if (points.length === 0) {
    return { newWeights: currentWeights, logEntry: null, updatedPointId: null };
  }

  // Find misclassified points
  for (const p of points) {
    const pred = predictClass(p.x, p.y, currentWeights);
    if (pred !== p.label) {
      // Found misclassification! Apply update
      const deltaW1 = learningRate * p.label * p.x;
      const deltaW2 = learningRate * p.label * p.y;
      const deltaB = learningRate * p.label;

      const newWeights: PerceptronWeights = {
        w1: Number((currentWeights.w1 + deltaW1).toFixed(4)),
        w2: Number((currentWeights.w2 + deltaW2).toFixed(4)),
        b: Number((currentWeights.b + deltaB).toFixed(4)),
      };

      const logEntry: TrainingLogEntry = {
        id: `step-${stepNumber}-${Date.now()}`,
        step: stepNumber,
        point: p,
        oldWeights: { ...currentWeights },
        newWeights: { ...newWeights },
        prediction: pred,
        target: p.label,
        isMisclassified: true,
        deltaW1: Number(deltaW1.toFixed(4)),
        deltaW2: Number(deltaW2.toFixed(4)),
        deltaB: Number(deltaB.toFixed(4)),
      };

      return {
        newWeights,
        logEntry,
        updatedPointId: p.id,
      };
    }
  }

  // No misclassified points found! Perfect line.
  return { newWeights: currentWeights, logEntry: null, updatedPointId: null };
}

/**
 * Generates initial random weights
 */
export function getRandomWeights(): PerceptronWeights {
  // Return clean readable small weights
  const rand1 = (Math.random() * 2 - 1).toFixed(2);
  const rand2 = (Math.random() * 2 - 1).toFixed(2);
  const randB = (Math.random() * 1.5 - 0.75).toFixed(2);

  return {
    w1: parseFloat(rand1) || 0.5,
    w2: parseFloat(rand2) || -0.5,
    b: parseFloat(randB) || 0.1,
  };
}

/**
 * Calculates intersection points of w1*x1 + w2*x2 + b = 0 with canvas bounding box [minVal, maxVal]
 */
export function getLineEndpoints(
  weights: PerceptronWeights,
  minVal = -5,
  maxVal = 5
): { p1: { x: number; y: number }; p2: { x: number; y: number } } | null {
  const { w1, w2, b } = weights;

  if (Math.abs(w1) < 0.0001 && Math.abs(w2) < 0.0001) {
    return null; // Undefined line
  }

  const intersections: { x: number; y: number }[] = [];

  // Check left boundary x1 = minVal
  if (Math.abs(w2) >= 0.0001) {
    const yAtMinX = (-w1 * minVal - b) / w2;
    if (yAtMinX >= minVal && yAtMinX <= maxVal) {
      intersections.push({ x: minVal, y: yAtMinX });
    }
  }

  // Check right boundary x1 = maxVal
  if (Math.abs(w2) >= 0.0001) {
    const yAtMaxX = (-w1 * maxVal - b) / w2;
    if (yAtMaxX >= minVal && yAtMaxX <= maxVal) {
      intersections.push({ x: maxVal, y: yAtMaxX });
    }
  }

  // Check bottom boundary x2 = minVal
  if (Math.abs(w1) >= 0.0001) {
    const xAtMinY = (-w2 * minVal - b) / w1;
    if (xAtMinY >= minVal && xAtMinY <= maxVal) {
      // Avoid duplicates
      if (!intersections.some((p) => Math.hypot(p.x - xAtMinY, p.y - minVal) < 0.001)) {
        intersections.push({ x: xAtMinY, y: minVal });
      }
    }
  }

  // Check top boundary x2 = maxVal
  if (Math.abs(w1) >= 0.0001) {
    const xAtMaxY = (-w2 * maxVal - b) / w1;
    if (xAtMaxY >= minVal && xAtMaxY <= maxVal) {
      if (!intersections.some((p) => Math.hypot(p.x - xAtMaxY, p.y - maxY) < 0.001)) {
        intersections.push({ x: xAtMaxY, y: maxVal });
      }
    }
  }

  if (intersections.length >= 2) {
    return { p1: intersections[0], p2: intersections[1] };
  }

  return null;
}

/**
 * Gets preset dataset points
 */
export function getPresetPoints(preset: PresetType): DataPoint[] {
  switch (preset) {
    case 'separable_easy':
      return [
        // Class +1 (Blue - top right)
        { id: 'p1', x: 2.5, y: 3.0, label: 1 },
        { id: 'p2', x: 3.5, y: 1.5, label: 1 },
        { id: 'p3', x: 1.5, y: 2.5, label: 1 },
        { id: 'p4', x: 3.0, y: 4.0, label: 1 },
        { id: 'p5', x: 4.0, y: 2.8, label: 1 },
        // Class -1 (Red - bottom left)
        { id: 'p6', x: -2.0, y: -2.5, label: -1 },
        { id: 'p7', x: -3.5, y: -1.0, label: -1 },
        { id: 'p8', x: -1.0, y: -3.5, label: -1 },
        { id: 'p9', x: -2.8, y: -4.0, label: -1 },
        { id: 'p10', x: -4.0, y: -2.0, label: -1 },
      ];

    case 'separable_diagonal':
      return [
        // Class +1 (Blue - above diagonal line x2 > x1 + 0.5)
        { id: 'd1', x: -3.0, y: -1.0, label: 1 },
        { id: 'd2', x: -2.0, y: 1.0, label: 1 },
        { id: 'd3', x: 0.0, y: 2.5, label: 1 },
        { id: 'd4', x: 1.5, y: 3.5, label: 1 },
        { id: 'd5', x: -1.0, y: 3.0, label: 1 },
        // Class -1 (Red - below diagonal line)
        { id: 'd6', x: -1.0, y: -3.0, label: -1 },
        { id: 'd7', x: 1.0, y: -1.5, label: -1 },
        { id: 'd8', x: 2.5, y: 0.5, label: -1 },
        { id: 'd9', x: 3.5, y: 1.8, label: -1 },
        { id: 'd10', x: 3.0, y: -2.0, label: -1 },
      ];

    case 'xor_impossible':
      return [
        // XOR problem - non-linearly separable! (Q2)
        { id: 'x1', x: 2.0, y: 2.0, label: 1 },   // Quadrant 1: Blue
        { id: 'x2', x: -2.0, y: -2.0, label: 1 }, // Quadrant 3: Blue
        { id: 'x3', x: -2.0, y: 2.0, label: -1 }, // Quadrant 2: Red
        { id: 'x4', x: 2.0, y: -2.0, label: -1 }, // Quadrant 4: Red
      ];

    case 'random_clusters':
      return [
        { id: 'r1', x: 1.5, y: 2.0, label: 1 },
        { id: 'r2', x: 2.2, y: 3.1, label: 1 },
        { id: 'r3', x: 0.8, y: 1.2, label: 1 },
        { id: 'r4', x: 3.1, y: 2.5, label: 1 },
        { id: 'r5', x: -1.2, y: -1.5, label: -1 },
        { id: 'r6', x: -2.5, y: -2.2, label: -1 },
        { id: 'r7', x: -0.5, y: -3.1, label: -1 },
        { id: 'r8', x: -3.0, y: -1.0, label: -1 },
      ];

    default:
      return [];
  }
}

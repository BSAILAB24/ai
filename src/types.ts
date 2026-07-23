export interface DataPoint {
  id: string;
  x: number; // x1 coordinate (-5 to +5)
  y: number; // x2 coordinate (-5 to +5)
  label: 1 | -1; // Class (+1: Blue, -1: Red)
}

export interface PerceptronWeights {
  w1: number;
  w2: number;
  b: number;
}

export interface TrainingLogEntry {
  id: string;
  step: number;
  point: DataPoint;
  oldWeights: PerceptronWeights;
  newWeights: PerceptronWeights;
  prediction: number;
  target: number;
  isMisclassified: boolean;
  deltaW1: number;
  deltaW2: number;
  deltaB: number;
}

export type PresetType = 'separable_easy' | 'separable_diagonal' | 'xor_impossible' | 'random_clusters';

/**
 * Memory usage estimation for neural network models
 * 
 * Estimates memory requirements for training and inference
 */

import type { LayerObject } from "../dag-parser";

/**
 * Estimate memory usage for a single layer's activations
 */
export function estimateLayerMemory(
  _layer: LayerObject,
  outputShape: number[],
  batchSize: number = 32
): number {
  // Calculate activation memory (in bytes)
  // Assuming float32 (4 bytes per value)
  const bytesPerFloat = 4;
  
  if (outputShape.length === 0) return 0;
  
  const activationSize = outputShape.reduce((acc, dim) => acc * dim, 1);
  return activationSize * batchSize * bytesPerFloat;
}

/**
 * Estimate parameter memory for a layer
 */
export function estimateParameterMemory(parameterCount: number): number {
  // Parameters stored as float32 (4 bytes each)
  return parameterCount * 4;
}

/**
 * Estimate total model memory usage
 */
export function estimateModelMemory(
  layers: LayerObject[],
  nodeShapes: Map<string, number[]>,
  parameterCounts: Array<{ layer: string; params: number }>,
  batchSize: number = 32
): {
  activationMemory: number;
  parameterMemory: number;
  gradientMemory: number;
  totalTrainingMemory: number;
  totalInferenceMemory: number;
  breakdown: Array<{
    layer: string;
    activations: number;
    parameters: number;
  }>;
} {
  let totalActivationMemory = 0;
  let totalParameterMemory = 0;
  const breakdown: Array<{ layer: string; activations: number; parameters: number }> = [];

  layers.forEach((layer, index) => {
    const outputShape = nodeShapes.get(layer.id) || [];
    const activationMem = estimateLayerMemory(layer, outputShape, batchSize);
    const paramMem = estimateParameterMemory(parameterCounts[index]?.params || 0);

    totalActivationMemory += activationMem;
    totalParameterMemory += paramMem;

    breakdown.push({
      layer: `${layer.type} (${layer.varName})`,
      activations: activationMem,
      parameters: paramMem,
    });
  });

  // During training, we need memory for:
  // 1. Forward pass activations
  // 2. Parameters
  // 3. Gradients (same size as parameters)
  // 4. Optimizer state (for Adam: 2x parameters)
  const gradientMemory = totalParameterMemory; // Gradients same size as parameters
  const optimizerMemory = totalParameterMemory * 2; // Adam optimizer state

  const totalTrainingMemory = totalActivationMemory + totalParameterMemory + gradientMemory + optimizerMemory;
  const totalInferenceMemory = totalActivationMemory + totalParameterMemory;

  return {
    activationMemory: totalActivationMemory,
    parameterMemory: totalParameterMemory,
    gradientMemory: gradientMemory,
    totalTrainingMemory,
    totalInferenceMemory,
    breakdown,
  };
}

/**
 * Format memory size for display
 */
export function formatMemorySize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

/**
 * Estimate training time based on model complexity
 */
export function estimateTrainingTime(
  totalParameters: number,
  datasetSize: number,
  epochs: number,
  batchSize: number = 32
): {
  estimatedTimePerEpoch: string;
  estimatedTotalTime: string;
  confidence: 'low' | 'medium' | 'high';
} {
  // Very rough estimation based on parameter count and dataset size
  // This is highly dependent on hardware, so confidence is generally low
  
  const batchesPerEpoch = Math.ceil(datasetSize / batchSize);
  
  // Rough estimate: time per batch based on model complexity
  // Small models: ~1ms per batch per 1K parameters
  // Large models: scale non-linearly
  let timePerBatchMs: number;
  
  if (totalParameters < 100_000) {
    timePerBatchMs = (totalParameters / 1000) * 1; // 1ms per 1K params
  } else if (totalParameters < 1_000_000) {
    timePerBatchMs = (totalParameters / 1000) * 2; // 2ms per 1K params
  } else {
    timePerBatchMs = (totalParameters / 1000) * 5; // 5ms per 1K params
  }
  
  const timePerEpochMs = batchesPerEpoch * timePerBatchMs;
  const totalTimeMs = timePerEpochMs * epochs;
  
  // Determine confidence based on model size
  let confidence: 'low' | 'medium' | 'high';
  if (totalParameters < 50_000) {
    confidence = 'medium';
  } else if (totalParameters < 500_000) {
    confidence = 'low';
  } else {
    confidence = 'low';
  }
  
  return {
    estimatedTimePerEpoch: formatTime(timePerEpochMs),
    estimatedTotalTime: formatTime(totalTimeMs),
    confidence,
  };
}

/**
 * Format time duration for display
 */
function formatTime(milliseconds: number): string {
  const seconds = milliseconds / 1000;
  
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}m ${remainingSeconds}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const remainingMinutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${remainingMinutes}m`;
  }
}
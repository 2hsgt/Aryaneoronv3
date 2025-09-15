/**
 * Parameter counting utilities for neural network layers
 * 
 * Calculates the number of trainable parameters for different layer types
 */

import type { LayerObject } from "../dag-parser";
import { getLayerDefinition } from "../layer-definitions";

/**
 * Calculate parameters for a single layer
 */
export function calculateLayerParameters(
  layer: LayerObject,
  inputShape: number[]
): number {
  const layerDef = getLayerDefinition(layer.type);
  if (!layerDef) return 0;

  switch (layer.type) {
    case "Dense": {
      const units = Number(layer.params.units) || 128;
      const useBias = String(layer.params.use_bias) !== "false";
      const inputSize = inputShape.length > 0 ? inputShape[inputShape.length - 1] : 784;
      
      // Weights: input_size * units + bias: units (if used)
      return inputSize * units + (useBias ? units : 0);
    }

    case "Conv2D": {
      const filters = Number(layer.params.filters) || 32;
      const kernelSize = String(layer.params.kernel_size) || "(3,3)";
      const useBias = String(layer.params.use_bias) !== "false";
      
      // Parse kernel size
      const kernelMatch = kernelSize.match(/\((\d+),(\d+)\)/);
      const kh = kernelMatch ? parseInt(kernelMatch[1]) : 3;
      const kw = kernelMatch ? parseInt(kernelMatch[2]) : 3;
      
      const inputChannels = inputShape.length >= 3 ? inputShape[2] : 1;
      
      // Weights: kernel_h * kernel_w * input_channels * filters + bias: filters (if used)
      return kh * kw * inputChannels * filters + (useBias ? filters : 0);
    }

    case "Conv1D": {
      const filters = Number(layer.params.filters) || 32;
      const kernelSize = Number(layer.params.kernel_size) || 3;
      const useBias = String(layer.params.use_bias) !== "false";
      
      const inputChannels = inputShape.length >= 2 ? inputShape[1] : 1;
      
      // Weights: kernel_size * input_channels * filters + bias: filters (if used)
      return kernelSize * inputChannels * filters + (useBias ? filters : 0);
    }

    case "Embedding": {
      const inputDim = Number(layer.params.input_dim) || 10000;
      const outputDim = Number(layer.params.output_dim) || 128;
      
      // Embedding matrix: input_dim * output_dim
      return inputDim * outputDim;
    }

    case "LSTM": {
      const units = Number(layer.params.units) || 128;
      const inputSize = inputShape.length > 0 ? inputShape[inputShape.length - 1] : 128;
      
      // LSTM has 4 gates, each with weights for input and hidden state, plus bias
      // (input_size + units) * units * 4 + units * 4 (bias)
      return (inputSize + units) * units * 4 + units * 4;
    }

    case "GRU": {
      const units = Number(layer.params.units) || 128;
      const inputSize = inputShape.length > 0 ? inputShape[inputShape.length - 1] : 128;
      
      // GRU has 3 gates, each with weights for input and hidden state, plus bias
      // (input_size + units) * units * 3 + units * 3 (bias)
      return (inputSize + units) * units * 3 + units * 3;
    }

    case "BatchNormalization": {
      const inputSize = inputShape.length > 0 ? inputShape[inputShape.length - 1] : 128;
      
      // BatchNorm has gamma, beta parameters (2 * input_size)
      return inputSize * 2;
    }

    case "LayerNormalization": {
      const inputSize = inputShape.length > 0 ? inputShape[inputShape.length - 1] : 128;
      
      // LayerNorm has gamma, beta parameters (2 * input_size)
      return inputSize * 2;
    }

    // Layers with no parameters
    case "Input":
    case "Flatten":
    case "Reshape":
    case "Dropout":
    case "MaxPool2D":
    case "AveragePooling2D":
    case "GlobalAveragePooling2D":
    case "Activation":
    case "Permute":
    case "ZeroPadding2D":
    case "Cropping2D":
      return 0;

    default:
      return 0;
  }
}

/**
 * Calculate total parameters for a model
 */
export function calculateTotalParameters(
  layers: LayerObject[],
  nodeShapes: Map<string, number[]>
): { totalParams: number; trainableParams: number; layerBreakdown: Array<{ layer: string; params: number }> } {
  let totalParams = 0;
  const layerBreakdown: Array<{ layer: string; params: number }> = [];

  layers.forEach((layer) => {
    const inputShape = nodeShapes.get(layer.id) || [];
    const layerParams = calculateLayerParameters(layer, inputShape);
    
    totalParams += layerParams;
    layerBreakdown.push({
      layer: `${layer.type} (${layer.varName})`,
      params: layerParams
    });
  });

  // For now, assume all parameters are trainable
  // In a more sophisticated implementation, we could track frozen layers
  return {
    totalParams,
    trainableParams: totalParams,
    layerBreakdown
  };
}

/**
 * Format parameter count for display
 */
export function formatParameterCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`;
  } else if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K`;
  } else {
    return count.toString();
  }
}
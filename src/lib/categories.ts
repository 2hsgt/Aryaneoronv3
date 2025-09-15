/**
 * Layer Category Definitions and Color Mappings
 *
 * Single source of truth for layer categorization and theming.
 * Defines the visual categorization and theming for different types of neural network layers.
 */

import { getLayersByCategory } from "./layer-definitions";

// ============================================================================
// CATEGORY DEFINITIONS
// ============================================================================

export const categories: Record<string, CategoryDefinition> = {
  input_output: {
    name: "Input/Output",
    color: "emerald",
    description: "Start and end points of your network",
    icon: "🔌",
  },
  core: {
    name: "Core Layers",
    color: "slate",
    description: "Essential building blocks for neural networks",
    icon: "🧱",
  },
  dense: {
    name: "Dense Layers",
    color: "blue",
    description: "Fully connected layers",
    icon: "🔗",
  },
  convolutional: {
    name: "Convolutional",
    color: "purple",
    description: "Conv2D and related layers",
    icon: "🔲",
  },
  pooling: {
    name: "Pooling",
    color: "indigo",
    description: "Downsampling and upsampling",
    icon: "🏊",
  },
  transformation: {
    name: "Transformation",
    color: "amber",
    description: "Shape transformation layers",
    icon: "🔄",
  },
  activation: {
    name: "Activation",
    color: "orange",
    description: "Non-linear activation functions",
    icon: "⚡",
  },
  regularization: {
    name: "Regularization",
    color: "rose",
    description: "Batch normalization and dropout",
    icon: "🛡️",
  },
  sequence: {
    name: "Sequence",
    color: "cyan",
    description: "RNN and embedding layers",
    icon: "📊",
  },
  merge: {
    name: "Merge",
    color: "teal",
    description: "Layer combination operations",
    icon: "🔀",
  },
  attention: {
    name: "Attention",
    color: "violet",
    description: "Attention mechanisms and transformers",
    icon: "🎯",
  },
  blocks: {
    name: "Blocks",
    color: "emerald",
    description: "Pre-built architectural blocks",
    icon: "🧩",
  },
} as const;

// ============================================================================
// COLOR MAPPINGS
// ============================================================================

/**
 * Static color mapping to ensure Tailwind classes are included in build
 */
const categoryColorMap: Record<
  string,
  { bg: string; border: string; text: string; hover: string }
> = {
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-900/30",
    border: "border-emerald-200 dark:border-emerald-700",
    text: "text-emerald-700 dark:text-emerald-300",
    hover: "hover:border-emerald-300 hover:shadow-emerald-200/50 dark:hover:border-emerald-600 dark:hover:shadow-emerald-900/40",
  },
  blue: {
    bg: "bg-blue-50 dark:bg-blue-900/30",
    border: "border-blue-200 dark:border-blue-700",
    text: "text-blue-700 dark:text-blue-300",
    hover: "hover:border-blue-300 hover:shadow-blue-200/50 dark:hover:border-blue-600 dark:hover:shadow-blue-900/40",
  },
  purple: {
    bg: "bg-purple-50 dark:bg-purple-900/30",
    border: "border-purple-200 dark:border-purple-700",
    text: "text-purple-700 dark:text-purple-300",
    hover: "hover:border-purple-300 hover:shadow-purple-200/50 dark:hover:border-purple-600 dark:hover:shadow-purple-900/40",
  },
  indigo: {
    bg: "bg-indigo-50 dark:bg-indigo-900/30",
    border: "border-indigo-200 dark:border-indigo-700",
    text: "text-indigo-700 dark:text-indigo-300",
    hover: "hover:border-indigo-300 hover:shadow-indigo-200/50 dark:hover:border-indigo-600 dark:hover:shadow-indigo-900/40",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-900/30",
    border: "border-amber-200 dark:border-amber-700",
    text: "text-amber-700 dark:text-amber-300",
    hover: "hover:border-amber-300 hover:shadow-amber-200/50 dark:hover:border-amber-600 dark:hover:shadow-amber-900/40",
  },
  orange: {
    bg: "bg-orange-50 dark:bg-orange-900/30",
    border: "border-orange-200 dark:border-orange-700",
    text: "text-orange-700 dark:text-orange-300",
    hover: "hover:border-orange-300 hover:shadow-orange-200/50 dark:hover:border-orange-600 dark:hover:shadow-orange-900/40",
  },
  rose: {
    bg: "bg-rose-50 dark:bg-rose-900/30",
    border: "border-rose-200 dark:border-rose-700",
    text: "text-rose-700 dark:text-rose-300",
    hover: "hover:border-rose-300 hover:shadow-rose-200/50 dark:hover:border-rose-600 dark:hover:shadow-rose-900/40",
  },
  cyan: {
    bg: "bg-cyan-50 dark:bg-cyan-900/30",
    border: "border-cyan-200 dark:border-cyan-700",
    text: "text-cyan-700 dark:text-cyan-300",
    hover: "hover:border-cyan-300 hover:shadow-cyan-200/50 dark:hover:border-cyan-600 dark:hover:shadow-cyan-900/40",
  },
  teal: {
    bg: "bg-teal-50 dark:bg-teal-900/30",
    border: "border-teal-200 dark:border-teal-700",
    text: "text-teal-700 dark:text-teal-300",
    hover: "hover:border-teal-300 hover:shadow-teal-200/50 dark:hover:border-teal-600 dark:hover:shadow-teal-900/40",
  },
  slate: {
    bg: "bg-gray-100 dark:bg-slate-800/30",
    border: "border-gray-200 dark:border-slate-700",
    text: "text-gray-700 dark:text-slate-300",
    hover: "hover:border-slate-300 hover:shadow-slate-200/50 dark:hover:border-slate-600 dark:hover:shadow-slate-900/40",
  },
  violet: {
    bg: "bg-violet-50 dark:bg-violet-900/30",
    border: "border-violet-200 dark:border-violet-700",
    text: "text-violet-700 dark:text-violet-300",
    hover: "hover:border-violet-300 hover:shadow-violet-200/50 dark:hover:border-violet-600 dark:hover:shadow-violet-900/40",
  },
};

// ============================================================================
// TYPES
// ============================================================================

export interface CategoryDefinition {
  name: string;
  color: string;
  description: string;
  icon: string;
}

export interface CategoryColors {
  bg: string;
  border: string;
  text: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

// Layer type to category mapping to avoid circular dependencies
const layerCategoryMap: Record<string, string> = {
  // Input/Output
  Input: "input_output",
  Output: "input_output",

  // Core
  Dense: "core",
  Activation: "core",

  // Convolutional
  Conv2D: "convolutional",
  Conv1D: "convolutional",
  Conv2DTranspose: "convolutional",
  SeparableConv2D: "convolutional",
  ZeroPadding2D: "convolutional",
  Cropping2D: "convolutional",

  // Pooling
  MaxPool2D: "pooling",
  AveragePooling2D: "pooling",
  GlobalAveragePooling2D: "pooling",

  // Transformation
  Flatten: "transformation",
  Reshape: "transformation",
  Permute: "transformation",
  Merge: "transformation",

  // Regularization
  Dropout: "regularization",
  BatchNormalization: "regularization",
  LayerNormalization: "regularization",
  GaussianNoise: "regularization",
  SpatialDropout2D: "regularization",

  // Sequence
  Embedding: "sequence",
  LSTM: "sequence",
  GRU: "sequence",
  Bidirectional: "sequence",
  TimeDistributed: "sequence",

  // Attention
  MultiHeadAttention: "attention",

  // Blocks
  ResidualBlock: "blocks",
  SEBlock: "blocks",

  // Additional layers
  GroupNormalization: "regularization",
};

/**
 * Get category colors for a specific layer type
 */
export function getLayerCategoryColors(layerType: string): {
  bg: string;
  border: string;
  text: string;
  hover: string;
} {
  const category = layerCategoryMap[layerType] || "core";
  return getCategoryColorsByKey(category);
}

/**
 * Get category colors by category key
 */
export function getCategoryColorsByKey(categoryKey: string): {
  bg: string;
  border: string;
  text: string;
  hover: string;
} {
  const categoryInfo = categories[categoryKey as keyof typeof categories];

  if (!categoryInfo?.color) {
    return categoryColorMap.blue; // fallback to blue
  }

  return categoryColorMap[categoryInfo.color] || categoryColorMap.blue;
}

/**
 * Get layer categories with their associated layers
 */
export function getLayerCategories() {
  return Object.entries(categories).map(([key, category]) => {
    const colorClasses = getCategoryColorsByKey(key);
    const layersByCategory = getLayersByCategory(key);

    return {
      name: category.name,
      color: category.color,
      bgColor: colorClasses.bg,
      borderColor: colorClasses.border,
      textColor: colorClasses.text,
      description: category.description,
      layerTypes: layersByCategory.map(({ type }: { type: string }) => type),
    };
  });
}

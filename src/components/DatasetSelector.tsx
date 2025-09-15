/**
 * Dataset Selector Component
 * 
 * Allows users to select from popular datasets and automatically
 * configure their neural network architecture accordingly.
 */

import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  getAllDatasets,
  getDatasetsByCategory,
  type DatasetProfile
} from "../lib/datasets/profiles";
import {
  createDatasetNodes,
  generateTrainingConfig,
  suggestLayerConfigurations
} from "../lib/datasets/auto-config";
import { useFlowStore } from "../lib/flow-store";
import { cn } from "../lib/utils";

interface DatasetSelectorProps {
  className?: string;
}

const CATEGORY_ICONS = {
  image: "🖼️",
  text: "📝",
  tabular: "📊",
  audio: "🎵",
  time_series: "📈"
} as const;

const CATEGORY_COLORS = {
  image: "bg-purple-50 border-purple-200 text-purple-700",
  text: "bg-blue-50 border-blue-200 text-blue-700",
  tabular: "bg-green-50 border-green-200 text-green-700",
  audio: "bg-orange-50 border-orange-200 text-orange-700",
  time_series: "bg-cyan-50 border-cyan-200 text-cyan-700"
} as const;

function DatasetCard({
  dataset,
  onSelect
}: {
  dataset: DatasetProfile;
  onSelect: (dataset: DatasetProfile) => void;
}) {
  const categoryColor = CATEGORY_COLORS[dataset.category];
  const categoryIcon = CATEGORY_ICONS[dataset.category];

  return (
    <Card className={cn("cursor-pointer transition-all hover:shadow-md w-full max-w-full", categoryColor)}>
      <CardHeader className="pb-1 px-2 pt-2">
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 flex-1 min-w-0">
            <span className="text-sm flex-shrink-0">{categoryIcon}</span>
            <CardTitle className="text-xs font-medium truncate">
              {dataset.name}
            </CardTitle>
          </div>
          <span className="text-xs px-1.5 py-0.5 bg-white/50 rounded-full flex-shrink-0">
            {dataset.category}
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0 px-2 pb-2">
        <p className="text-xs text-gray-600 mb-1 leading-tight overflow-hidden" style={{
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical'
        }}>{dataset.description}</p>

        <div className="space-y-0.5 text-xs mb-1">
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-700">Shape:</span>
            <span className="text-gray-600 text-xs">{dataset.inputShape.join('×')}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-700">Classes:</span>
            <span className="text-gray-600 text-xs">{dataset.numClasses}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-700">Samples:</span>
            <span className="text-gray-600 text-xs">{dataset.sampleSize.toLocaleString()}</span>
          </div>
        </div>

        {dataset.classNames && dataset.classNames.length <= 5 && (
          <div className="mb-1">
            <span className="text-xs font-medium text-gray-700">Classes:</span>
            <div className="flex flex-wrap gap-0.5 mt-0.5">
              {dataset.classNames.slice(0, 4).map((className, idx) => (
                <span
                  key={idx}
                  className="text-xs px-1 py-0.5 bg-white/70 rounded text-gray-600 truncate max-w-12"
                >
                  {className}
                </span>
              ))}
              {dataset.classNames.length > 4 && (
                <span className="text-xs px-1 py-0.5 bg-white/70 rounded text-gray-600">
                  +{dataset.classNames.length - 4}
                </span>
              )}
            </div>
          </div>
        )}

        <Button
          size="sm"
          className="w-full text-xs py-1"
          onClick={() => onSelect(dataset)}
        >
          Use Dataset
        </Button>
      </CardContent>
    </Card>
  );
}

function CategoryFilter({
  selectedCategory,
  onCategoryChange
}: {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}) {
  const categories = ['all', 'image', 'text', 'tabular', 'audio', 'time_series'];

  return (
    <div className="flex flex-wrap gap-1 mb-3">
      {categories.map(category => (
        <button
          key={category}
          onClick={() => onCategoryChange(category)}
          className={cn(
            "px-2 py-1 text-xs rounded-full border transition-colors",
            selectedCategory === category
              ? "bg-blue-100 border-blue-300 text-blue-700"
              : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
          )}
        >
          {category === 'all' ? '🔍 All' : `${CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]} ${category}`}
        </button>
      ))}
    </div>
  );
}

function DatasetInfo({ dataset }: { dataset: DatasetProfile }) {
  const config = generateTrainingConfig(dataset);
  const suggestions = suggestLayerConfigurations(dataset);

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <span className="text-xl">{CATEGORY_ICONS[dataset.category]}</span>
          {dataset.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <h4 className="font-medium mb-2">Dataset Info</h4>
            <div className="space-y-1 text-sm">
              <div>Input Shape: {dataset.inputShape.join(' × ')}</div>
              <div>Output Classes: {dataset.numClasses}</div>
              <div>Training Samples: {dataset.sampleSize.toLocaleString()}</div>
              {dataset.testSize && (
                <div>Test Samples: {dataset.testSize.toLocaleString()}</div>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Recommended Settings</h4>
            <div className="space-y-1 text-sm">
              <div>Batch Size: {config.batchSize}</div>
              <div>Epochs: {config.epochs}</div>
              <div>Learning Rate: {config.learningRate}</div>
              <div>Data Augmentation: {config.dataAugmentation ? 'Yes' : 'No'}</div>
            </div>
          </div>
        </div>

        {dataset.recommendedArchitectures.length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium mb-2">Recommended Architectures</h4>
            <div className="flex flex-wrap gap-2">
              {dataset.recommendedArchitectures.map((arch, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                >
                  {arch}
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <h4 className="font-medium mb-2">Suggested Layer Parameters</h4>
          <div className="grid grid-cols-1 gap-2 text-sm">
            {Object.entries(suggestions).map(([layerType, params]) => (
              <div key={layerType} className="flex items-center gap-2">
                <span className="font-medium min-w-20">{layerType}:</span>
                <span className="text-gray-600">
                  {Object.entries(params as Record<string, any>)
                    .map(([key, value]) => `${key}=${value}`)
                    .join(', ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface DatasetSelectorInternalProps extends DatasetSelectorProps {
  searchTerm?: string;
}

export function DatasetSelector({ className = "", searchTerm = "" }: DatasetSelectorInternalProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDataset, setSelectedDataset] = useState<DatasetProfile | null>(null);
  const { addNodesAndEdges, setNodes, setEdges } = useFlowStore();

  let datasets = selectedCategory === 'all'
    ? getAllDatasets()
    : getDatasetsByCategory(selectedCategory as DatasetProfile['category']);

  // Filter by search term if provided
  if (searchTerm) {
    datasets = datasets.filter(dataset =>
      dataset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dataset.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  const handleDatasetSelect = (dataset: DatasetProfile) => {
    setSelectedDataset(dataset);
  };

  const handleApplyDataset = () => {
    if (!selectedDataset) return;

    try {
      // Create Input and Output nodes configured for the dataset
      const { inputNode, outputNode } = createDatasetNodes(selectedDataset, { x: 200, y: 100 });

      // Clear existing nodes and add the new ones
      setNodes([inputNode, outputNode]);
      setEdges([]);

      // Reset selection
      setSelectedDataset(null);

      // Could add a toast notification here in the future
      console.log(`Successfully configured network for ${selectedDataset.name}`);
    } catch (error) {
      console.error('Error applying dataset configuration:', error);
    }
  };

  const handleAddToExisting = () => {
    if (!selectedDataset) return;

    try {
      // Add nodes to existing canvas
      const { inputNode, outputNode } = createDatasetNodes(selectedDataset, { x: 50, y: 50 });
      addNodesAndEdges([inputNode, outputNode], []);

      // Reset selection
      setSelectedDataset(null);

      console.log(`Successfully added ${selectedDataset.name} nodes to existing network`);
    } catch (error) {
      console.error('Error adding dataset nodes:', error);
    }
  };

  return (
    <div className={cn("h-full flex flex-col w-full max-w-full", className)}>
      <div className="p-3 border-b">
        <h2 className="text-base font-semibold mb-1">Quick Start with Dataset</h2>
        <p className="text-xs text-gray-600">
          Select a dataset to auto-configure your network
        </p>
      </div>

      <div className="flex-1 overflow-auto p-3">
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        <div className="grid grid-cols-1 gap-2 mb-3">
          {datasets.map(dataset => (
            <DatasetCard
              key={dataset.id}
              dataset={dataset}
              onSelect={handleDatasetSelect}
            />
          ))}
        </div>

        {selectedDataset && (
          <>
            <DatasetInfo dataset={selectedDataset} />

            <div className="flex flex-col gap-2 mt-4">
              <Button onClick={handleApplyDataset} className="w-full">
                Replace Current Network
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleAddToExisting} className="flex-1">
                  Add to Existing
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedDataset(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
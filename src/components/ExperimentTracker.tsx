/**
 * Experiment Tracker Component
 * 
 * Provides UI for configuring and generating experiment tracking code
 * with MLflow and Weights & Biases integration.
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { 
  generateCompleteMLflowCode, 
  extractModelParameters,
  type ExperimentConfig as MLflowConfig 
} from "../lib/experiments/mlflow-generator";
import { 
  generateCompleteWandBCode,
  generateWandBSweepConfig,
  type WandBConfig 
} from "../lib/experiments/wandb-generator";
import { useFlowStore } from "../lib/flow-store";
import { parseGraphToDAG } from "../lib/dag-parser";
import { generateSequentialCode } from "../lib/code-generation";
import { getDatasetProfile } from "../lib/datasets/profiles";
import { cn } from "../lib/utils";

interface ExperimentTrackerProps {
  className?: string;
}

type TrackingProvider = 'mlflow' | 'wandb' | 'both';

interface ExperimentState {
  provider: TrackingProvider;
  experimentName: string;
  runName: string;
  projectName: string;
  entity: string;
  tags: string;
  notes: string;
  trackingUri: string;
  logModel: boolean;
  logMetrics: boolean;
  logParams: boolean;
  logGradients: boolean;
  watchModel: boolean;
}

const INITIAL_STATE: ExperimentState = {
  provider: 'mlflow',
  experimentName: 'neural_network_experiments',
  runName: '',
  projectName: 'neural-network-builder',
  entity: '',
  tags: 'blockdl,neural-network',
  notes: '',
  trackingUri: '',
  logModel: true,
  logMetrics: true,
  logParams: true,
  logGradients: false,
  watchModel: true,
};

function ProviderSelector({ 
  provider, 
  onProviderChange 
}: { 
  provider: TrackingProvider; 
  onProviderChange: (provider: TrackingProvider) => void;
}) {
  return (
    <div className="flex gap-2 mb-4">
      <Button
        variant={provider === 'mlflow' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onProviderChange('mlflow')}
        className="flex-1"
      >
        MLflow
      </Button>
      <Button
        variant={provider === 'wandb' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onProviderChange('wandb')}
        className="flex-1"
      >
        W&B
      </Button>
      <Button
        variant={provider === 'both' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onProviderChange('both')}
        className="flex-1"
      >
        Both
      </Button>
    </div>
  );
}

function ConfigurationForm({ 
  state, 
  onChange 
}: { 
  state: ExperimentState; 
  onChange: (updates: Partial<ExperimentState>) => void;
}) {
  return (
    <div className="space-y-3">
      {/* Basic Configuration */}
      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="text-xs font-medium text-gray-700 mb-1 block">
            Experiment Name
          </label>
          <Input
            value={state.experimentName}
            onChange={(e) => onChange({ experimentName: e.target.value })}
            placeholder="my_neural_network_experiment"
            className="text-xs"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-gray-700 mb-1 block">
            Run Name (optional)
          </label>
          <Input
            value={state.runName}
            onChange={(e) => onChange({ runName: e.target.value })}
            placeholder="mnist_cnn_v1"
            className="text-xs"
          />
        </div>

        {(state.provider === 'wandb' || state.provider === 'both') && (
          <>
            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                W&B Project Name
              </label>
              <Input
                value={state.projectName}
                onChange={(e) => onChange({ projectName: e.target.value })}
                placeholder="neural-network-builder"
                className="text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-700 mb-1 block">
                W&B Entity (optional)
              </label>
              <Input
                value={state.entity}
                onChange={(e) => onChange({ entity: e.target.value })}
                placeholder="your-username"
                className="text-xs"
              />
            </div>
          </>
        )}

        {(state.provider === 'mlflow' || state.provider === 'both') && (
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1 block">
              MLflow Tracking URI (optional)
            </label>
            <Input
              value={state.trackingUri}
              onChange={(e) => onChange({ trackingUri: e.target.value })}
              placeholder="http://localhost:5000"
              className="text-xs"
            />
          </div>
        )}

        <div>
          <label className="text-xs font-medium text-gray-700 mb-1 block">
            Tags (comma-separated)
          </label>
          <Input
            value={state.tags}
            onChange={(e) => onChange({ tags: e.target.value })}
            placeholder="blockdl,neural-network,experiment"
            className="text-xs"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-gray-700 mb-1 block">
            Notes (optional)
          </label>
          <Input
            value={state.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="Testing new architecture..."
            className="text-xs"
          />
        </div>
      </div>

      {/* Logging Options */}
      <div className="border-t pt-3">
        <h4 className="text-xs font-medium text-gray-700 mb-2">Logging Options</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={state.logModel}
              onChange={(e) => onChange({ logModel: e.target.checked })}
              className="w-3 h-3"
            />
            <span className="text-xs text-gray-600">Log trained model</span>
          </label>
          
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={state.logMetrics}
              onChange={(e) => onChange({ logMetrics: e.target.checked })}
              className="w-3 h-3"
            />
            <span className="text-xs text-gray-600">Log training metrics</span>
          </label>
          
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={state.logParams}
              onChange={(e) => onChange({ logParams: e.target.checked })}
              className="w-3 h-3"
            />
            <span className="text-xs text-gray-600">Log hyperparameters</span>
          </label>

          {(state.provider === 'wandb' || state.provider === 'both') && (
            <>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={state.logGradients}
                  onChange={(e) => onChange({ logGradients: e.target.checked })}
                  className="w-3 h-3"
                />
                <span className="text-xs text-gray-600">Log gradients (W&B)</span>
              </label>
              
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={state.watchModel}
                  onChange={(e) => onChange({ watchModel: e.target.checked })}
                  className="w-3 h-3"
                />
                <span className="text-xs text-gray-600">Watch model (W&B)</span>
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function GeneratedCodePreview({ 
  code, 
  title 
}: { 
  code: string; 
  title: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };

  return (
    <Card className="mt-4">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">{title}</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="text-xs"
          >
            {copied ? 'Copied!' : 'Copy'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <pre className="text-xs bg-gray-50 p-3 rounded overflow-auto max-h-64">
          <code>{code}</code>
        </pre>
      </CardContent>
    </Card>
  );
}

export function ExperimentTracker({ className = "" }: ExperimentTrackerProps) {
  const { nodes, edges } = useFlowStore();
  const [state, setState] = useState<ExperimentState>(INITIAL_STATE);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);

  const handleStateChange = (updates: Partial<ExperimentState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const generateExperimentCode = () => {
    try {
      // Parse the current graph
      const dagResult = parseGraphToDAG(nodes, edges);
      
      if (!dagResult.isValid) {
        setGeneratedCode('# Error: Invalid network structure\n# Please fix the network before generating experiment code');
        setShowPreview(true);
        return;
      }

      // Generate base model code
      const baseModelCode = generateSequentialCode(dagResult.orderedNodes, 'keras');
      
      // Extract dataset information
      const datasetId = nodes.find(node => node.data?.datasetId)?.data?.datasetId as string;
      const dataset = datasetId ? getDatasetProfile(datasetId) : undefined;
      
      // Extract model parameters
      const modelParams = extractModelParameters(dagResult.orderedNodes, 'keras', dataset);
      
      let finalCode = '';

      if (state.provider === 'mlflow' || state.provider === 'both') {
        const mlflowConfig: MLflowConfig = {
          experimentName: state.experimentName,
          runName: state.runName || `run_${Date.now()}`,
          trackingUri: state.trackingUri || undefined,
          tags: state.tags ? Object.fromEntries(state.tags.split(',').map((tag, i) => [`tag_${i}`, tag.trim()])) : undefined,
          logModel: state.logModel,
          logMetrics: state.logMetrics,
          logParams: state.logParams,
          logArtifacts: true,
        };

        const mlflowCode = generateCompleteMLflowCode(baseModelCode, mlflowConfig, modelParams);
        finalCode += mlflowCode;
      }

      if (state.provider === 'wandb' || state.provider === 'both') {
        if (state.provider === 'both') {
          finalCode += '\n\n# ============================================================================\n# Weights & Biases Integration\n# ============================================================================\n\n';
        }

        const wandbConfig: WandBConfig = {
          projectName: state.projectName,
          runName: state.runName || undefined,
          entity: state.entity || undefined,
          tags: state.tags ? state.tags.split(',').map(tag => tag.trim()) : undefined,
          notes: state.notes || undefined,
          logModel: state.logModel,
          logMetrics: state.logMetrics,
          logGradients: state.logGradients,
          watchModel: state.watchModel,
        };

        const wandbCode = generateCompleteWandBCode(baseModelCode, wandbConfig, modelParams);
        finalCode += wandbCode;
      }

      setGeneratedCode(finalCode);
      setShowPreview(true);
    } catch (error) {
      console.error('Error generating experiment code:', error);
      setGeneratedCode('# Error generating experiment tracking code\n# Please check your network configuration');
      setShowPreview(true);
    }
  };

  const generateSweepCode = () => {
    try {
      const dagResult = parseGraphToDAG(nodes, edges);
      if (!dagResult.isValid) return;

      const datasetId = nodes.find(node => node.data?.datasetId)?.data?.datasetId as string;
      const dataset = datasetId ? getDatasetProfile(datasetId) : undefined;
      const modelParams = extractModelParameters(dagResult.orderedNodes, 'keras', dataset);
      
      const sweepCode = generateWandBSweepConfig(modelParams);
      setGeneratedCode(sweepCode);
      setShowPreview(true);
    } catch (error) {
      console.error('Error generating sweep code:', error);
    }
  };

  if (nodes.length === 0) {
    return (
      <div className={cn("h-full flex items-center justify-center", className)}>
        <div className="text-center text-gray-500">
          <span className="text-4xl mb-2 block">🧪</span>
          <p className="text-sm">Add layers to enable experiment tracking</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("h-full overflow-auto p-4", className)}>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <span className="text-xl">🧪</span>
            Experiment Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ProviderSelector 
            provider={state.provider}
            onProviderChange={(provider) => handleStateChange({ provider })}
          />
          
          <ConfigurationForm 
            state={state}
            onChange={handleStateChange}
          />

          <div className="flex gap-2 mt-4">
            <Button 
              onClick={generateExperimentCode}
              className="flex-1"
            >
              Generate Tracking Code
            </Button>
            
            {(state.provider === 'wandb' || state.provider === 'both') && (
              <Button 
                variant="outline"
                onClick={generateSweepCode}
                className="flex-1"
              >
                Generate Sweep
              </Button>
            )}
          </div>

          {showPreview && generatedCode && (
            <GeneratedCodePreview 
              code={generatedCode}
              title={`${state.provider.toUpperCase()} Experiment Tracking Code`}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
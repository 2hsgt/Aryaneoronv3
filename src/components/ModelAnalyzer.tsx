/**
 * Model Analyzer Component
 * 
 * Provides real-time analysis of neural network architecture including
 * parameter count, memory usage, and performance estimates.
 */

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { parseGraphToDAG } from "../lib/dag-parser";
import { computeShapes } from "../lib/shape-computation";
import { 
  calculateTotalParameters, 
  formatParameterCount 
} from "../lib/analysis/parameter-counter";
import { 
  estimateModelMemory, 
  formatMemorySize, 
  estimateTrainingTime 
} from "../lib/analysis/memory-estimator";
import { useFlowStore } from "../lib/flow-store";
import { cn } from "../lib/utils";

interface ModelAnalyzerProps {
  className?: string;
}

interface AnalysisResult {
  totalParams: number;
  trainableParams: number;
  memoryUsage: {
    training: number;
    inference: number;
    activations: number;
    parameters: number;
  };
  trainingTime: {
    perEpoch: string;
    total: string;
    confidence: 'low' | 'medium' | 'high';
  };
  layerBreakdown: Array<{
    layer: string;
    params: number;
    activations: number;
    parameters: number;
  }>;
  isValid: boolean;
  errors: string[];
}

function MetricCard({ 
  title, 
  value, 
  subtitle, 
  icon,
  color = "blue" 
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: string;
  color?: "blue" | "green" | "purple" | "orange";
}) {
  const colorClasses = {
    blue: "bg-blue-50 border-blue-200 text-blue-700",
    green: "bg-green-50 border-green-200 text-green-700",
    purple: "bg-purple-50 border-purple-200 text-purple-700",
    orange: "bg-orange-50 border-orange-200 text-orange-700",
  };

  return (
    <Card className={cn("border-2", colorClasses[color])}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subtitle && <p className="text-xs opacity-75">{subtitle}</p>}
          </div>
          <span className="text-2xl">{icon}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function LayerBreakdown({ 
  breakdown 
}: { 
  breakdown: AnalysisResult['layerBreakdown'] 
}) {
  const totalParams = breakdown.reduce((sum, layer) => sum + layer.params, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Layer Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {breakdown.map((layer, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <div className="flex-1">
                <span className="text-sm font-medium">{layer.layer}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="text-right">
                  <div className="font-medium">{formatParameterCount(layer.params)}</div>
                  <div className="text-xs text-gray-500">
                    {totalParams > 0 ? `${((layer.params / totalParams) * 100).toFixed(1)}%` : '0%'}
                  </div>
                </div>
                <div className="w-16 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ 
                      width: totalParams > 0 ? `${(layer.params / totalParams) * 100}%` : '0%' 
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function PerformanceInsights({ analysis }: { analysis: AnalysisResult }) {
  const insights: string[] = [];

  // Parameter-based insights
  if (analysis.totalParams < 10_000) {
    insights.push("💡 Small model - fast training and inference");
  } else if (analysis.totalParams > 1_000_000) {
    insights.push("⚠️ Large model - consider regularization and longer training");
  }

  // Memory-based insights
  if (analysis.memoryUsage.training > 1_000_000_000) { // > 1GB
    insights.push("🔥 High memory usage - consider reducing batch size");
  }

  // Architecture-specific insights
  const hasConv = analysis.layerBreakdown.some(layer => layer.layer.includes('Conv'));
  const hasDense = analysis.layerBreakdown.some(layer => layer.layer.includes('Dense'));
  
  if (hasConv && hasDense) {
    insights.push("🏗️ Hybrid architecture - good for feature extraction + classification");
  }

  if (insights.length === 0) {
    insights.push("✅ Architecture looks well-balanced");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Performance Insights</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {insights.map((insight, index) => (
            <div key={index} className="flex items-start gap-2 p-2 bg-gray-50 rounded-lg">
              <span className="text-sm">{insight}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">Training Time Estimate</h4>
          <div className="text-sm text-blue-700">
            <div>Per Epoch: {analysis.trainingTime.perEpoch}</div>
            <div>Total (10 epochs): {analysis.trainingTime.total}</div>
            <div className="text-xs mt-1">
              Confidence: {analysis.trainingTime.confidence} 
              {analysis.trainingTime.confidence === 'low' && " (highly dependent on hardware)"}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ModelAnalyzer({ className = "" }: ModelAnalyzerProps) {
  const { nodes, edges } = useFlowStore();
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const analyzeModel = () => {
      if (nodes.length === 0) {
        setAnalysis(null);
        return;
      }

      try {
        // Parse the graph
        const dagResult = parseGraphToDAG(nodes, edges);
        
        if (!dagResult.isValid) {
          setAnalysis({
            totalParams: 0,
            trainableParams: 0,
            memoryUsage: { training: 0, inference: 0, activations: 0, parameters: 0 },
            trainingTime: { perEpoch: "0s", total: "0s", confidence: 'low' },
            layerBreakdown: [],
            isValid: false,
            errors: dagResult.errors,
          });
          return;
        }

        // Compute shapes
        const { nodeShapes } = computeShapes(dagResult, "(28, 28, 1)");
        
        // Calculate parameters
        const parameterAnalysis = calculateTotalParameters(dagResult.orderedNodes, nodeShapes);
        
        // Estimate memory usage
        const memoryAnalysis = estimateModelMemory(
          dagResult.orderedNodes,
          nodeShapes,
          parameterAnalysis.layerBreakdown,
          32 // default batch size
        );

        // Estimate training time
        const timeAnalysis = estimateTrainingTime(
          parameterAnalysis.totalParams,
          60000, // default dataset size (like MNIST)
          10,    // default epochs
          32     // default batch size
        );

        // Combine breakdown data
        const combinedBreakdown = parameterAnalysis.layerBreakdown.map((paramLayer, index) => ({
          layer: paramLayer.layer,
          params: paramLayer.params,
          activations: memoryAnalysis.breakdown[index]?.activations || 0,
          parameters: memoryAnalysis.breakdown[index]?.parameters || 0,
        }));

        setAnalysis({
          totalParams: parameterAnalysis.totalParams,
          trainableParams: parameterAnalysis.trainableParams,
          memoryUsage: {
            training: memoryAnalysis.totalTrainingMemory,
            inference: memoryAnalysis.totalInferenceMemory,
            activations: memoryAnalysis.activationMemory,
            parameters: memoryAnalysis.parameterMemory,
          },
          trainingTime: {
            perEpoch: timeAnalysis.estimatedTimePerEpoch,
            total: timeAnalysis.estimatedTotalTime,
            confidence: timeAnalysis.confidence,
          },
          layerBreakdown: combinedBreakdown,
          isValid: true,
          errors: [],
        });

      } catch (error) {
        console.error("Analysis error:", error);
        setAnalysis({
          totalParams: 0,
          trainableParams: 0,
          memoryUsage: { training: 0, inference: 0, activations: 0, parameters: 0 },
          trainingTime: { perEpoch: "0s", total: "0s", confidence: 'low' },
          layerBreakdown: [],
          isValid: false,
          errors: ["Analysis failed"],
        });
      }
    };

    analyzeModel();
  }, [nodes, edges]);

  if (!analysis) {
    return (
      <div className={cn("h-full flex items-center justify-center", className)}>
        <div className="text-center text-gray-500">
          <span className="text-4xl mb-2 block">📊</span>
          <p>Add layers to see model analysis</p>
        </div>
      </div>
    );
  }

  if (!analysis.isValid) {
    return (
      <div className={cn("h-full p-4", className)}>
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-700">Analysis Error</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {analysis.errors.map((error, index) => (
                <div key={index} className="text-red-600 text-sm">
                  • {error}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={cn("h-full overflow-auto p-4 space-y-4", className)}>
      <div className="grid grid-cols-2 gap-4">
        <MetricCard
          title="Total Parameters"
          value={formatParameterCount(analysis.totalParams)}
          subtitle={`${analysis.totalParams.toLocaleString()} parameters`}
          icon="🔢"
          color="blue"
        />
        
        <MetricCard
          title="Training Memory"
          value={formatMemorySize(analysis.memoryUsage.training)}
          subtitle="Estimated GPU memory"
          icon="💾"
          color="green"
        />
        
        <MetricCard
          title="Inference Memory"
          value={formatMemorySize(analysis.memoryUsage.inference)}
          subtitle="Production memory"
          icon="⚡"
          color="purple"
        />
        
        <MetricCard
          title="Training Time"
          value={analysis.trainingTime.perEpoch}
          subtitle={`${analysis.trainingTime.confidence} confidence`}
          icon="⏱️"
          color="orange"
        />
      </div>

      <LayerBreakdown breakdown={analysis.layerBreakdown} />
      
      <PerformanceInsights analysis={analysis} />
    </div>
  );
}
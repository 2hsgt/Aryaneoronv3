import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Loader2, Copy, Check, AlertCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useFlowStore } from "../lib/flow-store";
import type { Node, Edge } from "@xyflow/react";

interface ArchitectureSuggestion {
  id: string;
  name: string;
  description: string;
  layers: Array<{
    type: string;
    params: Record<string, any>;
  }>;
}

interface NetworkInsight {
  id: string;
  title: string;
  description: string;
  severity: "info" | "warning" | "error";
  recommendation: string;
}

export function AIAssistant() {
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<ArchitectureSuggestion[]>([]);
  const [insights, setInsights] = useState<NetworkInsight[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"suggestions" | "insights">("suggestions");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { nodes, edges, addNodesAndEdges } = useFlowStore();

  // Generate network insights based on current architecture
  useEffect(() => {
    const newInsights: NetworkInsight[] = [];
    
    // Check for common architecture issues
    if (nodes.length > 0) {
      // Check if there's an Input layer
      const hasInput = nodes.some(node => node.data.type === "Input");
      if (!hasInput) {
        newInsights.push({
          id: "missing-input",
          title: "Missing Input Layer",
          description: "Your network doesn't have an Input layer",
          severity: "warning",
          recommendation: "Add an Input layer to define your data shape"
        });
      }
      
      // Check if there's an Output layer
      const hasOutput = nodes.some(node => node.data.type === "Output");
      if (!hasOutput && nodes.length > 2) {
        newInsights.push({
          id: "missing-output",
          title: "Missing Output Layer",
          description: "Your network doesn't have an Output layer",
          severity: "warning",
          recommendation: "Add an Output layer to define your task type"
        });
      }
      
      // Check for disconnected nodes
      const connectedNodeIds = new Set<string>();
      edges.forEach(edge => {
        connectedNodeIds.add(edge.source);
        connectedNodeIds.add(edge.target);
      });
      
      const disconnectedNodes = nodes.filter(node => !connectedNodeIds.has(node.id));
      if (disconnectedNodes.length > 0) {
        newInsights.push({
          id: "disconnected-nodes",
          title: "Disconnected Nodes",
          description: `${disconnectedNodes.length} node(s) are not connected`,
          severity: "warning",
          recommendation: "Connect all nodes to form a complete network"
        });
      }
      
      // Check for layer sequence issues
      const layerTypes = nodes.map(node => node.data.type);
      if (layerTypes.includes("Dense") && !layerTypes.includes("Flatten")) {
        const convLayers = layerTypes.filter(type => type.includes("Conv"));
        if (convLayers.length > 0) {
          newInsights.push({
            id: "missing-flatten",
            title: "Missing Flatten Layer",
            description: "Dense layer after Conv layers needs Flatten layer",
            severity: "warning",
            recommendation: "Add a Flatten layer before Dense layers"
          });
        }
      }
    }
    
    setInsights(newInsights);
  }, [nodes, edges]);

  // Mock AI suggestions - in a real implementation, this would call a backend API
  const generateSuggestions = (input: string): ArchitectureSuggestion[] => {
    const lowerInput = input.toLowerCase();
    
    // Brain tumor classification suggestions
    if (lowerInput.includes("brain tumor") || lowerInput.includes("brain") || lowerInput.includes("tumor")) {
      return [
        {
          id: "vgg-like",
          name: "VGG-like CNN",
          description: "Simple but effective CNN architecture with small convolutional filters and max pooling, suitable for brain tumor classification.",
          layers: [
            { type: "Input", params: { inputType: "image_color", height: 224, width: 224, channels: 3 } },
            { type: "Conv2D", params: { filters: 32, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 32, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Conv2D", params: { filters: 64, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 64, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Conv2D", params: { filters: 128, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 128, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Flatten", params: {} },
            { type: "Dense", params: { units: 128, activation: "relu" } },
            { type: "Dropout", params: { rate: 0.5 } },
            { type: "Dense", params: { units: 3, activation: "softmax" } }, // 3 tumor classes
            { type: "Output", params: { outputType: "multiclass" } }
          ]
        },
        {
          id: "resnet-like",
          name: "ResNet-like CNN",
          description: "CNN with residual connections that helps with gradient flow and training deeper networks for better brain tumor classification accuracy.",
          layers: [
            { type: "Input", params: { inputType: "image_color", height: 224, width: 224, channels: 3 } },
            { type: "Conv2D", params: { filters: 64, kernel_size: "(7,7)", strides: "(2,2)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(3,3)", strides: "(2,2)" } },
            // Residual blocks would go here in a full implementation
            { type: "Conv2D", params: { filters: 64, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 64, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 128, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 128, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Flatten", params: {} },
            { type: "Dense", params: { units: 256, activation: "relu" } },
            { type: "Dropout", params: { rate: 0.5 } },
            { type: "Dense", params: { units: 3, activation: "softmax" } },
            { type: "Output", params: { outputType: "multiclass" } }
          ]
        },
        {
          id: "efficient",
          name: "Efficient CNN",
          description: "Lightweight CNN optimized for performance with fewer parameters, ideal for faster training and inference on brain tumor datasets.",
          layers: [
            { type: "Input", params: { inputType: "image_color", height: 224, width: 224, channels: 3 } },
            { type: "Conv2D", params: { filters: 32, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Conv2D", params: { filters: 64, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Conv2D", params: { filters: 128, kernel_size: "(3,3)", activation: "relu" } },
            { type: "GlobalAveragePooling2D", params: {} },
            { type: "Dense", params: { units: 64, activation: "relu" } },
            { type: "Dropout", params: { rate: 0.3 } },
            { type: "Dense", params: { units: 3, activation: "softmax" } },
            { type: "Output", params: { outputType: "multiclass" } }
          ]
        }
      ];
    }
    
    // Generic image classification suggestions
    if (lowerInput.includes("image") || lowerInput.includes("classify") || lowerInput.includes("cnn")) {
      return [
        {
          id: "simple-cnn",
          name: "Simple CNN",
          description: "Basic CNN architecture for image classification tasks with standard convolutional and pooling layers.",
          layers: [
            { type: "Input", params: { inputType: "image_color", height: 224, width: 224, channels: 3 } },
            { type: "Conv2D", params: { filters: 32, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Conv2D", params: { filters: 64, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Flatten", params: {} },
            { type: "Dense", params: { units: 128, activation: "relu" } },
            { type: "Dense", params: { units: 10, activation: "softmax" } },
            { type: "Output", params: { outputType: "multiclass" } }
          ]
        },
        {
          id: "deep-cnn",
          name: "Deep CNN",
          description: "Deeper CNN architecture with more layers for complex image classification tasks.",
          layers: [
            { type: "Input", params: { inputType: "image_color", height: 224, width: 224, channels: 3 } },
            { type: "Conv2D", params: { filters: 32, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 32, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Conv2D", params: { filters: 64, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 64, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Conv2D", params: { filters: 128, kernel_size: "(3,3)", activation: "relu" } },
            { type: "Conv2D", params: { filters: 128, kernel_size: "(3,3)", activation: "relu" } },
            { type: "AveragePooling2D", params: { pool_size: "(2,2)" } },
            { type: "Flatten", params: {} },
            { type: "Dense", params: { units: 256, activation: "relu" } },
            { type: "Dropout", params: { rate: 0.5 } },
            { type: "Dense", params: { units: 10, activation: "softmax" } },
            { type: "Output", params: { outputType: "multiclass" } }
          ]
        }
      ];
    }
    
    // Default suggestions
    return [
      {
        id: "basic-dense",
        name: "Basic Dense Network",
        description: "Simple fully connected network for flat data classification.",
        layers: [
          { type: "Input", params: { inputType: "flat_data", flatSize: 784 } },
          { type: "Dense", params: { units: 128, activation: "relu" } },
          { type: "Dense", params: { units: 64, activation: "relu" } },
          { type: "Dense", params: { units: 10, activation: "softmax" } },
          { type: "Output", params: { outputType: "multiclass" } }
        ]
      },
      {
        id: "regularized-dense",
        name: "Regularized Dense Network",
        description: "Dense network with dropout for preventing overfitting.",
        layers: [
          { type: "Input", params: { inputType: "flat_data", flatSize: 784 } },
          { type: "Dense", params: { units: 128, activation: "relu" } },
          { type: "Dropout", params: { rate: 0.2 } },
          { type: "Dense", params: { units: 64, activation: "relu" } },
          { type: "Dropout", params: { rate: 0.2 } },
          { type: "Dense", params: { units: 10, activation: "softmax" } },
          { type: "Output", params: { outputType: "multiclass" } }
        ]
      }
    ];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading) return;

    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newSuggestions = generateSuggestions(userInput);
    setSuggestions(newSuggestions);
    setIsLoading(false);
  };

  const generateUniqueId = () => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const createNodesAndEdges = (layers: ArchitectureSuggestion['layers']) => {
    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];
    let previousNodeId: string | null = null;
    let yPos = 100;
    const xPos = 300;

    layers.forEach((layer, index) => {
      const nodeId = `${layer.type.toLowerCase()}-${generateUniqueId()}`;
      
      const node: Node = {
        id: nodeId,
        type: "layerNode",
        position: { x: xPos, y: yPos },
        data: {
          type: layer.type,
          params: layer.params,
          hasShapeError: false,
        },
        measured: {
          width: 177,
          height: 79,
        },
      };

      newNodes.push(node);
      
      // Create edge from previous node
      if (previousNodeId) {
        const edgeId = `e${previousNodeId}-${nodeId}`;
        newEdges.push({
          id: edgeId,
          source: previousNodeId,
          target: nodeId,
          type: "smoothstep",
          style: { strokeWidth: 2, stroke: "#6b7280" },
        });
      }
      
      previousNodeId = nodeId;
      yPos += 150;
    });

    return { nodes: newNodes, edges: newEdges };
  };

  const handleGenerateArchitecture = (layers: ArchitectureSuggestion['layers']) => {
    const { nodes, edges } = createNodesAndEdges(layers);
    addNodesAndEdges(nodes, edges);
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const generateCodePreview = (layers: ArchitectureSuggestion['layers']) => {
    return layers.map(layer => `${layer.type}(${Object.entries(layer.params).map(([key, value]) => `${key}=${typeof value === 'string' ? `'${value}'` : value}`).join(', ')})`).join('\n');
  };

  const getInsightIcon = (severity: string) => {
    switch (severity) {
      case "error": return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "warning": return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default: return <AlertCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const getInsightColor = (severity: string) => {
    switch (severity) {
      case "error": return "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/30";
      case "warning": return "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/30";
      default: return "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/30";
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-background">
      <div className="flex-shrink-0 p-4 border-b border-slate-200 dark:border-border">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-500" />
          AI Architecture Assistant
        </h2>
        <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">
          Get AI-powered suggestions and insights for your neural network
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex-shrink-0 border-b border-slate-200 dark:border-border">
        <div className="flex">
          <button
            onClick={() => setActiveTab("suggestions")}
            className={`flex-1 px-4 py-2 text-sm font-medium ${
              activeTab === "suggestions"
                ? "text-blue-600 border-b-2 border-blue-500 dark:text-blue-400"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Architecture Suggestions
          </button>
          <button
            onClick={() => setActiveTab("insights")}
            className={`flex-1 px-4 py-2 text-sm font-medium flex items-center gap-2 ${
              activeTab === "insights"
                ? "text-blue-600 border-b-2 border-blue-500 dark:text-blue-400"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            Network Insights
            {insights.length > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {insights.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "suggestions" ? (
          <>
            <form onSubmit={handleSubmit} className="mb-6">
              <div className="flex gap-2">
                <Textarea
                  ref={textareaRef}
                  value={userInput}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setUserInput(e.target.value)}
                  placeholder="Describe your problem (e.g., 'I want to classify brain tumor images')..."
                  className="flex-1 min-h-[100px] resize-none"
                  disabled={isLoading}
                />
                <Button 
                  type="submit" 
                  disabled={isLoading || !userInput.trim()}
                  className="h-fit self-end"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </form>

            {suggestions.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-medium text-slate-900 dark:text-slate-100">
                  Architecture Suggestions
                </h3>
                
                {suggestions.map((suggestion) => (
                  <div 
                    key={suggestion.id} 
                    className="border border-slate-200 rounded-lg p-4 bg-white dark:bg-card dark:border-border"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-slate-900 dark:text-slate-100">
                          {suggestion.name}
                        </h4>
                        <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">
                          {suggestion.description}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleGenerateArchitecture(suggestion.layers)}
                        className="whitespace-nowrap"
                      >
                        Generate
                      </Button>
                    </div>
                    
                    <div className="mt-3 relative">
                      <pre className="text-xs bg-slate-100 p-3 rounded overflow-x-auto dark:bg-slate-800/50">
                        {generateCodePreview(suggestion.layers)}
                      </pre>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-2 right-2 h-6 w-6"
                        onClick={() => copyToClipboard(generateCodePreview(suggestion.layers), suggestion.id)}
                      >
                        {copiedId === suggestion.id ? (
                          <Check className="h-3 w-3 text-green-500" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {suggestions.length === 0 && !isLoading && (
              <div className="text-center py-8">
                <Sparkles className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600" />
                <h3 className="mt-4 font-medium text-slate-900 dark:text-slate-100">
                  AI Architecture Assistant
                </h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Describe your machine learning problem above to get architecture suggestions.
                  For example: "I want to classify brain tumor images"
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <h3 className="font-medium text-slate-900 dark:text-slate-100">
              Network Insights
            </h3>
            
            {insights.length > 0 ? (
              insights.map((insight) => (
                <div 
                  key={insight.id} 
                  className={`border rounded-lg p-4 ${getInsightColor(insight.severity)}`}
                >
                  <div className="flex items-start gap-2">
                    {getInsightIcon(insight.severity)}
                    <div className="flex-1">
                      <h4 className="font-medium text-sm text-slate-900 dark:text-foreground">
                        {insight.title}
                      </h4>
                      <p className="text-sm text-slate-600 mt-1 dark:text-slate-300">
                        {insight.description}
                      </p>
                      <div className="mt-2 text-xs text-slate-700 bg-white/50 p-2 rounded dark:bg-slate-800/50 dark:text-slate-300">
                        <span className="font-medium">Recommendation:</span> {insight.recommendation}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Check className="h-12 w-12 mx-auto text-green-500" />
                <h3 className="mt-4 font-medium text-slate-900 dark:text-slate-100">
                  No Issues Detected
                </h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Your neural network architecture looks good! Continue building or ask for suggestions.
                </p>
              </div>
            )}
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 dark:bg-blue-900/30 dark:border-blue-800">
              <div className="flex items-start gap-2">
                <Sparkles className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-slate-900 dark:text-foreground">
                    Current Network Summary
                  </h4>
                  <p className="text-sm text-slate-600 mt-1 dark:text-slate-300">
                    {nodes.length} layers, {edges.length} connections
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[...new Set(nodes.map(node => node.data.type))].map(type => (
                      <span 
                        key={type} 
                        className="text-xs px-2 py-1 bg-white rounded-full border border-slate-200 dark:bg-slate-800 dark:border-slate-700"
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
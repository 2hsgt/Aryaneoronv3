import { useState, useEffect } from "react";
import { Sparkles, Loader2, Check, X } from "lucide-react";
import { Button } from "./ui/button";
import { useFlowStore } from "../lib/flow-store";

interface AIHelperProps {
  layerType: string;
  onAddToCanvas: () => void;
  onClose: () => void;
}

interface AISuggestion {
  id: string;
  title: string;
  description: string;
  recommendation: string;
  params: Record<string, any>;
}

export function AIHelper({ layerType, onAddToCanvas, onClose }: AIHelperProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [appliedSuggestions, setAppliedSuggestions] = useState<Set<string>>(new Set());
  const { nodes } = useFlowStore();

  // Mock AI suggestions - in a real implementation, this would call a backend API
  const generateSuggestions = (type: string): AISuggestion[] => {
    // Get context from existing nodes
    const existingLayers = nodes.map(node => node.data.type);
    
    switch (type) {
      case "Conv2D":
        return [
          {
            id: "conv-filters",
            title: "Filter Count Suggestion",
            description: "Based on your network architecture",
            recommendation: existingLayers.includes("Input") 
              ? "Try 32 filters for the first Conv2D layer to detect basic features" 
              : "Consider 64 filters for deeper layers to capture complex patterns",
            params: { filters: existingLayers.includes("Input") ? 32 : 64 }
          },
          {
            id: "conv-kernel",
            title: "Kernel Size Recommendation",
            description: "Optimal for feature detection",
            recommendation: "Use (3,3) kernel size for better feature localization",
            params: { kernel_size: "(3,3)" }
          },
          {
            id: "conv-activation",
            title: "Activation Function",
            description: "Best practices for CNNs",
            recommendation: "ReLU is recommended for faster training and better performance",
            params: { activation: "relu" }
          }
        ];
      
      case "Dense":
        return [
          {
            id: "dense-units",
            title: "Unit Count Suggestion",
            description: "Based on your network complexity",
            recommendation: existingLayers.length > 3 
              ? "Try 128 units for a good balance of capacity and efficiency" 
              : "Start with 64 units for simpler networks",
            params: { units: existingLayers.length > 3 ? 128 : 64 }
          },
          {
            id: "dense-activation",
            title: "Activation Function",
            description: "For classification tasks",
            recommendation: "Use ReLU for hidden layers, Softmax for output layers",
            params: { activation: "relu" }
          }
        ];
      
      case "Dropout":
        return [
          {
            id: "dropout-rate",
            title: "Dropout Rate",
            description: "Regularization strength",
            recommendation: "0.2-0.5 for hidden layers, 0.1-0.3 for earlier layers",
            params: { rate: existingLayers.length > 2 ? 0.5 : 0.2 }
          }
        ];
      
      case "Input":
        return [
          {
            id: "input-shape",
            title: "Input Shape",
            description: "For image classification",
            recommendation: "Use (224, 224, 3) for standard RGB images",
            params: { inputType: "image_color", height: 224, width: 224, channels: 3 }
          }
        ];
      
      default:
        return [
          {
            id: "general-tip",
            title: "General Tip",
            description: "Best practice recommendation",
            recommendation: `The ${type} layer is commonly used in this position of neural networks`,
            params: {}
          }
        ];
    }
  };

  useEffect(() => {
    // Simulate AI processing delay
    const timer = setTimeout(() => {
      const newSuggestions = generateSuggestions(layerType);
      setSuggestions(newSuggestions);
      setIsLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [layerType, nodes]);

  const applySuggestion = (suggestion: AISuggestion) => {
    setAppliedSuggestions(prev => new Set(prev).add(suggestion.id));
  };

  const applyAllSuggestions = () => {
    suggestions.forEach(suggestion => {
      setAppliedSuggestions(prev => new Set(prev).add(suggestion.id));
    });
  };

  return (
    <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-lg p-4 w-80">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-500" />
          <h3 className="font-medium text-slate-900 dark:text-foreground">
            AI Assistant for {layerType}
          </h3>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-6 w-6 p-0"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500 mb-2" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            AI is analyzing your network...
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3 mb-4">
            {suggestions.map((suggestion) => (
              <div 
                key={suggestion.id} 
                className="border border-slate-200 dark:border-border rounded-md p-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-sm text-slate-900 dark:text-foreground">
                      {suggestion.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
                      {suggestion.description}
                    </p>
                  </div>
                  {appliedSuggestions.has(suggestion.id) ? (
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-1" />
                  ) : (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-6 px-2 text-xs"
                      onClick={() => applySuggestion(suggestion)}
                    >
                      Apply
                    </Button>
                  )}
                </div>
                <p className="text-sm mt-2 text-slate-700 dark:text-slate-300">
                  {suggestion.recommendation}
                </p>
                {Object.keys(suggestion.params).length > 0 && (
                  <div className="mt-2 text-xs bg-slate-100 dark:bg-slate-800 p-2 rounded">
                    <span className="font-medium">Suggested params:</span>{" "}
                    {Object.entries(suggestion.params)
                      .map(([key, value]) => `${key}=${value}`)
                      .join(", ")}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button 
              size="sm" 
              className="flex-1"
              onClick={applyAllSuggestions}
              disabled={appliedSuggestions.size === suggestions.length}
            >
              Apply All
            </Button>
            <Button 
              size="sm" 
              className="flex-1"
              onClick={onAddToCanvas}
            >
              Add to Canvas
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
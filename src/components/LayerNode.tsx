import { useState } from "react";
import { Handle, Position, useReactFlow } from "@xyflow/react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";
import { Trash2, Sparkles, AlertCircle } from "lucide-react";
import { getDefaultParams, getLayerFormSpec } from "../lib/layers/parameters";
import { getLayerCategoryColors } from "../lib/categories";
import { getLayerIcon } from "../lib/layer-definitions";
import {
  getParameterDisplayValues,
  getTotalParameterCount,
} from "../lib/layer-display";
import type { LayerParamValue } from "../lib/layers/parameters";
import type { LayerFormField } from "../lib/layers/parameters";

interface LayerNodeData {
  type: string;
  params: Record<string, LayerParamValue>;
  hasShapeError?: boolean;
  shapeErrorMessage?: string;
}

interface LayerNodeProps {
  id: string;
  data: LayerNodeData;
}

export function LayerNode({ id, data }: LayerNodeProps) {
  const {
    type,
    params = getDefaultParams(data.type),
    hasShapeError,
    shapeErrorMessage,
  } = data;
  const [isOpen, setIsOpen] = useState(false);
  const [editParams, setEditParams] = useState(params);
  const { updateNodeData, deleteElements } = useReactFlow();

  const formSpec = getLayerFormSpec(type);
  const icon = getLayerIcon(type);
  const categoryColors = getLayerCategoryColors(type);
  const visibleParams = getParameterDisplayValues(type, params);
  const totalParams = getTotalParameterCount(type);
  const showMoreIndicator = type !== "Input" && totalParams > 3;

  // Get AI suggestions for this layer type
  const getAISuggestions = () => {
    switch (type) {
      case "Conv2D":
        return {
          title: "Conv2D Best Practices",
          suggestions: [
            "Use 3x3 kernels for better feature localization",
            "Start with 32-64 filters in early layers",
            "Apply ReLU activation for faster training"
          ]
        };
      case "Dense":
        return {
          title: "Dense Layer Tips",
          suggestions: [
            "Use ReLU activation in hidden layers",
            "Consider dropout for regularization",
            "Match output units to your task (e.g., 10 for 10-class classification)"
          ]
        };
      case "Dropout":
        return {
          title: "Dropout Recommendations",
          suggestions: [
            "Use 0.2-0.5 for hidden layers",
            "Lower rates (0.1-0.3) for earlier layers",
            "Avoid dropout in output layers"
          ]
        };
      default:
        return {
          title: "General Tips",
          suggestions: [
            `The ${type} layer is commonly used in this position`,
            "Check connections to ensure proper data flow",
            "Review parameters for optimal performance"
          ]
        };
    }
  };

  const aiSuggestions = getAISuggestions();

  const handleDoubleClick = () => {
    setIsOpen(true);
    setEditParams({ ...params });
  };

  const handleSave = () => {
    updateNodeData(id, { ...data, params: editParams });
    setIsOpen(false);
  };

  const handleCancel = () => {
    setEditParams({ ...params });
    setIsOpen(false);
  };

  const handleDelete = () => {
    deleteElements({ nodes: [{ id }] });
  };

  const renderParamEditor = (field: LayerFormField) => {
    const { key, label, type, options, min, max, step, show } = field;

    if (show && !show(editParams)) return null;

    const updateParam = (newValue: string | number) => {
      setEditParams((prev) => ({ ...prev, [key]: newValue }));
    };

    if (type === "select") {
      const currentValue = editParams[key]?.toString() || "";
      const selectValue =
        currentValue === "" && key === "activation" ? "none" : currentValue;

      return (
        <div key={key} className="space-y-1">
          <Label htmlFor={key} className="text-xs">
            {label}
          </Label>
          <Select value={selectValue} onValueChange={updateParam}>
            <SelectTrigger className="h-8">
              <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );
    }

    return (
      <div key={key} className="space-y-1">
        <Label htmlFor={key} className="text-xs">
          {label}
        </Label>
        <Input
          id={key}
          type={type}
          value={editParams[key]?.toString() || ""}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const value =
              type === "number" && e.target.value !== ""
                ? Number(e.target.value)
                : e.target.value;
            updateParam(value);
          }}
          className="h-8"
        />
      </div>
    );
  };

  const getNodeClasses = () => {
    const base =
      "flex flex-col px-2.5 py-2 rounded-md shadow-sm border-2 hover:shadow-md transition-all duration-300 cursor-pointer hover:scale-[1.02] min-w-[120px] max-w-[200px]";

    if (hasShapeError) {
      return `${base} border-red-500 hover:border-red-600 hover:shadow-red-200/50 bg-red-50 dark:bg-red-900/30 dark:border-red-700 dark:hover:border-red-600 dark:hover:shadow-red-900/40`;
    }

    // Use category colors directly, which now include dark mode variants
    return `${base} ${categoryColors.border} ${categoryColors.hover} ${categoryColors.bg}`;
  };

  const getHandleClasses = (isError: boolean, color: string) =>
    `w-4 h-4 border-2 border-white shadow-sm ${
      isError ? "!bg-red-500" : color
    } dark:border-background`;

  return (
    <div className="layer-node">
      {type !== "Input" && (
        <Handle
          type="target"
          position={Position.Top}
          className={getHandleClasses(!!hasShapeError, "!bg-blue-500")}
        />
      )}

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <div className="relative group">
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                handleDelete();
              }}
              className="absolute -top-2 -right-2 z-10 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg hover:shadow-xl hover:scale-110"
              title="Delete this block"
            >
              <Trash2 className="h-3 w-3" />
            </button>

            <div
              className={getNodeClasses()}
              onDoubleClick={handleDoubleClick}
              title={
                hasShapeError
                  ? `Shape Error: ${shapeErrorMessage}`
                  : `${type} - Double click to edit`
              }
            >
              <div
                className={`flex items-center gap-2 ${
                  visibleParams.length === 0 && !hasShapeError
                    ? "justify-center"
                    : ""
                }`}
              >
                <span className="text-base group-hover:scale-110 transition-transform duration-200 flex-shrink-0">
                  {icon}
                </span>
                <span
                  className={`font-semibold text-sm truncate ${
                    hasShapeError ? "text-red-700 dark:text-red-400" : "text-slate-700 dark:text-foreground"
                  }`}
                >
                  {type}
                </span>
                {params.multiplier && Number(params.multiplier) > 1 && (
                  <span
                    className="bg-indigo-500 text-white text-xs px-1.5 py-0.5 rounded-full font-bold flex-shrink-0"
                    title={`This layer will be repeated ${params.multiplier} times`}
                  >
                    ×{params.multiplier}
                  </span>
                )}
                {hasShapeError && (
                  <span
                    className="text-red-500 text-sm font-bold flex-shrink-0"
                    title={`Shape Error: ${shapeErrorMessage}`}
                  >
                    ⚠️
                  </span>
                )}
                {/* AI Suggestion Indicator */}
                <Sparkles className="h-3 w-3 text-blue-500 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              {visibleParams.length > 0 && (
                <div className="flex gap-1 mt-2 overflow-hidden">
                  <div className="flex gap-1 flex-1 min-w-0">
                    {visibleParams
                      .slice(0, showMoreIndicator ? 2 : 3)
                      .map((param, index) => (
                        <span
                          key={index}
                          className="text-xs text-slate-600 bg-white/70 px-2 py-0.5 rounded-md truncate flex-shrink-0 max-w-[80px] dark:bg-slate-800/70 dark:text-slate-300"
                          title={param}
                        >
                          {param}
                        </span>
                      ))}
                  </div>
                  {showMoreIndicator && (
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium flex-shrink-0 dark:bg-slate-800 dark:text-slate-300">
                      +{totalParams - 2} more
                    </span>
                  )}
                </div>
              )}

              {hasShapeError && shapeErrorMessage && (
                <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-md border border-red-200 mt-2 dark:text-red-300 dark:bg-red-900/30 dark:border-red-800">
                  {shapeErrorMessage}
                </div>
              )}
            </div>
          </div>
        </PopoverTrigger>

        <PopoverContent className="w-80" side="right" align="start">
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium text-sm flex items-center gap-2">
                <span>{icon}</span>
                Edit {type} Layer
              </h4>
              <p className="text-xs text-muted-foreground">
                Configure the parameters for this layer.
              </p>
            </div>

            <div className="space-y-3">{formSpec.map(renderParamEditor)}</div>

            {/* AI Suggestions Section */}
            <div className="border-t border-slate-200 dark:border-border pt-3">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-blue-500" />
                <h5 className="font-medium text-sm text-slate-900 dark:text-foreground">
                  {aiSuggestions.title}
                </h5>
              </div>
              <ul className="space-y-1">
                {aiSuggestions.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <AlertCircle className="h-3 w-3 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} size="sm" className="flex-1">
                Save
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {type !== "Output" && (
        <Handle
          type="source"
          position={Position.Bottom}
          className={getHandleClasses(!!hasShapeError, "!bg-green-500")}
        />
      )}
    </div>
  );
}
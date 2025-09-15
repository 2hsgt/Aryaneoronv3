/**
 * Visual flow editor for neural network architectures
 *
 * Drag layers from palette, connect them visually, and generate code.
 * Uses React Flow with Zustand for state management.
 */

import { useCallback, useState, useEffect } from "react";

import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  ConnectionLineType,
} from "@xyflow/react";
import type {
  Node,
  NodeTypes,
  EdgeTypes,
  ReactFlowInstance,
  XYPosition,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import { LayerNode } from "./LayerNode";
import { DeletableEdge } from "./DeletableEdge";
import { CopyPasteControls } from "./CopyPasteControls";
import { getDefaultParams } from "../lib/layers/parameters";
import { getTemplateById } from "../lib/templates";
import { useFlowStore } from "../lib/flow-store";
import { cn } from "../lib/utils";
import { useTheme } from "../contexts/ThemeContext";

// Flow editor configuration
const FLOW_CONFIG = {
  BACKGROUND: { GAP: 25, SIZE: 1 },
  EDGE: { STROKE_WIDTH: 2, STROKE_COLOR: "#6b7280" },
} as const;

const nodeTypes: NodeTypes = { layerNode: LayerNode };
const edgeTypes: EdgeTypes = { 
  smoothstep: DeletableEdge,
};

/**
 * Props for CanvasEditor component
 */
interface CanvasEditorProps {
  className?: string;
}

function CanvasEditorInner({ className = "" }: CanvasEditorProps) {
  const { theme } = useTheme();
  const {
    nodes,
    edges,
    onNodesChange: handleNodesChange,
    onEdgesChange: handleEdgesChange,
    onConnect: handleConnect,
    addNode,
    addNodesAndEdges,
  } = useFlowStore();

  const [reactFlowInstance, setReactFlowInstance] =
    useState<ReactFlowInstance | null>(null);

  // Determine background settings based on theme
  const backgroundSettings = theme === "dark" 
    ? { variant: BackgroundVariant.Dots, gap: 20, size: 1.5 }
    : { variant: BackgroundVariant.Lines, gap: FLOW_CONFIG.BACKGROUND.GAP, size: FLOW_CONFIG.BACKGROUND.SIZE };

  // Determine background color based on theme
  const backgroundColor = theme === "dark" ? "#2d2d2d" : "#f7f7f7";

  // Prevent accidental node deletion to preserve network integrity
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete" || event.key === "Backspace") {
        const target = event.target as HTMLElement;

        // Allow deletion in input fields
        if (
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.contentEditable === "true")
        ) {
          return;
        }

        // Block delete operations to preserve network structure
        event.preventDefault();
        event.stopPropagation();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowInstance) return;

      const reactFlowBounds = event.currentTarget.getBoundingClientRect();
      const layerType = event.dataTransfer.getData("layerType");
      const templateId = event.dataTransfer.getData("templateId");

      const position: XYPosition = reactFlowInstance.screenToFlowPosition({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      if (layerType) {
        // Handle single layer drop
        const newNode: Node = {
          id: `${layerType.toLowerCase()}-${Date.now()}`,
          type: "layerNode",
          position,
          data: {
            type: layerType,
            params: getDefaultParams(layerType),
          },
        };

        addNode(newNode);
        
        // Show AI suggestion notification
        showAISuggestion(layerType, newNode.id);
      } else if (templateId) {
        // Handle template drop
        const template = getTemplateById(templateId);
        if (!template) return;

        const timestamp = Date.now();
        const nodeIdMap = new Map<string, string>();

        // Create new nodes with unique IDs and adjusted positions
        const newNodes: Node[] = template.network.nodes.map((templateNode) => {
          const nodeData = templateNode.data as {
            type: string;
            params: Record<string, unknown>;
          };
          const newId = `${nodeData.type.toLowerCase()}-${timestamp}-${Math.random()
            .toString(36)
            .substr(2, 9)}`;
          nodeIdMap.set(templateNode.id, newId);

          return {
            id: newId,
            type: "layerNode",
            position: {
              x: position.x + templateNode.position.x,
              y: position.y + templateNode.position.y,
            },
            data: {
              type: nodeData.type,
              params: nodeData.params || getDefaultParams(nodeData.type),
            },
          };
        });

        // Create new edges with updated node IDs
        const newEdges = template.network.edges
          .map((templateEdge) => {
            const sourceId = nodeIdMap.get(templateEdge.source);
            const targetId = nodeIdMap.get(templateEdge.target);

            if (!sourceId || !targetId) return null;

            return {
              id: `${sourceId}-${targetId}`,
              source: sourceId,
              target: targetId,
              type: "smoothstep" as const,
              style: { strokeWidth: 2, stroke: "#6b7280" },
            };
          })
          .filter((edge): edge is NonNullable<typeof edge> => edge !== null);

        // Add all nodes and edges at once
        addNodesAndEdges(newNodes, newEdges);
      }
    },
    [reactFlowInstance, addNode, addNodesAndEdges]
  );

  // Function to show AI suggestions when a layer is added
  const showAISuggestion = (layerType: string, nodeId: string) => {
    // In a real implementation, this would show a notification or tooltip
    // with AI-generated suggestions for the newly added layer
    console.log(`AI Suggestion: Consider adjusting parameters for ${layerType} layer`);
    
    // For now, we'll just log to console, but in a full implementation
    // this could show a toast notification or update the AI Assistant panel
  };

  return (
    <div className={cn("h-full w-full", className)}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={handleConnect}
        onInit={setReactFlowInstance}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        attributionPosition="top-right"
        deleteKeyCode={[]}
        multiSelectionKeyCode={["Control", "Meta"]}
        connectionLineType={ConnectionLineType.SmoothStep}
        defaultEdgeOptions={{
          type: "smoothstep",
          style: {
            strokeWidth: FLOW_CONFIG.EDGE.STROKE_WIDTH,
            stroke: FLOW_CONFIG.EDGE.STROKE_COLOR,
          },
        }}
      >
        <Controls />
        <MiniMap />
        <CopyPasteControls />
        <Background
          variant={backgroundSettings.variant}
          gap={backgroundSettings.gap}
          size={backgroundSettings.size}
          color={backgroundColor}
        />
        
        {/* AI Context Indicator */}
        {nodes.length > 0 && (
          <div className="absolute top-4 right-4 bg-blue-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 z-10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            AI Active
          </div>
        )}
      </ReactFlow>
    </div>
  );
}

/**
 * Main CanvasEditor component with ReactFlow provider
 */
export function CanvasEditor(props: CanvasEditorProps) {
  return (
    <ReactFlowProvider>
      <CanvasEditorInner {...props} />
    </ReactFlowProvider>
  );
}
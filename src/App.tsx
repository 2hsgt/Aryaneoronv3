import { useState, useEffect } from "react";
import { AppShell } from "@/components/AppShell";
import { CanvasEditor } from "@/components/CanvasEditor";
import BlockPalette from "@/components/BlockPalette";
import { RightPanel } from "@/components/RightPanel";
import { WelcomeModal } from "@/components/WelcomeModal";
import { QDeveloperAssistant } from "@/components/QDeveloperAssistant";
import type { Node, Edge } from "@xyflow/react";
import { useFlowStore } from "@/lib/flow-store";
import { ThemeProvider } from "@/contexts/ThemeContext";
import "./App.css";

function App() {
  const { nodes, edges, setNodes, setEdges, initializeHistory } = useFlowStore();
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  // Initialize history when app starts
  useEffect(() => {
    initializeHistory();
  }, [initializeHistory]);

  // Check if this is a new tab/window (not a refresh)
  useEffect(() => {
    const hasSeenWelcome = sessionStorage.getItem("blockdl-welcome-shown");
    if (!hasSeenWelcome) {
      setShowWelcomeModal(true);
    }
  }, []);

  const handleWelcomeModalClose = (open: boolean) => {
    if (!open) {
      sessionStorage.setItem("blockdl-welcome-shown", "true");
      setShowWelcomeModal(false);
    }
  };

  const handleClearAll = () => {
    setNodes([]);
    setEdges([]);
  };

  const handleImportProject = (data: { nodes: Node[]; edges: Edge[] }) => {
    setNodes(data.nodes);
    setEdges(data.edges);
  };

  const handleArchitectureGenerated = (architecture: { nodes: Node[]; edges: Edge[] }) => {
    setNodes(architecture.nodes);
    setEdges(architecture.edges);
  };

  const paletteContent = <BlockPalette />;

  const canvasContent = <CanvasEditor />;

  const rightPanelContent = <RightPanel />;

  return (
    <ThemeProvider>
      <AppShell
        palette={paletteContent}
        canvas={canvasContent}
        codeViewer={rightPanelContent}
        nodes={nodes}
        edges={edges}
        onImportProject={handleImportProject}
        onClearAll={handleClearAll}
      />
      
      <WelcomeModal 
        open={showWelcomeModal} 
        onOpenChange={handleWelcomeModalClose} 
      />
      
      <QDeveloperAssistant onArchitectureGenerated={handleArchitectureGenerated} />
    </ThemeProvider>
  );
}

export default App;
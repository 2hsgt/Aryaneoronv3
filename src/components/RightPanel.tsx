/**
 * Right Panel Component
 * 
 * Combines CodeViewer and ModelAnalyzer in a tabbed interface
 */

import { useState } from "react";
import { Code, BarChart3, FlaskConical, Sparkles } from "lucide-react";
import { CodeViewer } from "./CodeViewer";
import { ModelAnalyzer } from "./ModelAnalyzer";
import { ExperimentTracker } from "./ExperimentTracker";
import { AIAssistant } from "./AIAssistant";
import { cn } from "../lib/utils";

interface RightPanelProps {
  className?: string;
}

const TABS = {
  CODE: "code",
  ANALYSIS: "analysis",
  EXPERIMENTS: "experiments",
  AI: "ai",
} as const;

export function RightPanel({ className = "" }: RightPanelProps) {
  const [activeTab, setActiveTab] = useState<string>(TABS.CODE);

  return (
    <div className={cn("h-full flex flex-col", className)}>
      {/* Tab Navigation */}
      <div className="flex-shrink-0 border-b border-slate-200 bg-white dark:border-border dark:bg-card">
        <div className="flex">
          <button
            onClick={() => setActiveTab(TABS.CODE)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium transition-colors border-b-2",
              activeTab === TABS.CODE
                ? "border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
            )}
          >
            <Code className="h-4 w-4" />
            Code
          </button>
          <button
            onClick={() => setActiveTab(TABS.ANALYSIS)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium transition-colors border-b-2",
              activeTab === TABS.ANALYSIS
                ? "border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
            )}
          >
            <BarChart3 className="h-4 w-4" />
            Analysis
          </button>
          <button
            onClick={() => setActiveTab(TABS.EXPERIMENTS)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium transition-colors border-b-2",
              activeTab === TABS.EXPERIMENTS
                ? "border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
            )}
          >
            <FlaskConical className="h-4 w-4" />
            Experiments
          </button>
          <button
            onClick={() => setActiveTab(TABS.AI)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium transition-colors border-b-2",
              activeTab === TABS.AI
                ? "border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
            )}
          >
            <Sparkles className="h-4 w-4" />
            AI Assistant
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0">
        {activeTab === TABS.CODE ? (
          <CodeViewer />
        ) : activeTab === TABS.ANALYSIS ? (
          <ModelAnalyzer />
        ) : activeTab === TABS.EXPERIMENTS ? (
          <ExperimentTracker />
        ) : (
          <AIAssistant />
        )}
      </div>
    </div>
  );
}
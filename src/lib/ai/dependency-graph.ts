// AI Agent Memory System with Dependency Graph
// Inspired by Amazon Q Developer's architecture in SageMaker Canvas

export interface GraphNode {
  id: string;
  value: any;
  dependencies: string[];
  inferredBy?: string; // Which AI operation inferred this value
  confidence?: number; // Confidence score for inferred values
  timestamp: number;
}

export interface DependencyGraph {
  nodes: Map<string, GraphNode>;
  edges: Map<string, string[]>; // adjacency list
}

export class AIMemorySystem {
  private graph: DependencyGraph;
  private conversationHistory: Array<{ role: string; content: string; timestamp: number }>;

  constructor() {
    this.graph = {
      nodes: new Map(),
      edges: new Map(),
    };
    this.conversationHistory = [];
    this.initializeDefaultNodes();
  }

  private initializeDefaultNodes() {
    // Core ML variables that need to be determined
    const defaultNodes = [
      'problem_description',
      'problem_type', // classification, regression, time_series
      'target_column',
      'feature_columns',
      'dataset_path',
      'evaluation_metric',
      'business_context',
      'data_quality_issues',
      'preprocessing_steps',
      'model_architecture',
      'training_config'
    ];

    defaultNodes.forEach(nodeId => {
      this.graph.nodes.set(nodeId, {
        id: nodeId,
        value: null,
        dependencies: [],
        timestamp: Date.now(),
      });
    });

    // Set up dependencies
    this.addDependency('evaluation_metric', 'problem_type');
    this.addDependency('model_architecture', 'problem_type');
    this.addDependency('model_architecture', 'target_column');
    this.addDependency('training_config', 'problem_type');
    this.addDependency('preprocessing_steps', 'data_quality_issues');
  }

  addDependency(nodeId: string, dependsOn: string) {
    const node = this.graph.nodes.get(nodeId);
    if (node && !node.dependencies.includes(dependsOn)) {
      node.dependencies.push(dependsOn);
    }

    if (!this.graph.edges.has(dependsOn)) {
      this.graph.edges.set(dependsOn, []);
    }
    const edges = this.graph.edges.get(dependsOn)!;
    if (!edges.includes(nodeId)) {
      edges.push(nodeId);
    }
  }

  setValue(nodeId: string, value: any, inferredBy?: string, confidence?: number) {
    const node = this.graph.nodes.get(nodeId);
    if (node) {
      node.value = value;
      node.inferredBy = inferredBy;
      node.confidence = confidence;
      node.timestamp = Date.now();
    } else {
      this.graph.nodes.set(nodeId, {
        id: nodeId,
        value,
        dependencies: [],
        inferredBy,
        confidence,
        timestamp: Date.now(),
      });
    }
  }

  getValue(nodeId: string): any {
    return this.graph.nodes.get(nodeId)?.value || null;
  }

  getNode(nodeId: string): GraphNode | undefined {
    return this.graph.nodes.get(nodeId);
  }

  // Get missing information needed to proceed
  getMissingCriticalInfo(): string[] {
    const critical = ['problem_description', 'dataset_path', 'target_column'];
    return critical.filter(nodeId => !this.getValue(nodeId));
  }

  // Get next logical steps based on current state
  getNextActions(): string[] {
    const missing = this.getMissingCriticalInfo();
    if (missing.length > 0) {
      return missing.map(item => `Please provide: ${item.replace('_', ' ')}`);
    }

    const actions: string[] = [];
    
    if (!this.getValue('problem_type')) {
      actions.push('Analyze problem type from description');
    }
    
    if (!this.getValue('data_quality_issues')) {
      actions.push('Analyze dataset for quality issues');
    }
    
    if (!this.getValue('evaluation_metric')) {
      actions.push('Suggest appropriate evaluation metrics');
    }
    
    if (!this.getValue('model_architecture')) {
      actions.push('Generate neural network architecture');
    }

    return actions;
  }

  addToHistory(role: string, content: string) {
    this.conversationHistory.push({
      role,
      content,
      timestamp: Date.now(),
    });
  }

  getHistory(): Array<{ role: string; content: string; timestamp: number }> {
    return [...this.conversationHistory];
  }

  // Get context for AI inference
  getContextForAI(): any {
    const context: any = {};
    
    for (const [nodeId, node] of this.graph.nodes.entries()) {
      if (node.value !== null) {
        context[nodeId] = {
          value: node.value,
          confidence: node.confidence,
          inferredBy: node.inferredBy,
        };
      }
    }
    
    return context;
  }

  // Export state for persistence
  exportState() {
    return {
      graph: {
        nodes: Array.from(this.graph.nodes.entries()),
        edges: Array.from(this.graph.edges.entries()),
      },
      conversationHistory: this.conversationHistory,
    };
  }

  // Import state from persistence
  importState(state: any) {
    this.graph.nodes = new Map(state.graph.nodes);
    this.graph.edges = new Map(state.graph.edges);
    this.conversationHistory = state.conversationHistory || [];
  }
}
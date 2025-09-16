// Secure client-side API handler for AI Assistant using server-side endpoints

// Get the API base URL - use environment variable or default to same origin
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Define types for better type safety
interface ContextValue {
  value: any;
  confidence?: number;
  timestamp: number;
}

interface SessionContext {
  [key: string]: ContextValue;
}

interface ConversationMessage {
  role: string;
  content: string;
  timestamp: number;
}

// In-memory session state
let sessionState: {
  context: SessionContext;
  conversationHistory: ConversationMessage[];
} = {
  context: {},
  conversationHistory: []
};

interface AIResponse {
  success: boolean;
  data?: any;
  error?: string;
}

async function apiRequest(endpoint: string, data: any): Promise<AIResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API request to ${endpoint} failed:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export async function processAIMessage(message: string, file?: { name: string; size: number; type: string }) {
  try {
    // Process file upload if provided
    let attachments = undefined;
    if (file) {
      // In a real implementation, you'd parse the CSV/JSON file here
      // For now, we'll simulate file processing
      attachments = [{
        type: 'dataset',
        name: file.name,
        preview: {
          // Mock dataset preview - in real app, parse the actual file
          columns: ['feature1', 'feature2', 'target'],
          rows: [
            { feature1: 1, feature2: 2, target: 0 },
            { feature1: 3, feature2: 4, target: 1 }
          ]
        },
        columnInfo: {
          feature1: { type: 'numeric', nullCount: 0, uniqueCount: 100 },
          feature2: { type: 'numeric', nullCount: 5, uniqueCount: 95 },
          target: { type: 'categorical', nullCount: 0, uniqueCount: 2 }
        },
        columnNames: ['feature1', 'feature2', 'target']
      }];
    }

    // Call secure server endpoint
    const response = await apiRequest('/api/ai/chat', {
      message,
      context: sessionState.context,
      missingInfo: getMissingCriticalInfo(),
      attachments
    });

    if (!response.success) {
      throw new Error(response.error || 'AI request failed');
    }

    const aiResponse = response.data;

    // Update session context with memory updates
    if (aiResponse.memoryUpdates) {
      aiResponse.memoryUpdates.forEach((update: any) => {
        sessionState.context[update.key] = {
          value: update.value,
          confidence: update.confidence,
          timestamp: Date.now()
        };
      });
    }

    // Add to conversation history
    sessionState.conversationHistory.push(
      { role: 'user', content: message, timestamp: Date.now() },
      { role: 'assistant', content: aiResponse.message, timestamp: Date.now() }
    );

    // Execute system actions if needed
    await executeSystemActions(aiResponse.systemActions || []);

    // Check if we should generate architecture
    let architecture = null;
    const context = sessionState.context;
    
    if (context.problem_type?.value && context.target_column?.value) {
      try {
        const archRequest = {
          problemType: context.problem_type.value,
          targetColumn: context.target_column.value,
          featureColumns: context.feature_columns?.value || ['feature1', 'feature2'],
          datasetInfo: {
            numRows: 1000,
            numFeatures: context.feature_columns?.value?.length || 2,
            hasNumerical: true,
            hasCategorical: false,
            hasText: false
          },
          businessContext: context.business_context?.value
        };

        const archResponse = await apiRequest('/api/ai/generate-architecture', archRequest);
        if (archResponse.success) {
          architecture = {
            nodes: archResponse.data.nodes,
            edges: archResponse.data.edges,
            explanation: archResponse.data.explanation
          };
        }
      } catch (error) {
        console.error('Error generating architecture:', error);
      }
    }

    return {
      message: aiResponse.message,
      suggestedActions: aiResponse.suggestedActions,
      architecture,
      context: sessionState.context
    };
  } catch (error) {
    console.error('Error processing AI message:', error);
    
    // Return a user-friendly error response
    return {
      message: "I apologize, but I'm having trouble processing your request right now. This might be due to a temporary service issue. Please try again in a moment.",
      suggestedActions: [
        {
          id: 'retry',
          label: 'Try asking again',
          type: 'action',
          priority: 'high'
        }
      ],
      architecture: null,
      context: sessionState.context
    };
  }
}

async function executeSystemActions(systemActions: Array<{ type: string; data?: any }>) {
  for (const action of systemActions) {
    try {
      switch (action.type) {
        case 'classify_problem':
          await classifyProblem();
          break;
        case 'analyze_data':
          await analyzeData(action.data);
          break;
        case 'suggest_metrics':
          await suggestMetrics();
          break;
      }
    } catch (error) {
      console.error(`Error executing system action ${action.type}:`, error);
    }
  }
}

async function classifyProblem() {
  const problemDescription = sessionState.context.problem_description?.value;
  const datasetInfo = sessionState.context.dataset_info?.value;

  if (problemDescription) {
    const response = await apiRequest('/api/ai/classify-problem', {
      problemDescription,
      datasetInfo
    });

    if (response.success) {
      const classification = response.data;
      sessionState.context.problem_type = {
        value: classification.problemType,
        confidence: classification.confidence,
        timestamp: Date.now()
      };
      sessionState.context.evaluation_metric = {
        value: classification.suggestedMetrics[0],
        confidence: classification.confidence,
        timestamp: Date.now()
      };
      sessionState.context.business_context = {
        value: classification.businessContext,
        confidence: classification.confidence,
        timestamp: Date.now()
      };
    }
  }
}

async function analyzeData(data: any) {
  if (data && data.preview) {
    const response = await apiRequest('/api/ai/analyze-dataset', {
      dataPreview: data.preview,
      columnInfo: data.columnInfo
    });

    if (response.success) {
      const analysis = response.data;
      sessionState.context.data_quality_issues = {
        value: analysis.qualityIssues,
        confidence: 0.9,
        timestamp: Date.now()
      };
      sessionState.context.preprocessing_steps = {
        value: analysis.preprocessingSteps,
        confidence: 0.9,
        timestamp: Date.now()
      };

      // Auto-suggest target column if not set
      if (!sessionState.context.target_column && data.columnNames) {
        const problemDescription = sessionState.context.problem_description?.value;
        if (problemDescription) {
          const targetResponse = await apiRequest('/api/ai/suggest-target', {
            problemDescription,
            columnNames: data.columnNames
          });

          if (targetResponse.success) {
            const suggestion = targetResponse.data;
            sessionState.context.target_column = {
              value: suggestion.targetColumn,
              confidence: suggestion.confidence,
              timestamp: Date.now()
            };
          }
        }
      }
    }
  }
}

async function suggestMetrics() {
  const problemType = sessionState.context.problem_type?.value;
  if (problemType) {
    const metrics = getMetricsForProblemType(problemType);
    sessionState.context.evaluation_metric = {
      value: metrics[0],
      confidence: 0.9,
      timestamp: Date.now()
    };
  }
}

function getMetricsForProblemType(problemType: string): string[] {
  const metricsMap: { [key: string]: string[] } = {
    'binary_classification': ['accuracy', 'precision', 'recall', 'f1_score', 'auc_roc'],
    'multiclass_classification': ['accuracy', 'precision_macro', 'recall_macro', 'f1_macro'],
    'regression': ['mse', 'mae', 'rmse', 'r2_score'],
    'time_series_forecasting': ['mse', 'mae', 'mape', 'mase']
  };
  return metricsMap[problemType] || ['accuracy'];
}

function getMissingCriticalInfo(): string[] {
  const criticalFields = [
    'problem_description',
    'problem_type',
    'target_column',
    'dataset_info'
  ];
  
  return criticalFields.filter(field => !sessionState.context[field]?.value);
}

export function resetConversation() {
  sessionState = {
    context: {},
    conversationHistory: []
  };
}

export function getCurrentContext(): SessionContext {
  return sessionState.context;
}

export function getConversationHistory(): ConversationMessage[] {
  return sessionState.conversationHistory;
}


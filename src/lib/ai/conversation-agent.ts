import { openai, MODEL_GPT5 } from './openai-client';
import { AIMemorySystem } from './dependency-graph';
import { classifyMLProblem, suggestTargetColumn } from './problem-classifier';
import { analyzeDataset } from './dataset-analyzer';

export interface ConversationResponse {
  message: string;
  suggestedActions: Array<{
    id: string;
    label: string;
    type: 'question' | 'action' | 'analysis';
    priority: 'high' | 'medium' | 'low';
  }>;
  systemActions: Array<{
    type: 'classify_problem' | 'analyze_data' | 'generate_architecture' | 'suggest_metrics';
    data?: any;
  }>;
  memoryUpdates: Array<{
    key: string;
    value: any;
    confidence?: number;
  }>;
}

export class ConversationAgent {
  private memory: AIMemorySystem;

  constructor() {
    this.memory = new AIMemorySystem();
  }

  async processUserMessage(message: string, attachments?: any[]): Promise<ConversationResponse> {
    // Add to conversation history
    this.memory.addToHistory('user', message);

    try {
      // Get current context
      const context = this.memory.getContextForAI();
      const missingInfo = this.memory.getMissingCriticalInfo();

      // Process message through AI
      const response = await this.generateResponse(message, context, missingInfo, attachments);

      // Add AI response to history
      this.memory.addToHistory('assistant', response.message);

      // Apply memory updates
      response.memoryUpdates.forEach(update => {
        this.memory.setValue(update.key, update.value, 'conversation_agent', update.confidence);
      });

      // Execute system actions
      await this.executeSystemActions(response.systemActions);

      return response;
    } catch (error) {
      console.error('Error processing user message:', error);
      return {
        message: "I apologize, but I encountered an error processing your request. Could you please try rephrasing your question?",
        suggestedActions: [
          {
            id: 'retry',
            label: 'Try asking again',
            type: 'action',
            priority: 'high'
          }
        ],
        systemActions: [],
        memoryUpdates: []
      };
    }
  }

  private async generateResponse(
    message: string,
    context: any,
    missingInfo: string[],
    attachments?: any[]
  ): Promise<ConversationResponse> {
    const prompt = `
You are Amazon Q Developer for SageMaker Canvas - an AI assistant that helps users build machine learning models through natural conversation.

Current Context:
${JSON.stringify(context, null, 2)}

Missing Critical Information:
${missingInfo.join(', ') || 'None'}

User Message: "${message}"

Attachments: ${attachments ? JSON.stringify(attachments, null, 2) : 'None'}

Guidelines:
1. Be conversational and helpful like Amazon Q Developer
2. Ask clarifying questions when needed
3. Suggest specific next actions
4. Identify what information can be extracted from the user's message
5. Propose system actions to analyze data or classify problems

Respond with JSON:
{
  "message": "conversational response to the user",
  "suggestedActions": [
    {
      "id": "unique_id",
      "label": "User-friendly action text",
      "type": "question" | "action" | "analysis",
      "priority": "high" | "medium" | "low"
    }
  ],
  "systemActions": [
    {
      "type": "classify_problem" | "analyze_data" | "generate_architecture" | "suggest_metrics",
      "data": {}
    }
  ],
  "memoryUpdates": [
    {
      "key": "memory_key",
      "value": "extracted_value",
      "confidence": 0.8
    }
  ]
}
`;

    const response = await openai.chat.completions.create({
      model: MODEL_GPT5,
      messages: [
        {
          role: "system",
          content: "You are Amazon Q Developer in SageMaker Canvas - a conversational AI assistant for machine learning. Be helpful, intelligent, and guide users through ML model building step by step."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  }

  private async executeSystemActions(systemActions: Array<{ type: string; data?: any }>) {
    for (const action of systemActions) {
      try {
        switch (action.type) {
          case 'classify_problem':
            await this.classifyProblem();
            break;
          case 'analyze_data':
            await this.analyzeData(action.data);
            break;
          case 'generate_architecture':
            await this.generateArchitecture();
            break;
          case 'suggest_metrics':
            await this.suggestMetrics();
            break;
        }
      } catch (error) {
        console.error(`Error executing system action ${action.type}:`, error);
      }
    }
  }

  private async classifyProblem() {
    const problemDescription = this.memory.getValue('problem_description');
    const datasetInfo = this.memory.getValue('dataset_info');

    if (problemDescription) {
      const classification = await classifyMLProblem(problemDescription, datasetInfo);
      
      this.memory.setValue('problem_type', classification.problemType, 'problem_classifier', classification.confidence);
      this.memory.setValue('evaluation_metric', classification.suggestedMetrics[0], 'problem_classifier', classification.confidence);
      this.memory.setValue('business_context', classification.businessContext, 'problem_classifier', classification.confidence);
    }
  }

  private async analyzeData(data: any) {
    if (data && data.preview) {
      const analysis = await analyzeDataset(data.preview, data.columnInfo);
      this.memory.setValue('data_quality_issues', analysis.qualityIssues, 'dataset_analyzer', 0.9);
      this.memory.setValue('preprocessing_steps', analysis.preprocessingSteps, 'dataset_analyzer', 0.9);
      
      // Auto-suggest target column if not set
      if (!this.memory.getValue('target_column') && data.columnNames) {
        const problemDescription = this.memory.getValue('problem_description');
        if (problemDescription) {
          const suggestion = await suggestTargetColumn(problemDescription, data.columnNames);
          this.memory.setValue('target_column', suggestion.targetColumn, 'problem_classifier', suggestion.confidence);
        }
      }
    }
  }

  private async generateArchitecture() {
    const problemType = this.memory.getValue('problem_type');
    const targetColumn = this.memory.getValue('target_column');

    if (problemType && targetColumn) {
      // This would integrate with BlockDL's architecture generation
      const architecture = await this.generateNeuralNetworkArchitecture(problemType, {});
      this.memory.setValue('model_architecture', architecture, 'architecture_generator', 0.8);
    }
  }

  private async generateNeuralNetworkArchitecture(problemType: string, datasetInfo: any) {
    // This would integrate with BlockDL's existing architecture generation
    // For now, return a placeholder that matches BlockDL's node format
    return {
      nodes: [],
      edges: [],
      suggested: true,
      problemType
    };
  }

  private async suggestMetrics() {
    const problemType = this.memory.getValue('problem_type');
    if (problemType) {
      const metrics = this.getMetricsForProblemType(problemType);
      this.memory.setValue('evaluation_metric', metrics[0], 'metrics_suggester', 0.9);
    }
  }

  private getMetricsForProblemType(problemType: string): string[] {
    const metricsMap: { [key: string]: string[] } = {
      'binary_classification': ['accuracy', 'precision', 'recall', 'f1_score', 'auc_roc'],
      'multiclass_classification': ['accuracy', 'precision_macro', 'recall_macro', 'f1_macro'],
      'regression': ['mse', 'mae', 'rmse', 'r2_score'],
      'time_series_forecasting': ['mse', 'mae', 'mape', 'mase']
    };
    return metricsMap[problemType] || ['accuracy'];
  }

  getMemoryState() {
    return this.memory.exportState();
  }

  loadMemoryState(state: any) {
    this.memory.importState(state);
  }

  getNextActions(): string[] {
    return this.memory.getNextActions();
  }

  getCurrentContext() {
    return this.memory.getContextForAI();
  }
}
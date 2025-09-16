import { openai, MODEL_GPT5 } from './openai-client';

export interface ProblemClassification {
  problemType: 'binary_classification' | 'multiclass_classification' | 'regression' | 'time_series_forecasting';
  confidence: number;
  suggestedMetrics: string[];
  reasoning: string;
  businessContext: string;
}

export async function classifyMLProblem(
  problemDescription: string,
  datasetInfo?: any
): Promise<ProblemClassification> {
  try {
    const prompt = `
Analyze the following machine learning problem and classify it. Consider the problem description and any dataset information provided.

Problem Description: "${problemDescription}"

Dataset Info: ${datasetInfo ? JSON.stringify(datasetInfo, null, 2) : 'Not provided'}

Please respond with JSON in this exact format:
{
  "problemType": "binary_classification" | "multiclass_classification" | "regression" | "time_series_forecasting",
  "confidence": number between 0 and 1,
  "suggestedMetrics": ["metric1", "metric2", "metric3"],
  "reasoning": "detailed explanation of why this classification was chosen",
  "businessContext": "summary of the business context and objectives"
}

Guidelines:
- binary_classification: predicting between two categories (yes/no, default/no-default, etc.)
- multiclass_classification: predicting among multiple categories (more than 2 classes)
- regression: predicting continuous numerical values (prices, scores, quantities)
- time_series_forecasting: predicting future values based on historical time-based data

For suggestedMetrics, use appropriate metrics:
- Classification: accuracy, precision, recall, f1_score, auc_roc, cross_entropy
- Regression: mse, mae, rmse, r2_score, mape
- Time Series: mse, mae, mape, mase, wql
`;

    const response = await openai.chat.completions.create({
      model: MODEL_GPT5,
      messages: [
        {
          role: "system",
          content: "You are an expert ML consultant specializing in problem classification. Analyze problems like Amazon Q Developer in SageMaker Canvas."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      problemType: result.problemType,
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      suggestedMetrics: result.suggestedMetrics || [],
      reasoning: result.reasoning || '',
      businessContext: result.businessContext || '',
    };
  } catch (error) {
    console.error('Error classifying ML problem:', error);
    throw new Error('Failed to classify ML problem: ' + (error as Error).message);
  }
}

export async function suggestTargetColumn(
  problemDescription: string,
  columnNames: string[]
): Promise<{ targetColumn: string; confidence: number; reasoning: string }> {
  try {
    const prompt = `
Based on the problem description and available column names, identify the most likely target column (the column to predict).

Problem: "${problemDescription}"
Available Columns: ${columnNames.join(', ')}

Respond with JSON:
{
  "targetColumn": "exact_column_name_from_list",
  "confidence": number between 0 and 1,
  "reasoning": "explanation of why this column is the target"
}
`;

    const response = await openai.chat.completions.create({
      model: MODEL_GPT5,
      messages: [
        {
          role: "system",
          content: "You are an expert data scientist. Identify target columns for ML problems."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      targetColumn: result.targetColumn || columnNames[0],
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      reasoning: result.reasoning || '',
    };
  } catch (error) {
    console.error('Error suggesting target column:', error);
    throw new Error('Failed to suggest target column: ' + (error as Error).message);
  }
}
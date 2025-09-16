import { openai, MODEL_GPT5 } from './openai-client';

export interface DataQualityIssue {
  type: 'missing_values' | 'outliers' | 'duplicates' | 'inconsistent_format' | 'class_imbalance' | 'correlation_issues';
  severity: 'low' | 'medium' | 'high';
  description: string;
  affectedColumns: string[];
  suggestedAction: string;
  count?: number;
  percentage?: number;
}

export interface DatasetAnalysis {
  summary: {
    totalRows: number;
    totalColumns: number;
    numericColumns: string[];
    categoricalColumns: string[];
    dateColumns: string[];
  };
  qualityIssues: DataQualityIssue[];
  recommendations: string[];
  preprocessingSteps: Array<{
    step: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }>;
}

export async function analyzeDataset(
  datasetPreview: any, // First few rows of dataset
  columnInfo: { [key: string]: { type: string; nullCount: number; uniqueCount: number } }
): Promise<DatasetAnalysis> {
  try {
    const prompt = `
Analyze this dataset for quality issues and provide preprocessing recommendations.

Dataset Preview (first few rows):
${JSON.stringify(datasetPreview, null, 2)}

Column Information:
${JSON.stringify(columnInfo, null, 2)}

Please analyze like Amazon Q Developer in SageMaker Canvas and respond with JSON:
{
  "summary": {
    "totalRows": number,
    "totalColumns": number,
    "numericColumns": ["col1", "col2"],
    "categoricalColumns": ["col1", "col2"],
    "dateColumns": ["col1", "col2"]
  },
  "qualityIssues": [
    {
      "type": "missing_values" | "outliers" | "duplicates" | "inconsistent_format" | "class_imbalance" | "correlation_issues",
      "severity": "low" | "medium" | "high",
      "description": "detailed description",
      "affectedColumns": ["col1", "col2"],
      "suggestedAction": "specific action to take",
      "count": number,
      "percentage": number
    }
  ],
  "recommendations": ["recommendation1", "recommendation2"],
  "preprocessingSteps": [
    {
      "step": "specific preprocessing step",
      "reason": "why this step is needed",
      "priority": "high" | "medium" | "low"
    }
  ]
}

Focus on common data quality issues:
- Missing values and how to handle them
- Outliers that could affect model performance
- Duplicate rows or inconsistent data
- Class imbalance in target variables
- Highly correlated features
- Data type inconsistencies
`;

    const response = await openai.chat.completions.create({
      model: MODEL_GPT5,
      messages: [
        {
          role: "system",
          content: "You are an expert data quality analyst. Analyze datasets like Amazon Q Developer, focusing on actionable insights for ML model preparation."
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
    
    return result as DatasetAnalysis;
  } catch (error) {
    console.error('Error analyzing dataset:', error);
    throw new Error('Failed to analyze dataset: ' + (error as Error).message);
  }
}

export async function generatePreprocessingCode(
  preprocessingSteps: Array<{ step: string; reason: string; priority: string }>,
  datasetInfo: any
): Promise<{ pythonCode: string; explanation: string }> {
  try {
    const prompt = `
Generate Python code for the following preprocessing steps:

Preprocessing Steps:
${JSON.stringify(preprocessingSteps, null, 2)}

Dataset Info:
${JSON.stringify(datasetInfo, null, 2)}

Generate clean, production-ready Python code using pandas and scikit-learn. Include comments explaining each step.

Respond with JSON:
{
  "pythonCode": "complete python code with imports and functions",
  "explanation": "step-by-step explanation of what the code does"
}
`;

    const response = await openai.chat.completions.create({
      model: MODEL_GPT5,
      messages: [
        {
          role: "system",
          content: "You are an expert in data preprocessing. Generate clean, efficient Python code for ML data preparation."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      pythonCode: result.pythonCode || '',
      explanation: result.explanation || '',
    };
  } catch (error) {
    console.error('Error generating preprocessing code:', error);
    throw new Error('Failed to generate preprocessing code: ' + (error as Error).message);
  }
}
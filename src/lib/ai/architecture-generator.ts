import { openai, MODEL_GPT5 } from './openai-client';
import type { Node, Edge } from '@xyflow/react';

export interface ArchitectureRequest {
  problemType: 'binary_classification' | 'multiclass_classification' | 'regression' | 'time_series_forecasting';
  targetColumn: string;
  featureColumns: string[];
  datasetInfo: {
    numRows: number;
    numFeatures: number;
    hasNumerical: boolean;
    hasCategorical: boolean;
    hasText: boolean;
    classBalance?: any;
  };
  businessContext?: string;
}

export async function generateNeuralNetworkArchitecture(
  request: ArchitectureRequest
): Promise<{ nodes: Node[]; edges: Edge[]; explanation: string }> {
  try {
    const prompt = `
Generate a neural network architecture for this machine learning problem using BlockDL's visual format.

Problem Details:
- Type: ${request.problemType}
- Target: ${request.targetColumn}
- Features: ${request.featureColumns.join(', ')}
- Dataset: ${JSON.stringify(request.datasetInfo, null, 2)}
- Context: ${request.businessContext || 'Not provided'}

Create nodes and edges for a React Flow visualization. Include:
1. Input layer with correct shape
2. Appropriate hidden layers for the problem complexity
3. Output layer suitable for the problem type
4. Proper connections between layers

Respond with JSON:
{
  "nodes": [
    {
      "id": "node_id",
      "type": "layerNode",
      "position": { "x": number, "y": number },
      "data": {
        "layerType": "Input" | "Dense" | "Dropout" | "Conv2D" | "LSTM" | "Output",
        "parameters": {
          "units": number,
          "activation": "string",
          "dropout": number,
          // other layer-specific parameters
        },
        "label": "Layer Name"
      }
    }
  ],
  "edges": [
    {
      "id": "edge_id",
      "source": "source_node_id",
      "target": "target_node_id",
      "type": "deletableEdge"
    }
  ],
  "explanation": "detailed explanation of the architecture choices and rationale"
}

Guidelines:
- Input layer should match feature count (${request.featureColumns.length} features)
- For classification: use softmax/sigmoid output activation
- For regression: use linear output activation
- Include dropout for regularization if dataset is small
- Use appropriate layer sizes based on problem complexity
- Position nodes in a logical flow from left to right
`;

    const response = await openai.chat.completions.create({
      model: MODEL_GPT5,
      messages: [
        {
          role: "system",
          content: "You are an expert neural network architect. Generate optimal architectures for BlockDL's visual editor, similar to Amazon Q Developer's capabilities."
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
    
    // Ensure proper node IDs and positioning
    const processedNodes = result.nodes.map((node: any, index: number) => ({
      ...node,
      id: node.id || `node_${index}`,
      position: node.position || { x: index * 200, y: 100 },
      type: 'layerNode'
    }));

    const processedEdges = result.edges.map((edge: any, index: number) => ({
      ...edge,
      id: edge.id || `edge_${index}`,
      type: 'deletableEdge'
    }));

    return {
      nodes: processedNodes,
      edges: processedEdges,
      explanation: result.explanation || 'Generated neural network architecture'
    };
  } catch (error) {
    console.error('Error generating architecture:', error);
    throw new Error('Failed to generate architecture: ' + (error as Error).message);
  }
}

export async function suggestArchitectureImprovements(
  currentNodes: Node[],
  currentEdges: Edge[],
  problemContext: any
): Promise<{ suggestions: string[]; improvedArchitecture?: { nodes: Node[]; edges: Edge[] } }> {
  try {
    const prompt = `
Analyze this neural network architecture and suggest improvements based on the problem context.

Current Architecture:
Nodes: ${JSON.stringify(currentNodes, null, 2)}
Edges: ${JSON.stringify(currentEdges, null, 2)}

Problem Context: ${JSON.stringify(problemContext, null, 2)}

Analyze for:
- Architecture complexity vs dataset size
- Layer types appropriate for problem
- Potential overfitting/underfitting issues
- Missing regularization techniques
- Inefficient layer arrangements

Respond with JSON:
{
  "suggestions": ["specific improvement suggestions"],
  "improvedArchitecture": {
    "nodes": [...], // optional improved architecture
    "edges": [...]
  }
}
`;

    const response = await openai.chat.completions.create({
      model: MODEL_GPT5,
      messages: [
        {
          role: "system",
          content: "You are an expert ML engineer specializing in neural network optimization. Provide actionable architecture improvements."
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
    return result;
  } catch (error) {
    console.error('Error suggesting improvements:', error);
    return { suggestions: ['Unable to analyze architecture at this time'] };
  }
}
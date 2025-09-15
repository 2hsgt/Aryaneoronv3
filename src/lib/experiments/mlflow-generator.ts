/**
 * MLflow Experiment Tracking Code Generation
 * 
 * Generates MLflow integration code for experiment tracking,
 * parameter logging, and model versioning.
 */

import type { LayerObject } from "../dag-parser";
import type { DatasetProfile } from "../datasets/profiles";

export interface ExperimentConfig {
  experimentName: string;
  runName: string;
  trackingUri?: string;
  tags?: Record<string, string>;
  logModel: boolean;
  logMetrics: boolean;
  logParams: boolean;
  logArtifacts: boolean;
}

export interface ModelParameters {
  architecture: string;
  totalParams: number;
  layers: number;
  framework: 'keras' | 'pytorch' | 'jax';
  dataset?: string;
  batchSize: number;
  epochs: number;
  learningRate: number;
  optimizer: string;
  loss: string;
}

/**
 * Generate MLflow experiment setup code
 */
export function generateMLflowSetup(config: ExperimentConfig): string {
  const lines: string[] = [
    "import mlflow",
    "import mlflow.tensorflow",
    "import os",
    ""
  ];

  if (config.trackingUri) {
    lines.push(`mlflow.set_tracking_uri("${config.trackingUri}")`);
  }

  lines.push(
    `mlflow.set_experiment("${config.experimentName}")`,
    ""
  );

  return lines.join("\n");
}

/**
 * Generate MLflow run context code
 */
export function generateMLflowRunContext(
  config: ExperimentConfig,
  parameters: ModelParameters
): string {
  const lines: string[] = [
    `with mlflow.start_run(run_name="${config.runName}"):`,
  ];

  // Add tags if provided
  if (config.tags && Object.keys(config.tags).length > 0) {
    lines.push("    # Set experiment tags");
    Object.entries(config.tags).forEach(([key, value]) => {
      lines.push(`    mlflow.set_tag("${key}", "${value}")`);
    });
    lines.push("");
  }

  // Log parameters
  if (config.logParams) {
    lines.push(
      "    # Log model parameters",
      "    mlflow.log_params({",
      `        "architecture": "${parameters.architecture}",`,
      `        "total_parameters": ${parameters.totalParams},`,
      `        "num_layers": ${parameters.layers},`,
      `        "framework": "${parameters.framework}",`,
      parameters.dataset ? `        "dataset": "${parameters.dataset}",` : "",
      `        "batch_size": ${parameters.batchSize},`,
      `        "epochs": ${parameters.epochs},`,
      `        "learning_rate": ${parameters.learningRate},`,
      `        "optimizer": "${parameters.optimizer}",`,
      `        "loss": "${parameters.loss}"`,
      "    })",
      ""
    );
  }

  return lines.join("\n");
}

/**
 * Generate MLflow metrics logging code
 */
export function generateMLflowMetricsLogging(framework: 'keras' | 'pytorch' | 'jax'): string {
  switch (framework) {
    case 'keras':
      return `
    # Log training metrics
    for epoch in range(len(history.history['loss'])):
        mlflow.log_metrics({
            "train_loss": history.history['loss'][epoch],
            "train_accuracy": history.history.get('accuracy', [0])[epoch] if epoch < len(history.history.get('accuracy', [])) else 0,
            "val_loss": history.history.get('val_loss', [0])[epoch] if epoch < len(history.history.get('val_loss', [])) else 0,
            "val_accuracy": history.history.get('val_accuracy', [0])[epoch] if epoch < len(history.history.get('val_accuracy', [])) else 0,
        }, step=epoch)
    
    # Log final metrics
    mlflow.log_metrics({
        "final_train_accuracy": history.history.get('accuracy', [0])[-1] if history.history.get('accuracy') else 0,
        "final_val_accuracy": history.history.get('val_accuracy', [0])[-1] if history.history.get('val_accuracy') else 0,
        "final_train_loss": history.history['loss'][-1],
        "final_val_loss": history.history.get('val_loss', [0])[-1] if history.history.get('val_loss') else 0,
    })`;

    case 'pytorch':
      return `
    # Log training metrics (add this inside your training loop)
    # for epoch in range(num_epochs):
    #     # ... training code ...
    #     mlflow.log_metrics({
    #         "train_loss": epoch_loss,
    #         "train_accuracy": epoch_accuracy,
    #         "val_loss": val_loss,
    #         "val_accuracy": val_accuracy,
    #     }, step=epoch)`;

    case 'jax':
      return `
    # Log training metrics (add this inside your training loop)
    # for epoch in range(num_epochs):
    #     # ... training code ...
    #     mlflow.log_metrics({
    #         "train_loss": float(epoch_loss),
    #         "val_loss": float(val_loss),
    #     }, step=epoch)`;

    default:
      return "";
  }
}

/**
 * Generate MLflow model logging code
 */
export function generateMLflowModelLogging(framework: 'keras' | 'pytorch' | 'jax'): string {
  switch (framework) {
    case 'keras':
      return `
    # Log the trained model
    mlflow.tensorflow.log_model(
        model, 
        "model",
        registered_model_name=f"${framework}_model_{mlflow.active_run().info.run_id[:8]}"
    )`;

    case 'pytorch':
      return `
    # Log the trained model
    import mlflow.pytorch
    mlflow.pytorch.log_model(
        model, 
        "model",
        registered_model_name=f"pytorch_model_{mlflow.active_run().info.run_id[:8]}"
    )`;

    case 'jax':
      return `
    # Log model parameters
    import pickle
    with open("model_params.pkl", "wb") as f:
        pickle.dump(params, f)
    mlflow.log_artifact("model_params.pkl")`;

    default:
      return "";
  }
}

/**
 * Generate complete MLflow integration code
 */
export function generateCompleteMLflowCode(
  modelCode: string,
  config: ExperimentConfig,
  parameters: ModelParameters
): string {
  const setup = generateMLflowSetup(config);
  const runContext = generateMLflowRunContext(config, parameters);
  const metricsLogging = config.logMetrics ? generateMLflowMetricsLogging(parameters.framework) : "";
  const modelLogging = config.logModel ? generateMLflowModelLogging(parameters.framework) : "";

  // Insert MLflow code into the model training code
  const lines = modelCode.split('\n');
  const modelFitIndex = lines.findIndex(line => 
    line.includes('model.fit(') || 
    line.includes('model.train()') || 
    line.includes('for epoch in range')
  );

  if (modelFitIndex === -1) {
    // If no training code found, append MLflow code at the end
    return `${setup}\n${runContext}\n    # Your model training code here\n    ${modelCode.split('\n').map(line => `    ${line}`).join('\n')}\n${metricsLogging}\n${modelLogging}\n`;
  }

  // Insert MLflow context around training code
  const beforeTraining = lines.slice(0, modelFitIndex);
  const trainingCode = lines.slice(modelFitIndex);

  return [
    setup,
    runContext,
    "    # Model definition and compilation",
    ...beforeTraining.map(line => `    ${line}`),
    "",
    "    # Model training",
    ...trainingCode.map(line => `    ${line}`),
    "",
    metricsLogging,
    modelLogging,
    ""
  ].join('\n');
}

/**
 * Extract model parameters from layers for logging
 */
export function extractModelParameters(
  layers: LayerObject[],
  framework: 'keras' | 'pytorch' | 'jax',
  dataset?: DatasetProfile
): ModelParameters {
  const totalParams = layers.reduce((sum, layer) => {
    // Simple parameter estimation - could be enhanced with actual calculation
    switch (layer.type) {
      case 'Dense':
        return sum + (Number(layer.params.units) || 128) * 1000; // Rough estimate
      case 'Conv2D':
        return sum + (Number(layer.params.filters) || 32) * 1000;
      default:
        return sum + 100;
    }
  }, 0);

  return {
    architecture: layers.map(l => l.type).join('-'),
    totalParams,
    layers: layers.length,
    framework,
    dataset: dataset?.name,
    batchSize: dataset?.recommendedBatchSize || 32,
    epochs: dataset?.recommendedEpochs || 10,
    learningRate: dataset?.recommendedLearningRate || 0.001,
    optimizer: 'adam',
    loss: dataset?.outputType === 'regression' ? 'mse' : 'categorical_crossentropy'
  };
}
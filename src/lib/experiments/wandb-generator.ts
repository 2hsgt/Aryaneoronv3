/**
 * Weights & Biases Experiment Tracking Code Generation
 * 
 * Generates W&B integration code for experiment tracking,
 * real-time monitoring, and model versioning.
 */

import type { LayerObject } from "../dag-parser";
import type { DatasetProfile } from "../datasets/profiles";
import type { ModelParameters } from "./mlflow-generator";

export interface WandBConfig {
  projectName: string;
  runName?: string;
  entity?: string;
  tags?: string[];
  notes?: string;
  logModel: boolean;
  logMetrics: boolean;
  logGradients: boolean;
  watchModel: boolean;
}

/**
 * Generate W&B initialization code
 */
export function generateWandBSetup(config: WandBConfig, parameters: ModelParameters): string {
  const lines: string[] = [
    "import wandb",
    "from wandb.keras import WandbCallback  # For Keras",
    "",
    "# Initialize Weights & Biases",
    "wandb.init(",
    `    project="${config.projectName}",`
  ];

  if (config.runName) {
    lines.push(`    name="${config.runName}",`);
  }

  if (config.entity) {
    lines.push(`    entity="${config.entity}",`);
  }

  if (config.tags && config.tags.length > 0) {
    lines.push(`    tags=${JSON.stringify(config.tags)},`);
  }

  if (config.notes) {
    lines.push(`    notes="${config.notes}",`);
  }

  lines.push(
    "    config={",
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
    "    }",
    ")",
    ""
  );

  return lines.join("\n");
}

/**
 * Generate W&B model watching code
 */
export function generateWandBModelWatch(framework: 'keras' | 'pytorch' | 'jax'): string {
  switch (framework) {
    case 'keras':
      return `
# Watch model for gradient and parameter tracking
wandb.watch(model, log="all", log_freq=100)`;

    case 'pytorch':
      return `
# Watch model for gradient and parameter tracking
wandb.watch(model, log="all", log_freq=100)`;

    case 'jax':
      return `
# JAX model watching (manual logging required)
# wandb.watch is not directly supported for JAX`;

    default:
      return "";
  }
}

/**
 * Generate W&B training integration code
 */
export function generateWandBTrainingIntegration(framework: 'keras' | 'pytorch' | 'jax'): string {
  switch (framework) {
    case 'keras':
      return `
# Add W&B callback to model.fit()
history = model.fit(
    x_train, y_train,
    batch_size=wandb.config.batch_size,
    epochs=wandb.config.epochs,
    validation_data=(x_test, y_test),
    callbacks=[
        WandbCallback(
            monitor="val_accuracy",
            save_model=True,
            log_weights=True,
            log_gradients=True
        )
    ],
    verbose=1
)

# Log additional custom metrics
wandb.log({
    "final_train_accuracy": history.history.get('accuracy', [0])[-1] if history.history.get('accuracy') else 0,
    "final_val_accuracy": history.history.get('val_accuracy', [0])[-1] if history.history.get('val_accuracy') else 0,
    "total_parameters": wandb.config.total_parameters
})`;

    case 'pytorch':
      return `
# Training loop with W&B logging
model.train()
for epoch in range(wandb.config.epochs):
    epoch_loss = 0.0
    correct = 0
    total = 0
    
    for batch_idx, (data, target) in enumerate(train_loader):
        optimizer.zero_grad()
        output = model(data)
        loss = criterion(output, target)
        loss.backward()
        optimizer.step()
        
        epoch_loss += loss.item()
        _, predicted = torch.max(output.data, 1)
        total += target.size(0)
        correct += (predicted == target).sum().item()
        
        # Log batch metrics
        if batch_idx % 100 == 0:
            wandb.log({
                "batch_loss": loss.item(),
                "batch_accuracy": 100 * correct / total,
                "epoch": epoch,
                "batch": batch_idx
            })
    
    # Log epoch metrics
    epoch_accuracy = 100 * correct / total
    wandb.log({
        "epoch_loss": epoch_loss / len(train_loader),
        "epoch_accuracy": epoch_accuracy,
        "epoch": epoch
    })
    
    print(f'Epoch {epoch+1}/{wandb.config.epochs}, Loss: {epoch_loss/len(train_loader):.4f}, Accuracy: {epoch_accuracy:.2f}%')`;

    case 'jax':
      return `
# Training loop with W&B logging (JAX)
for epoch in range(wandb.config.epochs):
    epoch_loss = 0.0
    num_batches = 0
    
    for batch in train_dataset:
        params, opt_state, loss = train_step(params, opt_state, batch)
        epoch_loss += loss
        num_batches += 1
        
        # Log batch metrics
        if num_batches % 100 == 0:
            wandb.log({
                "batch_loss": float(loss),
                "epoch": epoch,
                "batch": num_batches
            })
    
    # Log epoch metrics
    avg_loss = epoch_loss / num_batches
    wandb.log({
        "epoch_loss": float(avg_loss),
        "epoch": epoch
    })
    
    print(f'Epoch {epoch+1}/{wandb.config.epochs}, Loss: {avg_loss:.4f}')`;

    default:
      return "";
  }
}

/**
 * Generate W&B model saving code
 */
export function generateWandBModelSaving(framework: 'keras' | 'pytorch' | 'jax'): string {
  switch (framework) {
    case 'keras':
      return `
# Save model to W&B
model.save("model.h5")
wandb.save("model.h5")

# Log model as artifact
artifact = wandb.Artifact("model", type="model")
artifact.add_file("model.h5")
wandb.log_artifact(artifact)`;

    case 'pytorch':
      return `
# Save model to W&B
torch.save(model.state_dict(), "model.pth")
wandb.save("model.pth")

# Log model as artifact
artifact = wandb.Artifact("model", type="model")
artifact.add_file("model.pth")
wandb.log_artifact(artifact)`;

    case 'jax':
      return `
# Save model parameters to W&B
import pickle
with open("model_params.pkl", "wb") as f:
    pickle.dump(params, f)
wandb.save("model_params.pkl")

# Log model as artifact
artifact = wandb.Artifact("model", type="model")
artifact.add_file("model_params.pkl")
wandb.log_artifact(artifact)`;

    default:
      return "";
  }
}

/**
 * Generate complete W&B integration code
 */
export function generateCompleteWandBCode(
  modelCode: string,
  config: WandBConfig,
  parameters: ModelParameters
): string {
  const setup = generateWandBSetup(config, parameters);
  const modelWatch = config.watchModel ? generateWandBModelWatch(parameters.framework) : "";
  const trainingIntegration = generateWandBTrainingIntegration(parameters.framework);
  const modelSaving = config.logModel ? generateWandBModelSaving(parameters.framework) : "";

  const lines = [
    setup,
    "",
    "# Your model definition",
    modelCode.split('\n').slice(0, -5).join('\n'), // Remove the basic training code
    "",
    modelWatch,
    "",
    trainingIntegration,
    "",
    modelSaving,
    "",
    "# Finish the W&B run",
    "wandb.finish()"
  ];

  return lines.join('\n');
}

/**
 * Generate W&B hyperparameter sweep configuration
 */
export function generateWandBSweepConfig(parameters: ModelParameters): string {
  return `
# W&B Hyperparameter Sweep Configuration
sweep_config = {
    'method': 'bayes',  # or 'grid', 'random'
    'metric': {
        'name': 'val_accuracy',
        'goal': 'maximize'
    },
    'parameters': {
        'learning_rate': {
            'distribution': 'log_uniform_values',
            'min': 0.0001,
            'max': 0.1
        },
        'batch_size': {
            'values': [16, 32, 64, 128]
        },
        'optimizer': {
            'values': ['adam', 'sgd', 'rmsprop']
        },
        'dropout_rate': {
            'distribution': 'uniform',
            'min': 0.1,
            'max': 0.5
        }
    }
}

# Initialize sweep
sweep_id = wandb.sweep(sweep_config, project="${parameters.dataset || 'neural_network'}_sweep")

# Define training function for sweep
def train_sweep():
    with wandb.init():
        config = wandb.config
        
        # Build model with sweep parameters
        # ... your model building code here ...
        
        # Train with sweep parameters
        # ... your training code here ...

# Run sweep
wandb.agent(sweep_id, train_sweep, count=10)  # Run 10 experiments
`;
}

/**
 * Generate W&B dashboard creation code
 */
export function generateWandBDashboard(): string {
  return `
# Create custom W&B dashboard
# You can create custom charts and panels at: https://wandb.ai/your-entity/your-project

# Example: Log custom charts
import matplotlib.pyplot as plt
import numpy as np

# Create a custom plot
fig, ax = plt.subplots()
ax.plot(history.history['accuracy'], label='Training Accuracy')
ax.plot(history.history['val_accuracy'], label='Validation Accuracy')
ax.set_xlabel('Epoch')
ax.set_ylabel('Accuracy')
ax.legend()

# Log the plot to W&B
wandb.log({"accuracy_plot": wandb.Image(fig)})
plt.close()

# Log confusion matrix (for classification)
from sklearn.metrics import confusion_matrix
import seaborn as sns

y_pred = model.predict(x_test)
y_pred_classes = np.argmax(y_pred, axis=1)
y_true = np.argmax(y_test, axis=1)

cm = confusion_matrix(y_true, y_pred_classes)
plt.figure(figsize=(10, 8))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
plt.title('Confusion Matrix')
plt.ylabel('True Label')
plt.xlabel('Predicted Label')

wandb.log({"confusion_matrix": wandb.Image(plt)})
plt.close()
`;
}
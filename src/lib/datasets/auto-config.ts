/**
 * Auto-configuration utilities for dataset-based layer setup
 * 
 * Automatically configures Input and Output layers based on dataset profiles
 */

import type { Node } from "@xyflow/react";
import type { DatasetProfile } from "./profiles";
import { getDefaultParams } from "../layers/parameters";

/**
 * Create an Input node configured for a specific dataset
 */
export function createInputNodeFromDataset(
  dataset: DatasetProfile,
  position: { x: number; y: number } = { x: 100, y: 100 }
): Node {
  const inputParams: any = {
    ...getDefaultParams("Input"),
    inputType: dataset.inputType,
  };

  // Configure shape-specific parameters
  switch (dataset.inputType) {
    case 'image_grayscale':
      inputParams.height = dataset.inputShape[0];
      inputParams.width = dataset.inputShape[1];
      inputParams.channels = 1;
      break;
    case 'image_color':
      inputParams.height = dataset.inputShape[0];
      inputParams.width = dataset.inputShape[1];
      inputParams.channels = dataset.inputShape[2] || 3;
      break;
    case 'image_custom':
      inputParams.height = dataset.inputShape[0];
      inputParams.width = dataset.inputShape[1];
      inputParams.channels = dataset.inputShape[2] || 1;
      break;
    case 'flat_data':
      inputParams.flatSize = dataset.inputShape[0];
      break;
    case 'sequence':
      inputParams.seqLength = dataset.inputShape[0];
      inputParams.features = dataset.inputShape[1] || 128;
      break;
    case 'sequence_indices':
      inputParams.seqIndicesLength = dataset.inputShape[0];
      break;
  }

  return {
    id: `input-${Date.now()}`,
    type: "layerNode",
    position,
    data: {
      type: "Input",
      params: inputParams,
      datasetId: dataset.id, // Store dataset reference
    },
  };
}

/**
 * Create an Output node configured for a specific dataset
 */
export function createOutputNodeFromDataset(
  dataset: DatasetProfile,
  position: { x: number; y: number } = { x: 100, y: 400 }
): Node {
  const outputParams: any = {
    ...getDefaultParams("Output"),
    outputType: dataset.outputType,
  };

  // Configure output-specific parameters
  switch (dataset.outputType) {
    case 'multiclass':
      outputParams.numClasses = dataset.numClasses;
      break;
    case 'binary':
      outputParams.numClasses = 2;
      break;
    case 'regression':
      outputParams.units = dataset.numClasses;
      break;
    case 'multilabel':
      outputParams.units = dataset.numClasses;
      break;
  }

  return {
    id: `output-${Date.now()}`,
    type: "layerNode",
    position,
    data: {
      type: "Output",
      params: outputParams,
      datasetId: dataset.id, // Store dataset reference
    },
  };
}

/**
 * Create a complete Input-Output pair for a dataset
 */
export function createDatasetNodes(
  dataset: DatasetProfile,
  startPosition: { x: number; y: number } = { x: 100, y: 100 }
): { inputNode: Node; outputNode: Node } {
  const inputNode = createInputNodeFromDataset(dataset, startPosition);
  const outputNode = createOutputNodeFromDataset(dataset, {
    x: startPosition.x,
    y: startPosition.y + 300,
  });

  return { inputNode, outputNode };
}

/**
 * Generate dataset-specific training configuration
 */
export function generateTrainingConfig(dataset: DatasetProfile) {
  return {
    batchSize: dataset.recommendedBatchSize,
    epochs: dataset.recommendedEpochs,
    learningRate: dataset.recommendedLearningRate,
    dataAugmentation: dataset.requiresDataAugmentation,
    optimizer: 'adam',
    loss: dataset.outputType === 'regression' ? 'mse' : 
          dataset.outputType === 'binary' ? 'binary_crossentropy' : 
          'categorical_crossentropy',
    metrics: dataset.outputType === 'regression' ? ['mae'] : ['accuracy'],
  };
}

/**
 * Generate dataset-specific training code
 */
export function generateDatasetTrainingCode(
  dataset: DatasetProfile,
  framework: 'keras' | 'pytorch' | 'jax' = 'keras',
  modelCode: string
): string {
  const config = generateTrainingConfig(dataset);
  const loadingCode = dataset.loadingCode[framework];

  switch (framework) {
    case 'keras':
      return `${loadingCode}

${modelCode}

# Training configuration optimized for ${dataset.name}
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=${config.learningRate}),
    loss='${config.loss}',
    metrics=${JSON.stringify(config.metrics)}
)

# Training
history = model.fit(
    x_train, y_train,
    batch_size=${config.batchSize},
    epochs=${config.epochs},
    validation_data=(x_test, y_test),
    verbose=1
)

# Evaluation
test_loss, test_accuracy = model.evaluate(x_test, y_test, verbose=0)
print(f'Test accuracy: {test_accuracy:.4f}')`;

    case 'pytorch':
      return `${loadingCode}

${modelCode}

# Training configuration optimized for ${dataset.name}
criterion = nn.CrossEntropyLoss() if "${config.loss}" != "mse" else nn.MSELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=${config.learningRate})

# Training loop
model.train()
for epoch in range(${config.epochs}):
    running_loss = 0.0
    for batch_idx, (data, target) in enumerate(train_loader):
        optimizer.zero_grad()
        output = model(data)
        loss = criterion(output, target)
        loss.backward()
        optimizer.step()
        running_loss += loss.item()
    
    print(f'Epoch {epoch+1}/${config.epochs}, Loss: {running_loss/len(train_loader):.4f}')

# Evaluation
model.eval()
correct = 0
total = 0
with torch.no_grad():
    for data, target in test_loader:
        outputs = model(data)
        _, predicted = torch.max(outputs.data, 1)
        total += target.size(0)
        correct += (predicted == target).sum().item()

print(f'Test Accuracy: {100 * correct / total:.2f}%')`;

    case 'jax':
      return `${loadingCode}

${modelCode}

# Training configuration optimized for ${dataset.name}
def loss_fn(params, batch):
    logits = model.apply(params, batch['image'])
    if "${config.loss}" == "mse":
        return jnp.mean((logits - batch['label']) ** 2)
    else:
        return optax.softmax_cross_entropy_with_integer_labels(logits, batch['label']).mean()

# Initialize optimizer
optimizer = optax.adam(learning_rate=${config.learningRate})
params = model.init(jax.random.PRNGKey(0), jnp.ones((1, *${JSON.stringify(dataset.inputShape)})))
opt_state = optimizer.init(params)

# Training step
@jax.jit
def train_step(params, opt_state, batch):
    loss, grads = jax.value_and_grad(loss_fn)(params, batch)
    updates, opt_state = optimizer.update(grads, opt_state)
    params = optax.apply_updates(params, updates)
    return params, opt_state, loss

# Training loop
for epoch in range(${config.epochs}):
    epoch_loss = 0.0
    num_batches = 0
    for batch in ds_train:
        params, opt_state, loss = train_step(params, opt_state, batch)
        epoch_loss += loss
        num_batches += 1
    
    print(f'Epoch {epoch+1}/${config.epochs}, Loss: {epoch_loss/num_batches:.4f}')`;
  }
}

/**
 * Suggest optimal layer configurations based on dataset
 */
export function suggestLayerConfigurations(dataset: DatasetProfile): Record<string, any> {
  const suggestions: Record<string, any> = {};

  // Dense layer suggestions
  if (dataset.category === 'tabular') {
    suggestions.Dense = {
      units: Math.max(32, Math.min(512, dataset.inputShape[0] * 4)),
      activation: 'relu',
    };
  } else {
    suggestions.Dense = {
      units: dataset.numClasses > 100 ? 512 : 128,
      activation: 'relu',
    };
  }

  // Conv2D suggestions for image data
  if (dataset.category === 'image') {
    suggestions.Conv2D = {
      filters: dataset.inputShape[0] > 32 ? 64 : 32,
      kernel_size: dataset.inputShape[0] > 32 ? '(5,5)' : '(3,3)',
      activation: 'relu',
    };
  }

  // LSTM suggestions for text data
  if (dataset.category === 'text') {
    suggestions.LSTM = {
      units: dataset.vocabSize && dataset.vocabSize > 10000 ? 128 : 64,
      return_sequences: false,
    };
    
    suggestions.Embedding = {
      input_dim: dataset.vocabSize || 10000,
      output_dim: 128,
      input_length: dataset.maxLength || 100,
    };
  }

  // Dropout suggestions
  suggestions.Dropout = {
    rate: dataset.requiresDataAugmentation ? 0.5 : 0.3,
  };

  return suggestions;
}
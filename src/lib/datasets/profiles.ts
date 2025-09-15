/**
 * Dataset Profiles - Pre-defined configurations for popular ML datasets
 * 
 * Contains real specifications for well-known datasets to enable
 * automatic configuration of Input/Output layers and training parameters.
 */

export interface DatasetProfile {
  id: string;
  name: string;
  description: string;
  category: 'image' | 'text' | 'tabular' | 'audio' | 'time_series';
  
  // Input configuration
  inputShape: number[];
  inputType: 'image_grayscale' | 'image_color' | 'image_custom' | 'flat_data' | 'sequence' | 'sequence_indices';
  
  // Output configuration
  numClasses: number;
  classNames?: string[];
  outputType: 'multiclass' | 'binary' | 'regression' | 'multilabel';
  
  // Dataset metadata
  sampleSize: number;
  testSize?: number;
  
  // Training recommendations
  recommendedBatchSize: number;
  recommendedEpochs: number;
  recommendedLearningRate: number;
  requiresDataAugmentation: boolean;
  
  // Additional parameters
  vocabSize?: number;
  maxLength?: number;
  
  // Architecture suggestions
  recommendedArchitectures: string[];
  
  // Dataset loading code
  loadingCode: {
    keras: string;
    pytorch: string;
    jax: string;
  };
}

/**
 * Popular ML datasets with their real specifications
 */
export const DATASET_PROFILES: Record<string, DatasetProfile> = {
  // ============================================================================
  // IMAGE DATASETS
  // ============================================================================
  
  'mnist': {
    id: 'mnist',
    name: 'MNIST Digits',
    description: 'Grayscale images of handwritten digits (0-9)',
    category: 'image',
    inputShape: [28, 28, 1],
    inputType: 'image_grayscale',
    numClasses: 10,
    classNames: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    outputType: 'multiclass',
    sampleSize: 60000,
    testSize: 10000,
    recommendedBatchSize: 128,
    recommendedEpochs: 10,
    recommendedLearningRate: 0.001,
    requiresDataAugmentation: false,
    recommendedArchitectures: ['simple-classifier', 'lenet-cnn'],
    loadingCode: {
      keras: `
# Load MNIST dataset
(x_train, y_train), (x_test, y_test) = tf.keras.datasets.mnist.load_data()

# Preprocessing
x_train = x_train.reshape(-1, 28, 28, 1).astype('float32') / 255.0
x_test = x_test.reshape(-1, 28, 28, 1).astype('float32') / 255.0
y_train = tf.keras.utils.to_categorical(y_train, 10)
y_test = tf.keras.utils.to_categorical(y_test, 10)`,
      pytorch: `
# Load MNIST dataset
from torchvision import datasets, transforms

transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize((0.1307,), (0.3081,))
])

train_dataset = datasets.MNIST('data', train=True, download=True, transform=transform)
test_dataset = datasets.MNIST('data', train=False, transform=transform)

train_loader = torch.utils.data.DataLoader(train_dataset, batch_size=128, shuffle=True)
test_loader = torch.utils.data.DataLoader(test_dataset, batch_size=128, shuffle=False)`,
      jax: `
# Load MNIST dataset
import tensorflow_datasets as tfds

ds_train, ds_test = tfds.load('mnist', split=['train', 'test'], as_supervised=True)

def preprocess(image, label):
    image = tf.cast(image, tf.float32) / 255.0
    return image, label

ds_train = ds_train.map(preprocess).batch(128).prefetch(tf.data.AUTOTUNE)
ds_test = ds_test.map(preprocess).batch(128).prefetch(tf.data.AUTOTUNE)`
    }
  },

  'cifar10': {
    id: 'cifar10',
    name: 'CIFAR-10',
    description: 'Color images of 10 different object classes',
    category: 'image',
    inputShape: [32, 32, 3],
    inputType: 'image_color',
    numClasses: 10,
    classNames: ['airplane', 'automobile', 'bird', 'cat', 'deer', 'dog', 'frog', 'horse', 'ship', 'truck'],
    outputType: 'multiclass',
    sampleSize: 50000,
    testSize: 10000,
    recommendedBatchSize: 32,
    recommendedEpochs: 100,
    recommendedLearningRate: 0.001,
    requiresDataAugmentation: true,
    recommendedArchitectures: ['resnet-like', 'vgg-style'],
    loadingCode: {
      keras: `
# Load CIFAR-10 dataset
(x_train, y_train), (x_test, y_test) = tf.keras.datasets.cifar10.load_data()

# Preprocessing
x_train = x_train.astype('float32') / 255.0
x_test = x_test.astype('float32') / 255.0
y_train = tf.keras.utils.to_categorical(y_train, 10)
y_test = tf.keras.utils.to_categorical(y_test, 10)

# Data augmentation
datagen = tf.keras.preprocessing.image.ImageDataGenerator(
    rotation_range=15,
    width_shift_range=0.1,
    height_shift_range=0.1,
    horizontal_flip=True
)`,
      pytorch: `
# Load CIFAR-10 dataset
from torchvision import datasets, transforms

transform_train = transforms.Compose([
    transforms.RandomCrop(32, padding=4),
    transforms.RandomHorizontalFlip(),
    transforms.ToTensor(),
    transforms.Normalize((0.4914, 0.4822, 0.4465), (0.2023, 0.1994, 0.2010))
])

transform_test = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize((0.4914, 0.4822, 0.4465), (0.2023, 0.1994, 0.2010))
])

train_dataset = datasets.CIFAR10('data', train=True, download=True, transform=transform_train)
test_dataset = datasets.CIFAR10('data', train=False, transform=transform_test)

train_loader = torch.utils.data.DataLoader(train_dataset, batch_size=32, shuffle=True)
test_loader = torch.utils.data.DataLoader(test_dataset, batch_size=32, shuffle=False)`,
      jax: `
# Load CIFAR-10 dataset
import tensorflow_datasets as tfds

ds_train, ds_test = tfds.load('cifar10', split=['train', 'test'], as_supervised=True)

def preprocess_train(image, label):
    image = tf.cast(image, tf.float32) / 255.0
    # Add data augmentation here
    return image, label

def preprocess_test(image, label):
    image = tf.cast(image, tf.float32) / 255.0
    return image, label

ds_train = ds_train.map(preprocess_train).batch(32).prefetch(tf.data.AUTOTUNE)
ds_test = ds_test.map(preprocess_test).batch(32).prefetch(tf.data.AUTOTUNE)`
    }
  },

  'fashion_mnist': {
    id: 'fashion_mnist',
    name: 'Fashion-MNIST',
    description: 'Grayscale images of fashion items',
    category: 'image',
    inputShape: [28, 28, 1],
    inputType: 'image_grayscale',
    numClasses: 10,
    classNames: ['T-shirt/top', 'Trouser', 'Pullover', 'Dress', 'Coat', 'Sandal', 'Shirt', 'Sneaker', 'Bag', 'Ankle boot'],
    outputType: 'multiclass',
    sampleSize: 60000,
    testSize: 10000,
    recommendedBatchSize: 128,
    recommendedEpochs: 20,
    recommendedLearningRate: 0.001,
    requiresDataAugmentation: true,
    recommendedArchitectures: ['lenet-cnn', 'simple-cnn'],
    loadingCode: {
      keras: `
# Load Fashion-MNIST dataset
(x_train, y_train), (x_test, y_test) = tf.keras.datasets.fashion_mnist.load_data()

# Preprocessing
x_train = x_train.reshape(-1, 28, 28, 1).astype('float32') / 255.0
x_test = x_test.reshape(-1, 28, 28, 1).astype('float32') / 255.0
y_train = tf.keras.utils.to_categorical(y_train, 10)
y_test = tf.keras.utils.to_categorical(y_test, 10)`,
      pytorch: `
# Load Fashion-MNIST dataset
from torchvision import datasets, transforms

transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize((0.2860,), (0.3530,))
])

train_dataset = datasets.FashionMNIST('data', train=True, download=True, transform=transform)
test_dataset = datasets.FashionMNIST('data', train=False, transform=transform)

train_loader = torch.utils.data.DataLoader(train_dataset, batch_size=128, shuffle=True)
test_loader = torch.utils.data.DataLoader(test_dataset, batch_size=128, shuffle=False)`,
      jax: `
# Load Fashion-MNIST dataset
import tensorflow_datasets as tfds

ds_train, ds_test = tfds.load('fashion_mnist', split=['train', 'test'], as_supervised=True)

def preprocess(image, label):
    image = tf.cast(image, tf.float32) / 255.0
    return image, label

ds_train = ds_train.map(preprocess).batch(128).prefetch(tf.data.AUTOTUNE)
ds_test = ds_test.map(preprocess).batch(128).prefetch(tf.data.AUTOTUNE)`
    }
  },

  // ============================================================================
  // TEXT DATASETS
  // ============================================================================

  'imdb': {
    id: 'imdb',
    name: 'IMDB Reviews',
    description: 'Binary sentiment classification of movie reviews',
    category: 'text',
    inputShape: [500],
    inputType: 'sequence_indices',
    numClasses: 2,
    classNames: ['negative', 'positive'],
    outputType: 'binary',
    sampleSize: 25000,
    testSize: 25000,
    recommendedBatchSize: 64,
    recommendedEpochs: 10,
    recommendedLearningRate: 0.001,
    requiresDataAugmentation: false,
    vocabSize: 10000,
    maxLength: 500,
    recommendedArchitectures: ['lstm-classifier', 'simple-rnn'],
    loadingCode: {
      keras: `
# Load IMDB dataset
(x_train, y_train), (x_test, y_test) = tf.keras.datasets.imdb.load_data(num_words=10000)

# Pad sequences
x_train = tf.keras.preprocessing.sequence.pad_sequences(x_train, maxlen=500)
x_test = tf.keras.preprocessing.sequence.pad_sequences(x_test, maxlen=500)

# Convert labels to categorical
y_train = tf.keras.utils.to_categorical(y_train, 2)
y_test = tf.keras.utils.to_categorical(y_test, 2)`,
      pytorch: `
# Load IMDB dataset
from torchtext.datasets import IMDB
from torchtext.data.utils import get_tokenizer
from collections import Counter
import torch

# Load dataset
train_iter, test_iter = IMDB(split=('train', 'test'))

# Build vocabulary and create data loaders
tokenizer = get_tokenizer('basic_english')
# Additional preprocessing code would go here`,
      jax: `
# Load IMDB dataset
import tensorflow_datasets as tfds

ds_train, ds_test = tfds.load('imdb_reviews', split=['train', 'test'], as_supervised=True)

def preprocess(text, label):
    # Tokenization and padding would go here
    return text, label

ds_train = ds_train.map(preprocess).batch(64).prefetch(tf.data.AUTOTUNE)
ds_test = ds_test.map(preprocess).batch(64).prefetch(tf.data.AUTOTUNE)`
    }
  },

  // ============================================================================
  // TABULAR DATASETS
  // ============================================================================

  'boston_housing': {
    id: 'boston_housing',
    name: 'Boston Housing',
    description: 'Regression task to predict house prices',
    category: 'tabular',
    inputShape: [13],
    inputType: 'flat_data',
    numClasses: 1,
    outputType: 'regression',
    sampleSize: 404,
    testSize: 102,
    recommendedBatchSize: 32,
    recommendedEpochs: 100,
    recommendedLearningRate: 0.001,
    requiresDataAugmentation: false,
    recommendedArchitectures: ['tabular-mlp', 'simple-regression'],
    loadingCode: {
      keras: `
# Load Boston Housing dataset
(x_train, y_train), (x_test, y_test) = tf.keras.datasets.boston_housing.load_data()

# Normalize features
mean = x_train.mean(axis=0)
std = x_train.std(axis=0)
x_train = (x_train - mean) / std
x_test = (x_test - mean) / std`,
      pytorch: `
# Load Boston Housing dataset
from sklearn.datasets import load_boston
from sklearn.preprocessing import StandardScaler
import torch

# Load data
boston = load_boston()
X, y = boston.data, boston.target

# Split and normalize
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Convert to tensors
X_tensor = torch.FloatTensor(X_scaled)
y_tensor = torch.FloatTensor(y)`,
      jax: `
# Load Boston Housing dataset
from sklearn.datasets import load_boston
import jax.numpy as jnp

# Load data
boston = load_boston()
X, y = boston.data, boston.target

# Normalize
X_mean = X.mean(axis=0)
X_std = X.std(axis=0)
X_normalized = (X - X_mean) / X_std

# Convert to JAX arrays
X_jax = jnp.array(X_normalized)
y_jax = jnp.array(y)`
    }
  },

  'iris': {
    id: 'iris',
    name: 'Iris Dataset',
    description: 'Classic multiclass classification of iris species',
    category: 'tabular',
    inputShape: [4],
    inputType: 'flat_data',
    numClasses: 3,
    classNames: ['setosa', 'versicolor', 'virginica'],
    outputType: 'multiclass',
    sampleSize: 150,
    recommendedBatchSize: 16,
    recommendedEpochs: 50,
    recommendedLearningRate: 0.01,
    requiresDataAugmentation: false,
    recommendedArchitectures: ['simple-classifier', 'tabular-mlp'],
    loadingCode: {
      keras: `
# Load Iris dataset
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

iris = load_iris()
X, y = iris.data, iris.target

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Convert to categorical
y_train = tf.keras.utils.to_categorical(y_train, 3)
y_test = tf.keras.utils.to_categorical(y_test, 3)`,
      pytorch: `
# Load Iris dataset
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
import torch

iris = load_iris()
X, y = iris.data, iris.target

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Convert to tensors
X_train = torch.FloatTensor(X_train)
X_test = torch.FloatTensor(X_test)
y_train = torch.LongTensor(y_train)
y_test = torch.LongTensor(y_test)`,
      jax: `
# Load Iris dataset
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
import jax.numpy as jnp

iris = load_iris()
X, y = iris.data, iris.target

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Convert to JAX arrays
X_train = jnp.array(X_train)
X_test = jnp.array(X_test)
y_train = jnp.array(y_train)
y_test = jnp.array(y_test)`
    }
  }
};

/**
 * Get dataset profile by ID
 */
export function getDatasetProfile(datasetId: string): DatasetProfile | undefined {
  return DATASET_PROFILES[datasetId];
}

/**
 * Get all available datasets
 */
export function getAllDatasets(): DatasetProfile[] {
  return Object.values(DATASET_PROFILES);
}

/**
 * Get datasets by category
 */
export function getDatasetsByCategory(category: DatasetProfile['category']): DatasetProfile[] {
  return Object.values(DATASET_PROFILES).filter(dataset => dataset.category === category);
}

/**
 * Search datasets by name or description
 */
export function searchDatasets(query: string): DatasetProfile[] {
  const lowercaseQuery = query.toLowerCase();
  return Object.values(DATASET_PROFILES).filter(dataset => 
    dataset.name.toLowerCase().includes(lowercaseQuery) ||
    dataset.description.toLowerCase().includes(lowercaseQuery)
  );
}
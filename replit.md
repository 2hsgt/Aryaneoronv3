# BlockDL - Visual Neural Network Designer

## Overview

BlockDL is a web-based visual editor for building deep learning models through an intuitive drag-and-drop interface. Users can visually design neural network architectures by connecting layers, automatically generate Keras code, and leverage AI-powered dataset analysis capabilities. The application combines a React-based frontend with a Flask backend, providing both visual design tools and intelligent data science assistance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 19 with TypeScript and Vite for development
- **State Management**: Zustand for centralized flow state, including nodes, edges, and undo/redo history
- **Visual Editor**: React Flow (@xyflow/react) for the drag-and-drop canvas interface
- **UI Components**: Radix UI primitives with custom Tailwind CSS styling
- **Theme System**: Context-based dark/light theme switching with localStorage persistence

### Canvas and Flow Management
- **Node System**: Custom LayerNode components representing neural network layers with configurable parameters
- **Edge System**: Custom DeletableEdge components for connections between layers with hover-to-delete functionality
- **Validation**: Real-time shape computation and error detection for layer connections
- **Code Generation**: Automatic conversion from visual graph to Keras Sequential/Functional API code

### Component Structure
- **Three-Panel Layout**: BlockPalette (left) | CanvasEditor (center) | RightPanel (right)
- **Layer Categories**: Organized layer types (Input/Output, Core, Dense, Convolutional, etc.) with color-coded categorization
- **Template System**: Pre-built network architectures for common use cases (CNN, RNN, Autoencoder, etc.)
- **Parameter Management**: Form-based layer configuration with validation and type checking

### AI Integration Architecture
- **Modular Design**: Separate AI Data Science Team module (`ai-data-science-team-master`) maintained independently
- **Backend Integration**: Flask API server that imports and uses the AI module without code duplication
- **Dataset Analysis**: AI-powered quality detection, preprocessing recommendations, and exploratory data analysis
- **Assistant Interface**: Interactive UI for dataset analysis with severity-rated issue detection

### Data Management
- **Project Format**: JSON-based export/import system for saving and loading network designs
- **Dataset Profiles**: Pre-configured settings for popular ML datasets (MNIST, CIFAR-10, etc.)
- **Auto-configuration**: Automatic Input/Output layer setup based on selected datasets

### Code Generation System
- **Multi-Framework Support**: Keras (Sequential/Functional API), with planned PyTorch and JAX support
- **DAG Parser**: Converts visual graph to topologically sorted layer objects
- **Shape Computation**: Automatic output shape calculation and validation
- **Training Code**: Complete training scripts with data loading and model compilation

## External Dependencies

### Core Frontend Dependencies
- **@xyflow/react**: Visual flow editor for drag-and-drop neural network design
- **React & React-DOM 19**: Core UI framework with latest features
- **Zustand**: Lightweight state management for flow editor state
- **Tailwind CSS 4**: Utility-first styling framework with custom design system

### UI and Interaction
- **Radix UI**: Accessible component primitives (Dialog, Select, Popover, etc.)
- **Lucide React**: Icon library for consistent iconography
- **@uiw/react-codemirror**: Code editor with Python syntax highlighting
- **class-variance-authority**: Type-safe component variant management

### Development and Build Tools
- **Vite 6**: Fast development server and build tool
- **TypeScript 5.8**: Type safety and modern JavaScript features
- **ESLint & TypeScript ESLint**: Code quality and consistency
- **@vitejs/plugin-react-swc**: Fast React compilation with SWC

### Backend Dependencies (Python)
- **Flask**: Lightweight web framework for AI API endpoints
- **AI Data Science Team**: Separate module for dataset analysis and recommendations
- **Python Data Science Stack**: Pandas, NumPy, and visualization libraries (accessed through AI module)

### Utility Libraries
- **graphlib**: Graph data structure manipulation for DAG operations
- **clsx & tailwind-merge**: Conditional CSS class management
- **Zod**: Runtime type validation and schema parsing

### Visualization and Analysis
- **Chart.js/D3.js**: Data visualization capabilities (through AI module integration)
- **MLflow/Weights & Biases**: Experiment tracking integration (code generation)
- **Memory and Parameter Estimation**: Built-in analysis tools for model optimization
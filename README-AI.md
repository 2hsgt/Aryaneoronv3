# BlockDL AI Features Setup Guide

This guide explains how to set up and use the AI features in BlockDL, which provide dataset analysis capabilities similar to Amazon Q Developer and SageMaker Canvas.

## Prerequisites

1. Node.js 12+ (for the frontend)
2. Python 3.7+ (for the backend)
3. pip (Python package manager)

## Setup Instructions

### 1. Frontend Setup

1. Install frontend dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### 3. AI Data Science Team Setup

The AI features use the AI Data Science Team by Business Science as a separate module. To set it up:

1. Ensure the [ai-data-science-team-master](./ai-data-science-team-master) directory is in the project root
2. Install the package in development mode:
   ```bash
   cd ai-data-science-team-master
   pip install -e .
   ```

## Running the Application

1. Start the backend server:
   ```bash
   cd backend
   python app.py
   ```

2. In a separate terminal, start the frontend:
   ```bash
   npm run dev
   ```

3. Open your browser to `http://localhost:5173`

## Using the AI Features

1. Open BlockDL in your browser
2. Design your neural network as usual
3. Switch to the "AI Assistant" tab in the right panel
4. Upload your dataset
5. Click "Analyze" to run the AI-powered dataset analysis
6. Review the detected issues and recommendations
7. Implement the recommendations to improve your dataset quality

## Features

### Dataset Quality Analysis
- Missing data detection
- Duplicate entry identification
- Class imbalance detection
- Corrupted file identification
- Inconsistent naming detection

### Intelligent Recommendations
- Data preprocessing techniques
- Handling missing values
- Addressing class imbalance
- Model architecture suggestions
- Feature engineering approaches

### Exploratory Data Analysis (EDA)
- Missingno for missing data visualization
- Sweetviz for comprehensive EDA reports
- Correlation analysis
- Distribution analysis

## Architecture

### Separate AI Module Approach

The AI Data Science Team remains completely separate from the BlockDL codebase:

```
Project Root/
├── ai-data-science-team-master/     # Separate AI module (the "brains")
├── blockdl/                         # Main BlockDL project
├── backend/                         # BlockDL backend that uses AI Team
├── src/                             # BlockDL frontend
└── example_datasets/                # Sample datasets
```

This approach provides several benefits:
1. **Separation of Concerns**: AI functionality remains separate
2. **Easy Updates**: AI Team can be updated independently
3. **No Code Duplication**: All functionality stays in original location
4. **Modular Architecture**: Clear boundaries between components

## Troubleshooting

### Backend Connection Issues
If the frontend cannot connect to the backend:
1. Ensure the backend server is running on port 5001
2. Check that there are no firewall rules blocking the connection
3. Verify that the API_BASE_URL in [datasetAnalysisService.ts](src/services/datasetAnalysisService.ts) matches your backend URL

### Missing Dependencies
If you encounter import errors:
1. Ensure all dependencies are installed:
   ```bash
   pip install -r backend/requirements.txt
   ```
2. Install the AI Data Science Team package:
   ```bash
   cd ai-data-science-team-master
   pip install -e .
   ```

### Python Path Issues
If the backend cannot find the AI Data Science Team modules:
1. Ensure the [ai-data-science-team-master](./ai-data-science-team-master) directory is in the project root
2. Verify that the path is correctly added in [app.py](backend/app.py)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE.md) for details.
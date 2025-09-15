# Using AI Data Science Team Separately

This document explains how to keep the `ai-data-science-team-master` directory separate from the BlockDL project while still using it as the "brain" for AI-powered dataset analysis.

## Architecture Overview

```
Project Root/
├── ai-data-science-team-master/     # Separate AI module (the "brains")
├── blockdl/                         # Main BlockDL project
├── backend/                         # BlockDL backend that uses AI Team
├── src/                             # BlockDL frontend
└── example_datasets/                # Sample datasets
```

The `ai-data-science-team-master` directory remains completely separate and unchanged. The BlockDL backend accesses its functionality through Python's import system.

## How It Works

### 1. Path Configuration

The backend adds the AI Data Science Team to Python's path:

```python
# In backend/app.py
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ai-data-science-team-master'))
```

### 2. Direct Import

The backend directly imports and uses the AI tools:

```python
from ai_data_science_team.tools.eda import (
    explain_data,
    describe_dataset,
    visualize_missing,
    generate_correlation_funnel,
    generate_sweetviz_report
)
```

### 3. No Code Duplication

All AI functionality remains in the original `ai-data-science-team-master` directory. No files are copied or duplicated.

## Benefits of This Approach

1. **Separation of Concerns**: The AI Data Science Team remains a separate module
2. **Easy Updates**: Updates to the AI Team can be pulled independently
3. **No Code Duplication**: All functionality remains in its original location
4. **Modular Architecture**: Clear separation between UI, backend, and AI components

## Using the AI Data Science Team

### Prerequisites

1. Ensure the `ai-data-science-team-master` directory is in the project root
2. Install the AI Data Science Team dependencies:
   ```bash
   cd ai-data-science-team-master
   pip install -e .
   ```

### Running the System

1. **Start the backend**:
   ```bash
   cd backend
   python app.py
   ```

2. **Start the frontend**:
   ```bash
   npm run dev
   ```

3. **Use the AI Assistant**:
   - Upload a dataset through the web interface
   - The backend will use the separate AI Data Science Team for analysis
   - Results are displayed in the UI

## For Brain Tumor Datasets

The system is particularly effective for brain tumor datasets because:

1. **Missing Data Detection**: Uses missingno library to identify missing MRI scans
2. **Duplicate Detection**: Finds duplicate patient records
3. **Class Imbalance Analysis**: Analyzes tumor type distributions
4. **Correlation Analysis**: Identifies relationships between features

## Example Usage

```python
# This is how the backend uses the separate AI Team
from ai_data_science_team.tools.eda import explain_data

# Convert pandas DataFrame to dict
data_raw = df.to_dict()

# Use AI Team tool directly
explanation = explain_data.invoke({"data_raw": data_raw})
```

## Updating the AI Data Science Team

To update the AI capabilities:

1. **Pull latest changes**:
   ```bash
   cd ai-data-science-team-master
   git pull origin main
   ```

2. **Update dependencies**:
   ```bash
   pip install -e . --upgrade
   ```

3. **No changes needed** in BlockDL code - it will automatically use the updated AI Team

## Troubleshooting

### Import Errors

If you see import errors:

1. Verify the path is correct:
   ```python
   sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ai-data-science-team-master'))
   ```

2. Check that the directory structure is correct:
   ```
   project-root/
   ├── ai-data-science-team-master/
   └── backend/
   ```

### Dependency Issues

If tools fail to run:

1. Install AI Data Science Team in development mode:
   ```bash
   cd ai-data-science-team-master
   pip install -e .
   ```

2. Install missing dependencies:
   ```bash
   pip install missingno sweetviz
   ```

## Conclusion

This approach keeps the AI Data Science Team completely separate while allowing the BlockDL system to leverage its powerful capabilities. The "brains" of the AI analysis remain in their original location, maintaining the integrity of both projects while enabling seamless integration.
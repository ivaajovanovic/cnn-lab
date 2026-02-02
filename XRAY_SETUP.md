# CNN Lab X-Ray Mode Setup

## Backend Setup (Python + PyTorch + FastAPI)

### 1. Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Start the Backend Server

```bash
cd backend
uvicorn app.main:app --reload
```

The backend will start at: `http://127.0.0.1:8000`

You can check it's running by visiting: `http://127.0.0.1:8000/health`

## Frontend Setup (React + TypeScript)

### 1. Install Node Dependencies

```bash
cd frontend
npm install
```

### 2. Start the Frontend Dev Server

```bash
cd frontend
npm run dev
```

The frontend will start at: `http://localhost:5173`

## Using X-Ray Mode

1. **Navigate to X-Ray Page**: Click "X-Ray" in the navigation menu

2. **Upload an Image**: Click "Upload Image" and select any image file (JPG, PNG, etc.)

3. **Analyze**: Click "Analyze with CNN" - the backend will:
   - Run the image through a pre-trained ResNet-18
   - Extract feature maps from intermediate layers
   - Generate Grad-CAM heatmaps
   - Create saliency maps
   - Build an activation trace

4. **Explore Tabs**:
   - **Predictions**: See top-5 class predictions
   - **Feature Maps**: View what each CNN layer detects (showing first 16 channels per layer)
   - **Grad-CAM**: See which image regions influenced the prediction (red = high importance)
   - **Saliency**: See which pixels are most sensitive to changes
   - **Activation Trace**: See layer-wise activation strength through the network

## Features Implemented

### Backend (`/backend/app/`)

- **Model Service** (`services/model_service.py`):
  - Pre-trained ResNet-18 (can switch to ResNet-34 or VGG-16)
  - Feature map extraction with hooks
  - Grad-CAM implementation
  - Saliency map generation
  - Activation trace (layer-by-layer activation strength)
  - Two-image comparison mode

- **API Endpoints** (`api/xray.py`):
  - `POST /xray/predict` - Get predictions
  - `POST /xray/feature-maps` - Extract feature maps
  - `POST /xray/gradcam` - Generate Grad-CAM heatmap
  - `POST /xray/saliency` - Generate saliency map
  - `POST /xray/trace` - Get activation trace
  - `POST /xray/compare` - Compare two images
  - `GET /xray/models` - List available models
  - `POST /xray/load-model` - Switch model

### Frontend (`/frontend/src/`)

- **X-Ray Page** (`pages/XRay/XRayPage.tsx`):
  - Image upload interface
  - Tabbed navigation for different visualizations
  - Automatic analysis on upload

- **Visualization Components**:
  - `HeatmapOverlay.tsx` - Overlays heatmaps (Grad-CAM, saliency) on images
  - `FeatureMapGrid.tsx` - Displays feature maps in a grid
  - `ActivationChart.tsx` - Line chart for activation trace

- **API Client** (`lib/api.ts`):
  - Type-safe API calls
  - All endpoints wrapped with proper types

## Architecture

```
Frontend (React)              Backend (FastAPI + PyTorch)
┌─────────────────┐          ┌──────────────────────┐
│  XRayPage.tsx   │          │   model_service.py   │
│                 │          │                      │
│  - Upload image │ ───────► │  - Load ResNet-18    │
│  - Show results │ ◄─────── │  - Extract features  │
│  - Visualize    │          │  - Compute Grad-CAM  │
└─────────────────┘          │  - Generate saliency │
                             └──────────────────────┘
```

## Educational Value

The X-Ray Mode bridges the Foundations Mode concepts to real CNN behavior:

1. **Convolution Lab** → **Feature Maps**: See convolution in action on real images
2. **Pooling Lab** → **Feature Map Sizes**: Notice how dimensions shrink through layers
3. **Pattern Match** → **Grad-CAM**: See where the network "matches" class patterns
4. **Step-by-step logic** → **Activation Trace**: Layer-by-layer activation strength visualized

## Next Steps (Future Enhancements)

- [ ] Add webcam support for live capture
- [ ] Implement two-image comparison UI
- [ ] Add more pre-trained models (MobileNet, EfficientNet)
- [ ] Allow custom model upload
- [ ] Export visualizations as images/video
- [ ] Add mini-quizzes: "Which region will Grad-CAM highlight?"
- [ ] Guided lesson mode connecting Foundations → X-Ray

## Troubleshooting

**Backend won't start:**
- Make sure PyTorch is installed: `pip install torch torchvision`
- Check Python version: Requires Python 3.8+

**Frontend won't connect to backend:**
- Verify backend is running at `http://127.0.0.1:8000`
- Check CORS settings in `backend/app/main.py`

**Model download takes time:**
- First run downloads ResNet-18 (~44MB)
- Subsequent runs use cached model

**Low memory/slow processing:**
- ResNet-18 is lightweight, but you can switch to smaller models
- Reduce image size if needed (backend resizes to 224×224)

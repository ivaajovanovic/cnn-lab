# CNN Lab — From Convolution Basics to CNN X-Ray

An educational web application that connects **CNN fundamentals** (convolution/pooling step-by-step) with **real model interpretability** (feature maps, Grad-CAM, saliency, activation traces).

**🎓 Perfect for:** Students learning CNNs, educators teaching deep learning, anyone curious about how CNNs "see"

---

## ✨ Features

### 🔧 Foundations Mode (Interactive CNN Operations)
- **Convolution Lab**: Step-by-step 3D convolution with stride/padding/bias
- **Pooling Lab**: Max/avg/L2 pooling visualization
- **Activation Lab**: Interactive ReLU, Sigmoid, Tanh visualization
- **Stride & Padding Lab**: Understand output dimensions
- **Batch Normalization Lab**: See how normalization stabilizes training

### 🔬 X-Ray Mode (Real CNN Interpretation)
- **Predictions**: Top-5 class predictions with confidence scores
- **Feature Maps**: See what each CNN layer detects (layer1-4)
- **Grad-CAM**: Heatmap visualization of regions influencing the prediction
- **Saliency Maps**: Pixel-level importance and sensitivity visualization
- **Activation Trace**: Layer-by-layer activation strength progression (with charts)

### 🏠 Enhanced Home Page
- **CNN Theory**: Comprehensive introduction to CNNs and how they work
- **Architecture Visualization**: Visual flow diagram of CNN operations
- **Key Components**: Detailed explanations of convolution, pooling, activation, and dense layers
- **Real-World Applications**: Examples from medical imaging to autonomous vehicles
- **Guided Learning Path**: Step-by-step progression from basics to advanced topics

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Python** 3.8+ (3.11 recommended) ([Download](https://www.python.org/downloads/))
- **pip** (comes with Python)
- **npm** (comes with Node.js)

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd cnn-lab
```

2. **Install Backend Dependencies**
```bash
cd backend
pip install -r requirements.txt
cd ..
```

3. **Install Frontend Dependencies**
```bash
cd frontend
npm install
cd ..
```

### Running the Project

#### Option 1: Automated Startup (Windows - Recommended)
```powershell
.\start.ps1
```
This script will:
- Start the backend server on port 8000
- Start the frontend server on port 5173
- Automatically open your browser

#### Option 2: Manual Startup (All Platforms)

**Terminal 1 - Backend:**
```bash
cd backend
# Set Python path (Windows PowerShell)
$env:PYTHONPATH = "$(Get-Location)\..\..\backend"
# Or for Linux/Mac
export PYTHONPATH="$(pwd)/../backend"

# Start server
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Then open: **http://localhost:5173**

---

## 📚 Project Structure

```
cnn-lab/
├── backend/                      # FastAPI + PyTorch backend
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── api/
│   │   │   └── xray.py          # X-Ray endpoints
│   │   ├── services/
│   │   │   └── model_service.py # CNN model + explainability
│   │   └── core/
│   │       └── imagenet_labels.py # ImageNet class labels
│   └── requirements.txt          # Python dependencies
│
├── frontend/                     # React + TypeScript frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home/            # Landing page
│   │   │   ├── Foundations/     # CNN operation labs
│   │   │   │   ├── ConvolutionLab.tsx
│   │   │   │   ├── PoolingLab.tsx
│   │   │   │   ├── ActivationLab.tsx
│   │   │   │   ├── StridePaddingLab.tsx
│   │   │   │   └── BatchNormalizationLab.tsx
│   │   │   └── XRay/            # Model interpretation
│   │   │       └── XRayPage.tsx
│   │   ├── components/
│   │   │   ├── foundations/     # Foundation lab components
│   │   │   └── xray/            # Visualization components
│   │   │       ├── FeatureMapGrid.tsx
│   │   │       ├── HeatmapOverlay.tsx
│   │   │       └── ActivationChart.tsx
│   │   ├── layout/
│   │   │   └── AppLayout.tsx    # Main layout wrapper
│   │   └── lib/
│   │       ├── api.ts           # API client
│   │       └── math/
│   │           └── convolution.ts # Math utilities
│   ├── package.json              # Node dependencies
│   └── vite.config.ts           # Vite configuration
│
├── start.ps1                     # Automated startup script (Windows)
├── README.md                     # This file
├── TESTING_GUIDE.md             # Testing procedures
├── XRAY_SETUP.md                # Detailed X-Ray setup guide
└── XRAY_IMPLEMENTATION.md       # Technical implementation details
```

---

## 🎯 Usage Guide

### Foundations Mode
1. Navigate to **"Foundations"** in the top menu
2. Choose a lab from the tabs:
   - **Convolution** - Interactive kernel × input visualization
   - **Pooling** - Max/Avg pooling step-by-step
   - **Activation** - ReLU, Sigmoid, Tanh functions
   - **Stride & Padding** - Output dimension calculator
   - **Batch Normalization** - Distribution normalization demo
3. Adjust parameters using sliders and inputs
4. See real-time visualization updates

### X-Ray Mode
1. Navigate to **"X-Ray"** in the top menu
2. **Upload an image** or drag & drop
3. Click **"Analyze with CNN"**
4. Explore the tabs:
   - **Predictions**: Top-5 ImageNet classes with probabilities
   - **Feature Maps**: Layer-by-layer feature visualizations
   - **Grad-CAM**: Heatmap showing important regions
   - **Saliency**: Pixel-level sensitivity map
   - **Activation Trace**: Layer activation strength chart

---

## 🧱 Tech Stack

### Frontend
- **React 19** + **TypeScript** - UI framework
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Recharts** - Data visualization
- **Tailwind CSS** - Styling

### Backend
- **FastAPI** - Modern Python web framework
- **PyTorch 2.0+** - Deep learning library
- **TorchVision** - Pre-trained models and transforms
- **Uvicorn** - ASGI server
- **NumPy** - Numerical computations
- **Pillow** - Image processing

### Model
- **ResNet-18** (default) - 18-layer residual network
- Pre-trained on ImageNet (1000 classes)
- ~44MB model size
- Also supports: ResNet-34, VGG-16

---

## 📖 API Endpoints

### Backend API (http://127.0.0.1:8000)

**X-Ray Endpoints:**
- `POST /xray/predict` - Get top-5 predictions
- `POST /xray/feature-maps` - Extract layer feature maps
- `POST /xray/gradcam` - Generate Grad-CAM heatmap
- `POST /xray/saliency` - Generate saliency map
- `POST /xray/trace` - Get activation trace
- `POST /xray/compare` - Compare two images
- `GET /xray/models` - List available models
- `POST /xray/load-model` - Switch model

**API Documentation:**
- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

---

## 🎓 Educational Value

This project bridges the gap between theory and practice:

1. **Foundations Mode**: Learn convolution manually with small tensors
2. **X-Ray Mode**: See those same operations happening in a real CNN

**Learning Path:**
```
Manual Convolution → Feature Maps in ResNet
Manual Pooling → Dimension shrinking in layers
Batch Normalization → Why modern CNNs train so well
Step-by-step → Activation trace progression
```

---

## 🔧 Requirements

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Python** 3.8+ (3.11 recommended) ([Download](https://www.python.org/downloads/))
- **RAM**: 4GB+ (for model loading)
- **GPU**: Optional (CPU works fine for demos)
- **Disk Space**: ~500MB (includes dependencies and model)

---

## 🐛 Troubleshooting

### Backend Issues

**Backend won't start:**
```bash
# NumPy version conflict
pip install "numpy<2"  # PyTorch needs numpy 1.x

# PYTHONPATH not set
# Windows PowerShell:
$env:PYTHONPATH = "$PWD\backend"
# Linux/Mac:
export PYTHONPATH="$(pwd)/backend"
```

**Module not found errors:**
```bash
cd backend
pip install -r requirements.txt --upgrade
```

**Model download slow:**
- First run downloads ResNet-18 (~44MB) from PyTorch Hub
- Subsequent runs use cached model from `~/.cache/torch/hub/`

**Out of memory:**
- ResNet-18 is lightweight (~44MB RAM)
- Close other applications
- Use smaller input images (automatically resized to 224×224)

### Frontend Issues

**npm install fails:**
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Port already in use:**
- Vite will automatically try port 5174, 5175, etc.
- Check terminal output for actual port
- Or manually specify: `npm run dev -- --port 3000`

### API Issues

**CORS errors:**
- Check `backend/app/main.py` includes your frontend port in allowed origins
- Default allowed: `http://localhost:5173`, `http://localhost:5174`

**Connection refused:**
- Ensure backend is running on port 8000
- Check firewall isn't blocking localhost connections
- Verify backend URL in `frontend/src/lib/api.ts`

---

## 🌟 Key Features in Detail

### ✅ Implemented
- ✅ Pre-trained ResNet-18 model (default)
- ✅ Feature map extraction (layer1-4)
- ✅ Grad-CAM visualization
- ✅ Saliency map generation
- ✅ Activation trace with charts
- ✅ Top-5 predictions with confidence
- ✅ Image upload interface
- ✅ Heatmap overlays
- ✅ Interactive parameter controls
- ✅ Batch normalization visualization

### 🚧 Coming Soon
- 📸 Webcam capture (live image analysis)
- 🔄 Two-image comparison UI (backend ready)
- 🧠 More models: VGG, MobileNet, EfficientNet
- 📤 Custom model upload
- 💾 Export visualizations (PNG/SVG)
- 🎓 Guided lesson mode
- 🎬 Animation export

---

## 📝 License

MIT License - See LICENSE file for details.

Educational project for learning purposes.

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'feat: add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

**Ideas for contributions:**
- Add more CNN architectures
- Improve visualizations
- Add more educational content
- Translate to other languages
- Mobile responsiveness improvements

---

## 📧 Support

For questions or issues:
1. Check this README for setup instructions
2. Review [TESTING_GUIDE.md](TESTING_GUIDE.md) for expected behavior
3. Check [XRAY_SETUP.md](XRAY_SETUP.md) for detailed X-Ray setup
4. Open an issue on GitHub with:
   - Your OS and Python/Node versions
   - Error messages or screenshots
   - Steps to reproduce

---

## 🎉 Acknowledgments

- **PyTorch Team** - Excellent pre-trained models and framework
- **FastAPI** - Clean and fast Python web framework
- **React + Vite** - Smooth frontend development experience
- **Explainable AI Research Community** - Grad-CAM and interpretability techniques
- **ImageNet** - Image dataset and class labels

---

**Made with ❤️ for CNN education**

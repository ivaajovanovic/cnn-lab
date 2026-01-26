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
- **Pattern Match Challenge**: See where filters respond most strongly
- **Receptive Fields**: Visualize what each neuron "sees"

### 🔬 X-Ray Mode (Real CNN Interpretation) ⭐ NEW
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

### Option 1: Automated Startup (Windows)
```powershell
.\start.ps1
```
This script will start both backend and frontend servers automatically!

### Option 2: Manual Startup

**Terminal 1 - Backend:**
```bash
cd backend
pip install -r requirements.txt
cd ..
$env:PYTHONPATH="backend"
uvicorn backend.app.main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Then open: **http://localhost:5173** (Vite will show the exact port in the terminal)

---

## 📚 Project Structure

```
cnn-lab/
├── backend/              # FastAPI + PyTorch backend
│   ├── app/
│   │   ├── main.py      # FastAPI app entry point
│   │   ├── api/
│   │   │   └── xray.py  # X-Ray endpoints
│   │   ├── services/
│   │   │   └── model_service.py  # CNN model + explainability
│   │   └── core/
│   └── requirements.txt
│
├── frontend/            # React + TypeScript frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Foundations/  # Convolution/Pooling labs
│   │   │   └── XRay/         # Model interpretation
│   │   ├── components/
│   │   │   └── xray/         # Visualization components
│   │   └── lib/
│   │       └── api.ts        # API client
│   └── package.json
│
├── start.ps1            # Automated startup script (Windows)
├── XRAY_SETUP.md        # Detailed setup guide (gitignored)
└── XRAY_IMPLEMENTATION.md  # Technical details (gitignored)
```

---

## 🎯 Usage Guide

### Foundations Mode
1. Navigate to "Foundations" in the menu
2. Choose a lab (Convolution, Pooling, Activation, etc.)
3. Adjust parameters (kernel size, stride, padding)
4. Interact with visualizations to understand operations

### X-Ray Mode (New!)
1. Navigate to "X-Ray" in the menu
2. Upload an image (or use webcam - coming soon)
3. Click "Analyze with CNN"
4. Explore tabs:
   - **Predictions**: See what the model thinks
   - **Feature Maps**: See intermediate activations
   - **Grad-CAM**: See important regions (heatmap)
   - **Saliency**: See sensitive pixels
   - **Activation Trace**: See layer-wise activation strength

---

## 🧱 Tech Stack

### Frontend
- React 19 + TypeScript
- Vite (build tool)
- React Router (navigation)
- Recharts (charts/graphs)

### Backend
- FastAPI (Python web framework)
- PyTorch 2.0+ (deep learning)
- TorchVision (pre-trained models)
- Uvicorn (ASGI server)

---

## 📖 Documentation

**Note:** Documentation files are excluded from git (see .gitignore) for development use only.

- XRAY_SETUP.md - Complete setup instructions (if available locally)
- XRAY_IMPLEMENTATION.md - Technical implementation details (if available locally)
- TESTING_GUIDE.md - Testing procedures and expected behavior
- REFACTORING_SUMMARY.md - Recent refactoring changelog

---

## 🎓 Educational Value

This project bridges the gap between theory and practice:

1. **Foundations Mode**: Learn convolution manually with small tensors
2. **X-Ray Mode**: See those same operations happening in a real CNN

**Learning Path:**
```
Manual Convolution → Feature Maps in ResNet
Manual Pooling → Dimension shrinking in layers
Pattern Matching → Grad-CAM activation regions
Step-by-step → Activation trace progression
```

---

## 🔧 Requirements

- **Node.js** 18+ 
- **Python** 3.8+ (3.11 recommended)
- **RAM**: 4GB+ (model loading)
- **GPU**: Optional (CPU works fine for demos)

---

## 🌟 Key Features in Detail

### ✅ Implemented
- ✅ Pre-trained ResNet-18 model
- ✅ Feature map extraction (layer1-4)
- ✅ Grad-CAM visualization
- ✅ Saliency map generation
- ✅ Activation trace (layer-wise activation strength)
- ✅ Top-5 predictions
- ✅ Image upload interface
- ✅ Heatmap overlays
- ✅ Interactive charts

### 🚧 Coming Soon
- 📸 Webcam capture (live image analysis)
- 🔄 Two-image comparison UI (backend ready, needs frontend)
- 🧠 More models: VGG, MobileNet, EfficientNet (backend supports switching)
- 📤 Custom model upload
- 💾 Export visualizations (download heatmaps/charts)
- 🎓 Guided lesson mode with step-by-step tutorials
- 🎬 Animation export for Foundations labs

---

## 🐛 Troubleshooting

**Backend won't start:**
```bash
pip install "numpy<2"  # PyTorch needs numpy 1.x
```

**CORS errors:**
- Check `backend/app/main.py` includes your frontend port
- Default ports: Frontend=5173 (Vite default), Backend=8000

**Model download slow:**
- First run downloads ResNet-18 (~44MB)
- Cached for subsequent runs

**Out of memory:**
- ResNet-18 is lightweight (~44MB)
- Close other applications
- Use smaller images

---

## 📝 License

Educational project - MIT License

---

## 🤝 Contributing

This is an educational project. Feel free to:
- Fork and experiment
- Add more models
- Improve visualizations
- Create better educational content

---

## 📧 Support

For questions or issues:
1. Check [XRAY_SETUP.md](XRAY_SETUP.md) for setup help
2. Check [XRAY_IMPLEMENTATION.md](XRAY_IMPLEMENTATION.md) for technical details

---

## 🎉 Acknowledgments

- PyTorch team for excellent pre-trained models
- FastAPI for the clean Python API framework
- React + Vite for smooth frontend development
- The explainable AI research community

---

**Made with ❤️ for CNN education**

---

## 🚀 Quick Start (Local)

### 1) Clone
```bash
git clone https://github.com/<your-username>/cnn-lab.git
cd cnn-lab

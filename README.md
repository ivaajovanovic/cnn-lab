# CNN Lab — From Convolution Basics to CNN X-Ray (Hybrid Web App)

An educational web application that connects **CNN fundamentals** (convolution/pooling step-by-step, tensor cubes, export) with **real model interpretability** (feature maps, saliency, Grad-CAM, confidence traces, two-image comparison).

This repo is **hybrid**:
- **Frontend (React + Vite)**: interactive visuals, labs, and exports.
- **Backend (FastAPI)**: model inference + explainability endpoints.

---

## ✨ Features

### Foundations Mode (runs fully in the browser)
- **Convolution Lab**: step-by-step convolution with stride/padding/bias; integer tensor values; highlighted receptive field.
- **Pooling Lab**: max/avg/L2/weighted pooling step-by-step.
- **Pattern Match Challenge**: shows maximum responses when input patches match filters (and negative matches).

### Model X-Ray Mode (hybrid: UI + backend)
- Upload image or use webcam capture (frontend).
- Backend returns:
  - **Top-k predictions**
  - **Intermediate feature maps**
  - **Saliency map**
  - **Grad-CAM heatmap**
  - **Layer-by-layer confidence trace** (probe-based)
- **Two-image compare**: side-by-side internal representation and explanations.

---

## 🧱 Tech Stack

### Frontend
- React + TypeScript + Vite
- Tailwind CSS
- Three.js (3D tensor cubes)
- Recharts (confidence/activation plots)

### Backend
- FastAPI (Python)
- PyTorch (recommended for hooks + Grad-CAM)
- Uvicorn server

---

## ✅ Requirements

- Node.js 18+ (recommended)
- Python 3.10+ (3.11 also OK)
- (Optional) GPU for faster inference (not required)

---

## 🚀 Quick Start (Local)

### 1) Clone
```bash
git clone https://github.com/<your-username>/cnn-lab.git
cd cnn-lab

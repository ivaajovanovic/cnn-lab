"""
X-Ray API endpoints for CNN explainability
"""
from fastapi import APIRouter, File, UploadFile, Form
from typing import Optional
from app.services.model_service import model_service

router = APIRouter(prefix="/xray", tags=["xray"])


@router.post("/predict")
async def predict(file: UploadFile = File(...)):
    """Run inference on uploaded image"""
    image_data = await file.read()
    result = model_service.predict(image_data)
    return result


@router.post("/feature-maps")
async def get_feature_maps(
    file: UploadFile = File(...),
    layer: Optional[str] = Form(None)
):
    """Get feature maps from specified layer"""
    image_data = await file.read()
    result = model_service.get_feature_maps(image_data, layer)
    return result


@router.post("/gradcam")
async def get_gradcam(
    file: UploadFile = File(...),
    target_class: Optional[int] = Form(None),
    target_layer: Optional[str] = Form("layer4")
):
    """Generate Grad-CAM heatmap"""
    image_data = await file.read()
    result = model_service.generate_gradcam(image_data, target_class, target_layer)
    return result


@router.post("/saliency")
async def get_saliency(
    file: UploadFile = File(...),
    target_class: Optional[int] = Form(None)
):
    """Generate saliency map"""
    image_data = await file.read()
    result = model_service.generate_saliency(image_data, target_class)
    return result


@router.post("/trace")
async def get_activation_trace(file: UploadFile = File(...)):
    """Get layer-by-layer activation strength trace"""
    image_data = await file.read()
    result = model_service.generate_activation_trace(image_data)
    return result


@router.post("/compare")
async def compare_images(
    file1: UploadFile = File(...),
    file2: UploadFile = File(...)
):
    """Compare two images side-by-side"""
    image1_data = await file1.read()
    image2_data = await file2.read()
    result = model_service.compare_images(image1_data, image2_data)
    return result


@router.get("/models")
async def list_models():
    """List available models"""
    return {
        "models": [
            {"name": "resnet18", "description": "ResNet-18 (11.7M params)"},
            {"name": "resnet34", "description": "ResNet-34 (21.8M params)"},
            {"name": "vgg16", "description": "VGG-16 (138M params)"}
        ],
        "current": "resnet18"
    }


@router.post("/load-model")
async def load_model(model_name: str = Form(...)):
    """Load a different model"""
    result = model_service.load_model(model_name)
    return result

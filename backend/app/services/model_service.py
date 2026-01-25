"""
CNN Model Service - handles model loading, inference, and explainability
"""
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import models, transforms
from PIL import Image
import numpy as np
from typing import Dict, List, Tuple
import io
import base64
from app.core.imagenet_labels import IMAGENET_CLASSES


class CNNModelService:
    def __init__(self):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = None
        self.feature_maps = {}
        self.gradients = {}
        self.layer_names = []
        
        # ImageNet class labels (all 1000 classes)
        self.class_labels = IMAGENET_CLASSES
        
        # Image preprocessing
        self.preprocess = transforms.Compose([
            transforms.Resize(256),
            transforms.CenterCrop(224),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ])
        
        # Load default model
        self.load_model("resnet18")
    
    def load_model(self, model_name: str = "resnet18"):
        """Load a pre-trained model"""
        if model_name == "resnet18":
            self.model = models.resnet18(pretrained=True)
        elif model_name == "resnet34":
            self.model = models.resnet34(pretrained=True)
        elif model_name == "vgg16":
            self.model = models.vgg16(pretrained=True)
        else:
            raise ValueError(f"Model {model_name} not supported")
        
        self.model = self.model.to(self.device)
        self.model.eval()
        
        # Register hooks for feature extraction
        self._register_hooks()
        
        return {"status": "loaded", "model": model_name}
    
    def _register_hooks(self):
        """Register forward hooks to capture intermediate feature maps"""
        self.feature_maps = {}
        self.layer_names = []
        
        def get_activation(name):
            def hook(model, input, output):
                self.feature_maps[name] = output.detach()
            return hook
        
        # Register hooks for ResNet layers
        if hasattr(self.model, 'layer1'):
            self.model.layer1.register_forward_hook(get_activation('layer1'))
            self.layer_names.append('layer1')
        if hasattr(self.model, 'layer2'):
            self.model.layer2.register_forward_hook(get_activation('layer2'))
            self.layer_names.append('layer2')
        if hasattr(self.model, 'layer3'):
            self.model.layer3.register_forward_hook(get_activation('layer3'))
            self.layer_names.append('layer3')
        if hasattr(self.model, 'layer4'):
            self.model.layer4.register_forward_hook(get_activation('layer4'))
            self.layer_names.append('layer4')
    
    def preprocess_image(self, image_data: bytes) -> torch.Tensor:
        """Convert image bytes to preprocessed tensor"""
        image = Image.open(io.BytesIO(image_data)).convert('RGB')
        return self.preprocess(image).unsqueeze(0).to(self.device)
    
    def predict(self, image_data: bytes) -> Dict:
        """Run inference and return predictions"""
        img_tensor = self.preprocess_image(image_data)
        
        with torch.no_grad():
            output = self.model(img_tensor)
            probabilities = F.softmax(output, dim=1)
            
            # Get top 5 predictions
            top5_prob, top5_idx = torch.topk(probabilities, 5)
            
            predictions = []
            for i in range(5):
                idx = top5_idx[0][i].item()
                prob = top5_prob[0][i].item()
                predictions.append({
                    "class_id": idx,
                    "class_name": self.class_labels[idx] if idx < len(self.class_labels) else f"class_{idx}",
                    "probability": float(prob)
                })
        
        return {
            "predictions": predictions,
            "predicted_class": predictions[0]["class_name"],
            "confidence": predictions[0]["probability"]
        }
    
    def get_feature_maps(self, image_data: bytes, layer_name: str = None) -> Dict:
        """Extract feature maps from specified layer"""
        img_tensor = self.preprocess_image(image_data)
        
        with torch.no_grad():
            _ = self.model(img_tensor)
        
        if layer_name and layer_name in self.feature_maps:
            features = self.feature_maps[layer_name]
        else:
            # Return all layers
            return {
                "layers": self.layer_names,
                "feature_maps": {
                    name: self._process_feature_map(self.feature_maps[name])
                    for name in self.layer_names
                }
            }
        
        return {
            "layer": layer_name,
            "feature_map": self._process_feature_map(features)
        }
    
    def _process_feature_map(self, features: torch.Tensor) -> Dict:
        """Process feature map tensor for visualization"""
        # features shape: (1, C, H, W)
        features = features[0]  # Remove batch dimension
        
        # Get statistics
        num_channels = features.shape[0]
        height = features.shape[1]
        width = features.shape[2]
        
        # Convert first 16 channels to numpy for visualization
        num_display = min(16, num_channels)
        feature_images = []
        
        for i in range(num_display):
            channel = features[i].cpu().numpy()
            # Normalize to 0-255
            channel_norm = ((channel - channel.min()) / (channel.max() - channel.min() + 1e-8) * 255).astype(np.uint8)
            feature_images.append(channel_norm.tolist())
        
        return {
            "shape": [num_channels, height, width],
            "num_channels": num_channels,
            "height": height,
            "width": width,
            "channels": feature_images
        }
    
    def generate_gradcam(self, image_data: bytes, target_class: int = None, target_layer: str = "layer4") -> Dict:
        """Generate Grad-CAM heatmap with proper gradient computation"""
        img_tensor = self.preprocess_image(image_data)
        img_tensor.requires_grad = True
        
        # Storage for gradients
        gradients_storage = {}
        
        def backward_hook(module, grad_input, grad_output):
            gradients_storage['value'] = grad_output[0]
        
        # Register backward hook on target layer
        if target_layer not in self.feature_maps or target_layer not in self.layer_names:
            target_layer = self.layer_names[-1]
        
        target_layer_module = getattr(self.model, target_layer)
        handle = target_layer_module.register_full_backward_hook(backward_hook)
        
        # Forward pass
        output = self.model(img_tensor)
        
        if target_class is None:
            target_class = output.argmax(dim=1).item()
        
        # Zero gradients
        self.model.zero_grad()
        
        # Backward pass for target class
        class_score = output[0, target_class]
        class_score.backward(retain_graph=True)
        
        # Get activations and gradients
        activations = self.feature_maps[target_layer][0]  # (C, H, W)
        gradients = gradients_storage['value'][0]  # (C, H, W)
        
        # Remove hook
        handle.remove()
        
        # Global average pooling on gradients to get weights
        weights = gradients.mean(dim=(1, 2))  # (C,)
        
        # Weighted combination of activation maps
        cam = torch.zeros(activations.shape[1:], dtype=torch.float32, device=self.device)
        for i, w in enumerate(weights):
            cam += w * activations[i]
        
        # Apply ReLU to focus on positive contributions
        cam = F.relu(cam)
        
        # Normalize to [0, 1]
        cam = cam - cam.min()
        cam = cam / (cam.max() + 1e-8)
        
        # Resize to input size
        cam = F.interpolate(
            cam.unsqueeze(0).unsqueeze(0),
            size=(224, 224),
            mode='bilinear',
            align_corners=False
        )[0, 0]
        
        # Convert to numpy
        heatmap = cam.cpu().detach().numpy()
        
        return {
            "heatmap": heatmap.tolist(),
            "target_class": target_class,
            "class_name": self.class_labels[target_class] if target_class < len(self.class_labels) else f"class_{target_class}",
            "layer": target_layer
        }
    
    def generate_saliency(self, image_data: bytes, target_class: int = None) -> Dict:
        """Generate saliency map"""
        img_tensor = self.preprocess_image(image_data)
        img_tensor.requires_grad = True
        
        # Forward pass
        output = self.model(img_tensor)
        
        if target_class is None:
            target_class = output.argmax(dim=1).item()
        
        # Backward pass
        self.model.zero_grad()
        class_score = output[0, target_class]
        class_score.backward()
        
        # Get gradient
        saliency = img_tensor.grad[0].abs().max(dim=0)[0]  # Max across channels
        
        # Normalize
        saliency = saliency - saliency.min()
        saliency = saliency / (saliency.max() + 1e-8)
        
        return {
            "saliency_map": saliency.cpu().numpy().tolist(),
            "target_class": target_class,
            "class_name": self.class_labels[target_class] if target_class < len(self.class_labels) else f"class_{target_class}"
        }
    
    def generate_activation_trace(self, image_data: bytes) -> Dict:
        """
        Generate layer-by-layer activation strength trace.
        
        This computes the average magnitude of neuron activations at each layer
        as the image flows through the network. This is NOT class confidence at 
        intermediate layers - it's a measure of how intensely neurons are firing.
        
        Computation:
        - Extract feature maps at each layer
        - Apply global average pooling over spatial dimensions
        - Average across all channels to get a single activation strength value
        
        Note: Only the final output layer represents actual class probability.
        Intermediate layers show processing intensity, not classification confidence.
        """
        img_tensor = self.preprocess_image(image_data)
        
        with torch.no_grad():
            output = self.model(img_tensor)
            final_probs = F.softmax(output, dim=1)
            predicted_class = output.argmax(dim=1).item()
        
        trace_data = []
        
        for layer_name in self.layer_names:
            features = self.feature_maps[layer_name]
            
            # Global average pooling over spatial dimensions
            pooled = F.adaptive_avg_pool2d(features, (1, 1))
            
            # Average activation magnitude across channels
            activation_strength = pooled.mean().item()
            
            trace_data.append({
                "layer": layer_name,
                "activation_strength": float(activation_strength),
                "num_channels": features.shape[1]
            })
        
        # Add final output layer (this IS the actual class confidence)
        trace_data.append({
            "layer": "output",
            "activation_strength": final_probs[0, predicted_class].item(),
            "num_channels": output.shape[1]
        })
        
        return {
            "trace": trace_data,
            "predicted_class": predicted_class,
            "class_name": self.class_labels[predicted_class] if predicted_class < len(self.class_labels) else f"class_{predicted_class}",
            "final_confidence": final_probs[0, predicted_class].item()
        }
    
    def compare_images(self, image1_data: bytes, image2_data: bytes) -> Dict:
        """Compare two images side-by-side"""
        pred1 = self.predict(image1_data)
        pred2 = self.predict(image2_data)
        
        gradcam1 = self.generate_gradcam(image1_data)
        gradcam2 = self.generate_gradcam(image2_data)
        
        return {
            "image1": {
                "prediction": pred1,
                "gradcam": gradcam1
            },
            "image2": {
                "prediction": pred2,
                "gradcam": gradcam2
            }
        }


# Global instance
model_service = CNNModelService()

export const API_BASE = "http://127.0.0.1:8000";

export async function healthCheck(): Promise<{ status: string }> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) {
    throw new Error(`Health check failed: ${res.status}`);
  }
  return res.json();
}

// X-Ray API types
export interface Prediction {
  class_id: number;
  class_name: string;
  probability: number;
}

export interface PredictionResult {
  predictions: Prediction[];
  predicted_class: string;
  confidence: number;
}

export interface FeatureMap {
  shape: [number, number, number];
  num_channels: number;
  height: number;
  width: number;
  channels: number[][];
}

export interface FeatureMapsResult {
  layers?: string[];
  feature_maps?: Record<string, FeatureMap>;
  layer?: string;
  feature_map?: FeatureMap;
}

export interface GradCAMResult {
  heatmap: number[][];
  target_class: number;
  class_name: string;
  layer: string;
}

export interface SaliencyResult {
  saliency_map: number[][];
  target_class: number;
  class_name: string;
}

export interface ActivationTracePoint {
  layer: string;
  activation_strength: number;
  num_channels: number;
}

export interface ActivationTraceResult {
  trace: ActivationTracePoint[];
  predicted_class: number;
  class_name: string;
  final_confidence: number;
}

export interface CompareResult {
  image1: {
    prediction: PredictionResult;
    gradcam: GradCAMResult;
  };
  image2: {
    prediction: PredictionResult;
    gradcam: GradCAMResult;
  };
}

// X-Ray API calls
export async function predictImage(file: File): Promise<PredictionResult> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/xray/predict`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Prediction failed: ${res.status}`);
  }

  return res.json();
}

export async function getFeatureMaps(
  file: File,
  layer?: string
): Promise<FeatureMapsResult> {
  const formData = new FormData();
  formData.append("file", file);
  if (layer) {
    formData.append("layer", layer);
  }

  const res = await fetch(`${API_BASE}/xray/feature-maps`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Feature maps failed: ${res.status}`);
  }

  return res.json();
}

export async function getGradCAM(
  file: File,
  targetClass?: number,
  targetLayer: string = "layer4"
): Promise<GradCAMResult> {
  const formData = new FormData();
  formData.append("file", file);
  if (targetClass !== undefined) {
    formData.append("target_class", targetClass.toString());
  }
  formData.append("target_layer", targetLayer);

  const res = await fetch(`${API_BASE}/xray/gradcam`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Grad-CAM failed: ${res.status}`);
  }

  return res.json();
}

export async function getSaliency(
  file: File,
  targetClass?: number
): Promise<SaliencyResult> {
  const formData = new FormData();
  formData.append("file", file);
  if (targetClass !== undefined) {
    formData.append("target_class", targetClass.toString());
  }

  const res = await fetch(`${API_BASE}/xray/saliency`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Saliency failed: ${res.status}`);
  }

  return res.json();
}

export async function getActivationTrace(
  file: File
): Promise<ActivationTraceResult> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/xray/trace`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Activation trace failed: ${res.status}`);
  }

  return res.json();
}

export async function compareImages(
  file1: File,
  file2: File
): Promise<CompareResult> {
  const formData = new FormData();
  formData.append("file1", file1);
  formData.append("file2", file2);

  const res = await fetch(`${API_BASE}/xray/compare`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Compare failed: ${res.status}`);
  }

  return res.json();
}

export async function listModels(): Promise<{
  models: Array<{ name: string; description: string }>;
  current: string;
}> {
  const res = await fetch(`${API_BASE}/xray/models`);

  if (!res.ok) {
    throw new Error(`List models failed: ${res.status}`);
  }

  return res.json();
}

export async function loadModel(modelName: string): Promise<{
  status: string;
  model: string;
}> {
  const formData = new FormData();
  formData.append("model_name", modelName);

  const res = await fetch(`${API_BASE}/xray/load-model`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Load model failed: ${res.status}`);
  }

  return res.json();
}


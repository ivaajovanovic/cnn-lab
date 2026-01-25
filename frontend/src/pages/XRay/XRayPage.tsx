import { useState, useRef } from "react";
import {
  predictImage,
  getFeatureMaps,
  getGradCAM,
  getSaliency,
  getActivationTrace,
} from "../../lib/api";
import type {
  PredictionResult,
  FeatureMapsResult,
  GradCAMResult,
  SaliencyResult,
  ActivationTraceResult,
} from "../../lib/api";
import HeatmapOverlay from "../../components/xray/HeatmapOverlay";
import FeatureMapGrid from "../../components/xray/FeatureMapGrid";
import ActivationChart from "../../components/xray/ActivationChart";

type TabType = "predictions" | "features" | "gradcam" | "saliency" | "trace";

export default function XRayPage() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [activeTab, setActiveTab] = useState<TabType>("predictions");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  // Results state
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [featureMaps, setFeatureMaps] = useState<FeatureMapsResult | null>(null);
  const [gradcam, setGradcam] = useState<GradCAMResult | null>(null);
  const [saliency, setSaliency] = useState<SaliencyResult | null>(null);
  const [activationTrace, setActivationTrace] = useState<ActivationTraceResult | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<string>("layer1");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setImageUrl(URL.createObjectURL(file));
      // Reset results
      setPrediction(null);
      setFeatureMaps(null);
      setGradcam(null);
      setSaliency(null);
      setActivationTrace(null);
      setError("");
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setLoading(true);
    setError("");

    try {
      console.log("Starting analysis...");
      
      // Run all analyses
      const [predResult, featuresResult, gradcamResult, saliencyResult, activationTraceResult] =
        await Promise.all([
          predictImage(selectedImage),
          getFeatureMaps(selectedImage),
          getGradCAM(selectedImage),
          getSaliency(selectedImage),
          getActivationTrace(selectedImage),
        ]);

      console.log("Analysis complete!");
      setPrediction(predResult);
      setFeatureMaps(featuresResult);
      setGradcam(gradcamResult);
      setSaliency(saliencyResult);
      setActivationTrace(activationTraceResult);
    } catch (err) {
      console.error("Analysis error:", err);
      const errorMessage = err instanceof Error ? err.message : "Analysis failed";
      setError(`${errorMessage}. Make sure the backend is running at http://127.0.0.1:8000`);
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: TabType; label: string; description: string }[] = [
    {
      id: "predictions",
      label: "Predictions",
      description: "Top predictions from the model",
    },
    {
      id: "features",
      label: "Feature Maps",
      description: "Intermediate layer activations",
    },
    {
      id: "gradcam",
      label: "Grad-CAM",
      description: "Class activation mapping",
    },
    {
      id: "saliency",
      label: "Saliency",
      description: "Input gradient visualization",
    },
    {
      id: "trace",
      label: "Activation Trace",
      description: "Layer-wise activation strength",
    },
  ];

  return (
    <div className="container stack">
      {/* Header and Upload Section */}
      <div style={{ backgroundColor: 'var(--panel)', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 8px 0' }}>Model X-Ray</h2>
        <p style={{ fontSize: '0.875rem', opacity: 0.7, margin: '0 0 12px 0' }}>
          Explore how a CNN processes images internally. Upload an image to see feature maps, Grad-CAM, saliency, and activation traces.
        </p>

        {/* Image Upload and Preview in Row */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* Upload Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              style={{ display: 'none' }}
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn"
              style={{ fontSize: '0.875rem', padding: '6px 12px', whiteSpace: 'nowrap' }}
            >
              {selectedImage ? "Change Image" : "Upload Image"}
            </button>

            {selectedImage && (
              <>
                <div style={{ fontSize: '0.75rem', opacity: 0.6, maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedImage.name}
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="btn btn-primary"
                  style={{ fontSize: '0.875rem', padding: '6px 12px' }}
                >
                  {loading ? "Analyzing..." : "Analyze with CNN"}
                </button>
              </>
            )}
          </div>

          {/* Image Preview */}
          {imageUrl && (
            <div style={{ flexShrink: 0 }}>
              <img
                src={imageUrl}
                alt="Selected"
                style={{ width: '140px', height: '140px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }}
              />
            </div>
          )}

          {/* Instructions */}
          {!prediction && (
            <div style={{ flex: 1, backgroundColor: 'var(--panel-strong)', borderRadius: '6px', padding: '10px', fontSize: '0.8rem', minWidth: '200px' }}>
              <h3 style={{ fontWeight: 600, marginBottom: '6px' }}>Quick Guide:</h3>
              <ol style={{ paddingLeft: '20px', margin: 0, lineHeight: 1.5 }}>
                <li>Upload an image</li>
                <li>Click "Analyze with CNN"</li>
                <li>Explore tabs to see how the CNN processes it</li>
              </ol>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div style={{ marginTop: '10px', padding: '10px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '4px', fontSize: '0.875rem', color: '#ef4444' }}>
            {error}
          </div>
        )}
      </div>

      {/* Results Section */}
      {prediction && (
        <div style={{ backgroundColor: 'var(--panel)', borderRadius: '8px', padding: '12px' }}>
          {/* Tabs */}
          <div className="nav-tabs" style={{ marginBottom: '12px' }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`nav-tab ${activeTab === tab.id ? "active" : ""}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div style={{ marginTop: '12px' }}>
            <div style={{ fontSize: '0.75rem', opacity: 0.6, fontStyle: 'italic', marginBottom: '8px' }}>
              {tabs.find((t) => t.id === activeTab)?.description}
            </div>

            {/* Predictions Tab */}
            {activeTab === "predictions" && prediction && (
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>
                  Predicted: {prediction.predicted_class}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {prediction.predictions.map((pred, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '4px' }}>
                        <span>{pred.class_name}</span>
                        <span style={{ fontWeight: 600 }}>
                          {(pred.probability * 100).toFixed(2)}%
                        </span>
                      </div>
                      <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div
                          style={{ width: `${pred.probability * 100}%`, height: '100%', backgroundColor: 'var(--accent)', transition: 'width 0.3s' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Feature Maps Tab */}
            {activeTab === "features" && featureMaps?.feature_maps && (
              <div>
                <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Layer:</label>
                  <select 
                    value={selectedLayer} 
                    onChange={(e) => setSelectedLayer(e.target.value)}
                    className="select"
                  >
                    {Object.keys(featureMaps.feature_maps).map(layer => (
                      <option key={layer} value={layer}>{layer}</option>
                    ))}
                  </select>
                </div>
                {featureMaps.feature_maps[selectedLayer] && (
                  <FeatureMapGrid 
                    featureMap={featureMaps.feature_maps[selectedLayer]} 
                    title={selectedLayer} 
                  />
                )}
              </div>
            )}

            {/* Grad-CAM Tab */}
            {activeTab === "gradcam" && gradcam && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', marginBottom: '12px', padding: '20px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', maxWidth: '1000px', width: '100%' }}>
                  <div style={{ flex: '0 0 auto' }}>
                    <div style={{ fontSize: '0.75rem', marginBottom: '8px', opacity: 0.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Original Image</div>
                    <img src={imageUrl} alt="Original" style={{ width: '320px', height: '320px', objectFit: 'cover', borderRadius: '8px', border: '2px solid rgba(255,255,255,0.08)' }} />
                  </div>
                  <div style={{ flex: '0 0 auto' }}>
                    <div style={{ fontSize: '0.75rem', marginBottom: '8px', opacity: 0.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Attention Map</div>
                    <div style={{ width: '320px' }}>
                      <HeatmapOverlay
                        imageUrl={imageUrl}
                        heatmap={gradcam.heatmap}
                        opacity={0.5}
                      />
                    </div>
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '32px' }}>
                    <div style={{ fontSize: '0.9rem', padding: '12px 16px', backgroundColor: 'rgba(59, 130, 246, 0.12)', borderLeft: '3px solid rgba(59, 130, 246, 0.5)', borderRadius: '6px' }}>
                      <div style={{ opacity: 0.6, fontSize: '0.7rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Target Class</div>
                      <div style={{ fontWeight: 600, fontSize: '1rem' }}>{gradcam.class_name}</div>
                    </div>
                    <div style={{ fontSize: '0.9rem', padding: '12px 16px', backgroundColor: 'rgba(124, 200, 255, 0.12)', borderLeft: '3px solid rgba(124, 200, 255, 0.5)', borderRadius: '6px' }}>
                      <div style={{ opacity: 0.6, fontSize: '0.7rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Layer</div>
                      <div style={{ fontWeight: 600, fontSize: '1rem' }}>{gradcam.layer}</div>
                    </div>
                    <div style={{ fontSize: '0.8rem', padding: '14px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '6px', marginTop: '8px', lineHeight: 1.6 }}>
                      <div style={{ marginBottom: '8px' }}><strong>💡 Interpretation</strong></div>
                      <div style={{ opacity: 0.85 }}>
                        The heatmap shows regions the network focuses on for classification:
                      </div>
                      <div style={{ marginTop: '8px', paddingLeft: '8px' }}>
                        • <span style={{ color: '#ff6b6b', fontWeight: 600 }}>Red/Yellow</span> = High importance<br/>
                        • <span style={{ color: '#4dabf7', fontWeight: 600 }}>Blue</span> = Low importance
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Saliency Tab */}
            {activeTab === "saliency" && saliency && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', marginBottom: '12px', padding: '20px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', maxWidth: '1000px', width: '100%' }}>
                  <div style={{ flex: '0 0 auto' }}>
                    <div style={{ fontSize: '0.75rem', marginBottom: '8px', opacity: 0.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Original Image</div>
                    <img src={imageUrl} alt="Original" style={{ width: '320px', height: '320px', objectFit: 'cover', borderRadius: '8px', border: '2px solid rgba(255,255,255,0.08)' }} />
                  </div>
                  <div style={{ flex: '0 0 auto' }}>
                    <div style={{ fontSize: '0.75rem', marginBottom: '8px', opacity: 0.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Saliency Map</div>
                    <div style={{ width: '320px' }}>
                      <HeatmapOverlay
                        imageUrl={imageUrl}
                        heatmap={saliency.saliency_map}
                        opacity={0.6}
                      />
                    </div>
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '32px' }}>
                    <div style={{ fontSize: '0.9rem', padding: '12px 16px', backgroundColor: 'rgba(168, 85, 247, 0.12)', borderLeft: '3px solid rgba(168, 85, 247, 0.5)', borderRadius: '6px' }}>
                      <div style={{ opacity: 0.6, fontSize: '0.7rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Target Class</div>
                      <div style={{ fontWeight: 600, fontSize: '1rem' }}>{saliency.class_name}</div>
                    </div>
                    <div style={{ fontSize: '0.8rem', padding: '14px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '6px', marginTop: '8px', lineHeight: 1.6 }}>
                      <div style={{ marginBottom: '8px' }}><strong>💡 Interpretation</strong></div>
                      <div style={{ opacity: 0.85 }}>
                        Shows which <strong>pixels</strong>, if changed, would most affect the prediction.
                      </div>
                      <div style={{ marginTop: '8px', opacity: 0.85 }}>
                        Highlights important <strong>edges and boundaries</strong> where the network focuses its attention during classification.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Activation Trace Tab */}
            {activeTab === "trace" && activationTrace && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div style={{ maxWidth: '1000px', width: '100%' }}>
                  <div style={{ fontSize: '0.875rem', marginBottom: '16px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                    <span style={{ fontWeight: 600 }}>Final Prediction:</span> {activationTrace.class_name} ({(activationTrace.final_confidence * 100).toFixed(2)}%)
                  </div>
                  <div style={{ height: '300px', marginBottom: '16px', padding: '16px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                    <ActivationChart trace={activationTrace.trace} />
                  </div>
                  <div style={{ fontSize: '0.85rem', backgroundColor: 'rgba(124, 200, 255, 0.08)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(124, 200, 255, 0.2)', lineHeight: 1.6 }}>
                    <div style={{ marginBottom: '12px' }}><strong>💡 Understanding Activation Strength</strong></div>
                    <div style={{ opacity: 0.9, marginBottom: '12px' }}>
                      This chart shows the <strong>average magnitude of neuron activations</strong> at each layer as the image flows through the network.
                    </div>
                    <div style={{ opacity: 0.85, paddingLeft: '12px', borderLeft: '2px solid rgba(124, 200, 255, 0.3)', marginBottom: '12px' }}>
                      <div style={{ marginBottom: '6px' }}>• <strong>Early layers (layer1-2)</strong>: Detect basic features like edges and colors → moderate activation</div>
                      <div style={{ marginBottom: '6px' }}>• <strong>Middle layers (layer3)</strong>: Filter for specific patterns, become selective → lower activation</div>
                      <div style={{ marginBottom: '6px' }}>• <strong>Deep layers (layer4)</strong>: Recognize complete objects and patterns → high activation when confident</div>
                      <div>• <strong>Output layer</strong>: Final classification probability (this IS the class confidence)</div>
                    </div>
                    <div style={{ marginTop: '12px', padding: '10px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '4px', fontSize: '0.8rem', opacity: 0.8 }}>
                      <strong>Important:</strong> Activation strength measures how intensely neurons are firing, not class probability. Only the output layer shows actual class confidence.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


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
type AnalysisMode = "single" | "dual";

export default function XRayPage() {
  // Mode selection - starts as null (no mode selected)
  const [mode, setMode] = useState<AnalysisMode | null>(null);

  // Image A state (primary image)
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [activeTab, setActiveTab] = useState<TabType>("predictions");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  // Image B state (for dual mode)
  const [selectedImageB, setSelectedImageB] = useState<File | null>(null);
  const [imageUrlB, setImageUrlB] = useState<string>("");
  const [loadingB, setLoadingB] = useState(false);

  // Results state for Image A
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [featureMaps, setFeatureMaps] = useState<FeatureMapsResult | null>(null);
  const [gradcam, setGradcam] = useState<GradCAMResult | null>(null);
  const [saliency, setSaliency] = useState<SaliencyResult | null>(null);
  const [activationTrace, setActivationTrace] = useState<ActivationTraceResult | null>(null);
  
  // Results state for Image B
  const [predictionB, setPredictionB] = useState<PredictionResult | null>(null);
  const [featureMapsB, setFeatureMapsB] = useState<FeatureMapsResult | null>(null);
  const [gradcamB, setGradcamB] = useState<GradCAMResult | null>(null);
  const [saliencyB, setSaliencyB] = useState<SaliencyResult | null>(null);
  const [activationTraceB, setActivationTraceB] = useState<ActivationTraceResult | null>(null);
  
  const [selectedLayer, setSelectedLayer] = useState<string>("layer1");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRefB = useRef<HTMLInputElement>(null);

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

  const handleImageSelectB = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImageB(file);
      setImageUrlB(URL.createObjectURL(file));
      // Reset results for B
      setPredictionB(null);
      setFeatureMapsB(null);
      setGradcamB(null);
      setSaliencyB(null);
      setActivationTraceB(null);
      setError("");
    }
  };

  const handleModeChange = (newMode: AnalysisMode) => {
    setMode(newMode);
    // Clear all results when changing mode
    setPrediction(null);
    setFeatureMaps(null);
    setGradcam(null);
    setSaliency(null);
    setActivationTrace(null);
    setPredictionB(null);
    setFeatureMapsB(null);
    setGradcamB(null);
    setSaliencyB(null);
    setActivationTraceB(null);
    setError("");
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setLoading(true);
    setError("");

    try {
      console.log("Starting analysis for Image A...");
      
      // Run all analyses for Image A
      const [predResult, featuresResult, gradcamResult, saliencyResult, activationTraceResult] =
        await Promise.all([
          predictImage(selectedImage),
          getFeatureMaps(selectedImage),
          getGradCAM(selectedImage),
          getSaliency(selectedImage),
          getActivationTrace(selectedImage),
        ]);

      console.log("Analysis complete for Image A!");
      setPrediction(predResult);
      setFeatureMaps(featuresResult);
      setGradcam(gradcamResult);
      setSaliency(saliencyResult);
      setActivationTrace(activationTraceResult);

      // If dual mode and Image B is selected, analyze it too
      if (mode === "dual" && selectedImageB) {
        setLoadingB(true);
        console.log("Starting analysis for Image B...");
        
        const [predResultB, featuresResultB, gradcamResultB, saliencyResultB, activationTraceResultB] =
          await Promise.all([
            predictImage(selectedImageB),
            getFeatureMaps(selectedImageB),
            getGradCAM(selectedImageB),
            getSaliency(selectedImageB),
            getActivationTrace(selectedImageB),
          ]);

        console.log("Analysis complete for Image B!");
        setPredictionB(predResultB);
        setFeatureMapsB(featuresResultB);
        setGradcamB(gradcamResultB);
        setSaliencyB(saliencyResultB);
        setActivationTraceB(activationTraceResultB);
        setLoadingB(false);
      }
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
      {/* Header */}
      <div style={{ backgroundColor: 'var(--panel)', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 0 8px 0' }}>Model X-Ray</h2>
        <p style={{ fontSize: '0.875rem', opacity: 0.7, margin: '0' }}>
          Explore how a CNN processes images internally. Upload an image to see feature maps, Grad-CAM, saliency, and activation traces.
        </p>
      </div>

      {/* Mode Selector - Prominent First Step */}
      <div style={{ backgroundColor: 'var(--panel)', borderRadius: '8px', padding: '16px', marginBottom: '12px' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 12px 0' }}>Choose Analysis Mode</h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => handleModeChange("single")}
            className={`btn ${mode === "single" ? "btn-primary" : ""}`}
            style={{ fontSize: '0.875rem', padding: '10px 20px', flex: 1 }}
          >
            🖼️ Single Image Analysis
          </button>
          <button
            onClick={() => handleModeChange("dual")}
            className={`btn ${mode === "dual" ? "btn-primary" : ""}`}
            style={{ fontSize: '0.875rem', padding: '10px 20px', flex: 1 }}
          >
            🖼️🖼️ Dual Image Comparison
          </button>
        </div>
        {mode && (
          <div style={{ marginTop: '8px', fontSize: '0.75rem', opacity: 0.6, fontStyle: 'italic' }}>
            {mode === "single" 
              ? "Analyze a single image to see how the network processes it" 
              : "Compare two images side-by-side to see how the network treats them differently"}
          </div>
        )}
      </div>

      {/* Upload Section - Only show after mode is selected */}
      {mode && (
        <div style={{ backgroundColor: 'var(--panel)', borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: '0 0 12px 0' }}>Upload Image{mode === "dual" ? "s" : ""}</h3>
        {mode === "single" ? (
          // Single Image Mode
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
        ) : (
          // Dual Image Mode
          <div>
            <div style={{ display: 'flex', gap: '24px', marginBottom: '12px' }}>
              {/* Image A */}
              <div style={{ flex: 1, backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', padding: '12px', border: '2px solid rgba(59, 130, 246, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '8px', color: 'rgba(59, 130, 246, 1)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Image A</div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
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
                      {selectedImage ? "Change" : "Upload"}
                    </button>
                    {selectedImage && (
                      <div style={{ fontSize: '0.7rem', opacity: 0.6, maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {selectedImage.name}
                      </div>
                    )}
                  </div>
                  {imageUrl && (
                    <div style={{ flexShrink: 0 }}>
                      <img
                        src={imageUrl}
                        alt="Image A"
                        style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Image B */}
              <div style={{ flex: 1, backgroundColor: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', padding: '12px', border: '2px solid rgba(245, 158, 11, 0.2)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '8px', color: 'rgba(245, 158, 11, 1)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Image B</div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <input
                      ref={fileInputRefB}
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelectB}
                      style={{ display: 'none' }}
                    />
                    <button
                      onClick={() => fileInputRefB.current?.click()}
                      className="btn"
                      style={{ fontSize: '0.875rem', padding: '6px 12px', whiteSpace: 'nowrap' }}
                    >
                      {selectedImageB ? "Change" : "Upload"}
                    </button>
                    {selectedImageB && (
                      <div style={{ fontSize: '0.7rem', opacity: 0.6, maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {selectedImageB.name}
                      </div>
                    )}
                  </div>
                  {imageUrlB && (
                    <div style={{ flexShrink: 0 }}>
                      <img
                        src={imageUrlB}
                        alt="Image B"
                        style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Analyze Button for Dual Mode */}
            {selectedImage && selectedImageB && (
              <button
                onClick={handleAnalyze}
                disabled={loading || loadingB}
                className="btn btn-primary"
                style={{ fontSize: '0.875rem', padding: '8px 24px', width: '100%' }}
              >
                {loading || loadingB ? "Analyzing Both Images..." : "Analyze & Compare"}
              </button>
            )}

            {/* Instructions for Dual Mode */}
            {(!selectedImage || !selectedImageB) && (
              <div style={{ backgroundColor: 'var(--panel-strong)', borderRadius: '6px', padding: '10px', fontSize: '0.8rem', marginTop: '12px' }}>
                <h3 style={{ fontWeight: 600, marginBottom: '6px' }}>Dual Comparison Mode:</h3>
                <ol style={{ paddingLeft: '20px', margin: 0, lineHeight: 1.5 }}>
                  <li>Upload Image A and Image B</li>
                  <li>Click "Analyze & Compare"</li>
                  <li>See side-by-side visualizations showing how the CNN processes each image differently</li>
                </ol>
              </div>
            )}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div style={{ marginTop: '10px', padding: '10px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '4px', fontSize: '0.875rem', color: '#ef4444' }}>
            {error}
          </div>
        )}
        </div>
      )}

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
                {mode === "single" ? (
                  // Single mode: one column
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
                ) : (
                  // Dual mode: two columns
                  <div style={{ display: 'flex', gap: '24px' }}>
                    {/* Image A Predictions */}
                    <div style={{ flex: 1, backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(59, 130, 246, 0.2)' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '8px', color: 'rgba(59, 130, 246, 1)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Image A</div>
                      <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>
                        {prediction.predicted_class}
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
                                style={{ width: `${pred.probability * 100}%`, height: '100%', backgroundColor: 'rgba(59, 130, 246, 0.8)', transition: 'width 0.3s' }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Image B Predictions */}
                    {predictionB && (
                      <div style={{ flex: 1, backgroundColor: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(245, 158, 11, 0.2)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '8px', color: 'rgba(245, 158, 11, 1)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Image B</div>
                        <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>
                          {predictionB.predicted_class}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {predictionB.predictions.map((pred, idx) => (
                            <div key={idx}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '4px' }}>
                                <span>{pred.class_name}</span>
                                <span style={{ fontWeight: 600 }}>
                                  {(pred.probability * 100).toFixed(2)}%
                                </span>
                              </div>
                              <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div
                                  style={{ width: `${pred.probability * 100}%`, height: '100%', backgroundColor: 'rgba(245, 158, 11, 0.8)', transition: 'width 0.3s' }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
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
                
                {mode === "single" ? (
                  // Single mode: one feature map grid
                  featureMaps.feature_maps[selectedLayer] && (
                    <FeatureMapGrid 
                      featureMap={featureMaps.feature_maps[selectedLayer]} 
                      title={selectedLayer} 
                    />
                  )
                ) : (
                  // Dual mode: two feature map grids side by side
                  <div style={{ display: 'flex', gap: '24px' }}>
                    {/* Image A Feature Maps */}
                    {featureMaps.feature_maps[selectedLayer] && (
                      <div style={{ flex: 1, backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(59, 130, 246, 0.2)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '12px', color: 'rgba(59, 130, 246, 1)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Image A - {selectedLayer}</div>
                        <FeatureMapGrid 
                          featureMap={featureMaps.feature_maps[selectedLayer]} 
                          title="" 
                        />
                      </div>
                    )}

                    {/* Image B Feature Maps */}
                    {featureMapsB?.feature_maps?.[selectedLayer] && (
                      <div style={{ flex: 1, backgroundColor: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(245, 158, 11, 0.2)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '12px', color: 'rgba(245, 158, 11, 1)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Image B - {selectedLayer}</div>
                        <FeatureMapGrid 
                          featureMap={featureMapsB.feature_maps[selectedLayer]} 
                          title="" 
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Grad-CAM Tab */}
            {activeTab === "gradcam" && gradcam && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                {mode === "single" ? (
                  // Single mode: existing centered layout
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
                ) : (
                  // Dual mode: 2x2 grid
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '12px' }}>
                      {/* Image A - Original */}
                      <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(59, 130, 246, 0.2)' }}>
                        <div style={{ fontSize: '0.75rem', marginBottom: '8px', color: 'rgba(59, 130, 246, 1)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Image A - Original</div>
                        <img src={imageUrl} alt="Original A" style={{ width: '100%', height: 'auto', objectFit: 'cover', borderRadius: '8px', border: '2px solid rgba(255,255,255,0.08)' }} />
                        <div style={{ marginTop: '12px', fontSize: '0.85rem', padding: '8px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '4px' }}>
                          <strong>Class:</strong> {gradcam.class_name}
                        </div>
                      </div>

                      {/* Image A - Grad-CAM */}
                      <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(59, 130, 246, 0.2)' }}>
                        <div style={{ fontSize: '0.75rem', marginBottom: '8px', color: 'rgba(59, 130, 246, 1)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Image A - Attention Map</div>
                        <HeatmapOverlay
                          imageUrl={imageUrl}
                          heatmap={gradcam.heatmap}
                          opacity={0.5}
                        />
                        <div style={{ marginTop: '12px', fontSize: '0.85rem', padding: '8px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '4px' }}>
                          <strong>Layer:</strong> {gradcam.layer}
                        </div>
                      </div>

                      {/* Image B - Original */}
                      {gradcamB && (
                        <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(245, 158, 11, 0.2)' }}>
                          <div style={{ fontSize: '0.75rem', marginBottom: '8px', color: 'rgba(245, 158, 11, 1)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Image B - Original</div>
                          <img src={imageUrlB} alt="Original B" style={{ width: '100%', height: 'auto', objectFit: 'cover', borderRadius: '8px', border: '2px solid rgba(255,255,255,0.08)' }} />
                          <div style={{ marginTop: '12px', fontSize: '0.85rem', padding: '8px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '4px' }}>
                            <strong>Class:</strong> {gradcamB.class_name}
                          </div>
                        </div>
                      )}

                      {/* Image B - Grad-CAM */}
                      {gradcamB && (
                        <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(245, 158, 11, 0.2)' }}>
                          <div style={{ fontSize: '0.75rem', marginBottom: '8px', color: 'rgba(245, 158, 11, 1)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Image B - Attention Map</div>
                          <HeatmapOverlay
                            imageUrl={imageUrlB}
                            heatmap={gradcamB.heatmap}
                            opacity={0.5}
                          />
                          <div style={{ marginTop: '12px', fontSize: '0.85rem', padding: '8px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '4px' }}>
                            <strong>Layer:</strong> {gradcamB.layer}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Interpretation guide */}
                    <div style={{ fontSize: '0.8rem', padding: '14px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '6px', lineHeight: 1.6 }}>
                      <div style={{ marginBottom: '8px' }}><strong>💡 Interpretation</strong></div>
                      <div style={{ opacity: 0.85 }}>
                        Compare how the network focuses on different regions for each image:
                      </div>
                      <div style={{ marginTop: '8px', paddingLeft: '8px' }}>
                        • <span style={{ color: '#ff6b6b', fontWeight: 600 }}>Red/Yellow</span> = High importance<br/>
                        • <span style={{ color: '#4dabf7', fontWeight: 600 }}>Blue</span> = Low importance
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Saliency Tab */}
            {activeTab === "saliency" && saliency && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                {mode === "single" ? (
                  // Single mode: existing centered layout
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
                ) : (
                  // Dual mode: 2x2 grid
                  <div style={{ width: '100%' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '12px' }}>
                      {/* Image A - Original */}
                      <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(59, 130, 246, 0.2)' }}>
                        <div style={{ fontSize: '0.75rem', marginBottom: '8px', color: 'rgba(59, 130, 246, 1)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Image A - Original</div>
                        <img src={imageUrl} alt="Original A" style={{ width: '100%', height: 'auto', objectFit: 'cover', borderRadius: '8px', border: '2px solid rgba(255,255,255,0.08)' }} />
                        <div style={{ marginTop: '12px', fontSize: '0.85rem', padding: '8px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '4px' }}>
                          <strong>Class:</strong> {saliency.class_name}
                        </div>
                      </div>

                      {/* Image A - Saliency */}
                      <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(59, 130, 246, 0.2)' }}>
                        <div style={{ fontSize: '0.75rem', marginBottom: '8px', color: 'rgba(59, 130, 246, 1)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Image A - Saliency Map</div>
                        <HeatmapOverlay
                          imageUrl={imageUrl}
                          heatmap={saliency.saliency_map}
                          opacity={0.6}
                        />
                      </div>

                      {/* Image B - Original */}
                      {saliencyB && (
                        <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(245, 158, 11, 0.2)' }}>
                          <div style={{ fontSize: '0.75rem', marginBottom: '8px', color: 'rgba(245, 158, 11, 1)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Image B - Original</div>
                          <img src={imageUrlB} alt="Original B" style={{ width: '100%', height: 'auto', objectFit: 'cover', borderRadius: '8px', border: '2px solid rgba(255,255,255,0.08)' }} />
                          <div style={{ marginTop: '12px', fontSize: '0.85rem', padding: '8px', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '4px' }}>
                            <strong>Class:</strong> {saliencyB.class_name}
                          </div>
                        </div>
                      )}

                      {/* Image B - Saliency */}
                      {saliencyB && (
                        <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', borderRadius: '8px', padding: '16px', border: '2px solid rgba(245, 158, 11, 0.2)' }}>
                          <div style={{ fontSize: '0.75rem', marginBottom: '8px', color: 'rgba(245, 158, 11, 1)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>Image B - Saliency Map</div>
                          <HeatmapOverlay
                            imageUrl={imageUrlB}
                            heatmap={saliencyB.saliency_map}
                            opacity={0.6}
                          />
                        </div>
                      )}
                    </div>
                    
                    {/* Interpretation guide */}
                    <div style={{ fontSize: '0.8rem', padding: '14px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '6px', lineHeight: 1.6 }}>
                      <div style={{ marginBottom: '8px' }}><strong>💡 Interpretation</strong></div>
                      <div style={{ opacity: 0.85 }}>
                        Compare which pixels influence predictions differently for each image.
                      </div>
                      <div style={{ marginTop: '8px', opacity: 0.85 }}>
                        Highlights important <strong>edges and boundaries</strong> where the network focuses its attention.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Activation Trace Tab */}
            {activeTab === "trace" && activationTrace && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div style={{ maxWidth: '1000px', width: '100%' }}>
                  <div style={{ fontSize: '0.875rem', marginBottom: '16px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                    {mode === "single" ? (
                      <div>
                        <span style={{ fontWeight: 600 }}>Final Prediction:</span> {activationTrace.class_name} ({(activationTrace.final_confidence * 100).toFixed(2)}%)
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '24px' }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontWeight: 600, color: 'rgba(59, 130, 246, 1)' }}>Image A:</span> {activationTrace.class_name} ({(activationTrace.final_confidence * 100).toFixed(2)}%)
                        </div>
                        {activationTraceB && (
                          <div style={{ flex: 1 }}>
                            <span style={{ fontWeight: 600, color: 'rgba(245, 158, 11, 1)' }}>Image B:</span> {activationTraceB.class_name} ({(activationTraceB.final_confidence * 100).toFixed(2)}%)
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div style={{ height: '400px', marginBottom: '16px', padding: '16px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                    <ActivationChart 
                      trace={activationTrace.trace} 
                      traceB={mode === "dual" ? activationTraceB?.trace : undefined}
                    />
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


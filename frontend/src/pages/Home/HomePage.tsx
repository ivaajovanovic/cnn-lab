import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const nav = useNavigate();

  return (
    <div className="stack" style={{ gap: 20, maxWidth: 1000, margin: "0 auto" }}>
      {/* Hero Section */}
      <div style={{ textAlign: "center", padding: "20px 0" }}>
        <h1 style={{ margin: 0, fontSize: "2.5rem", fontWeight: 700 }}>CNN Lab</h1>
        <p style={{ fontSize: "1.1rem", opacity: 0.8, marginTop: 8 }}>
          Learn Convolutional Neural Networks from First Principles to Real Applications
        </p>
      </div>

      {/* Action Buttons */}
      <div className="row" style={{ gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <button className="btn" onClick={() => nav("/foundations")} style={{ padding: "14px 24px", fontSize: "1rem", fontWeight: 600 }}>
          🔧 Start Foundations
        </button>
        <button className="btn" onClick={() => nav("/xray")} style={{ padding: "14px 24px", fontSize: "1rem", fontWeight: 600 }}>
          🔬 Model X-Ray
        </button>
      </div>

      {/* What are CNNs Section */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="panel-title">
          <h3 style={{ margin: 0 }}>🧠 What are Convolutional Neural Networks?</h3>
        </div>
        <div style={{ padding: "16px 0" }}>
          <p style={{ lineHeight: 1.7, marginBottom: 16 }}>
            <strong>Convolutional Neural Networks (CNNs)</strong> are specialized deep learning models designed for processing grid-like data, especially images. They automatically learn hierarchical patterns—from simple edges in early layers to complex objects in deeper layers.
          </p>
          <p style={{ lineHeight: 1.7, opacity: 0.9 }}>
            Unlike traditional neural networks that treat all pixels independently, CNNs preserve spatial relationships by using <strong>filters</strong> (kernels) that slide across the image, detecting local patterns like edges, textures, and shapes. This makes them incredibly powerful for computer vision tasks like image classification, object detection, and segmentation.
          </p>
        </div>
      </div>

      {/* Why CNNs for Images */}
      <div className="card">
        <div className="panel-title">
          <h3 style={{ margin: 0 }}>💡 Why CNNs Excel at Image Processing</h3>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, padding: "16px 0" }}>
          <div style={{ padding: 12, backgroundColor: "rgba(124, 200, 255, 0.1)", borderRadius: 8, borderLeft: "3px solid var(--accent)" }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>🔍 Local Pattern Detection</div>
            <div style={{ fontSize: "0.9rem", opacity: 0.85, lineHeight: 1.5 }}>
              Small filters detect edges, corners, and textures by examining neighboring pixels together
            </div>
          </div>
          <div style={{ padding: 12, backgroundColor: "rgba(124, 200, 255, 0.1)", borderRadius: 8, borderLeft: "3px solid var(--accent)" }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>📐 Translation Invariance</div>
            <div style={{ fontSize: "0.9rem", opacity: 0.85, lineHeight: 1.5 }}>
              Same filter detects patterns anywhere in the image—a cat is a cat whether it's in the corner or center
            </div>
          </div>
          <div style={{ padding: 12, backgroundColor: "rgba(124, 200, 255, 0.1)", borderRadius: 8, borderLeft: "3px solid var(--accent)" }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>🎯 Parameter Efficiency</div>
            <div style={{ fontSize: "0.9rem", opacity: 0.85, lineHeight: 1.5 }}>
              Share weights across the entire image instead of learning separate parameters for each pixel position
            </div>
          </div>
          <div style={{ padding: 12, backgroundColor: "rgba(124, 200, 255, 0.1)", borderRadius: 8, borderLeft: "3px solid var(--accent)" }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>🏗️ Hierarchical Learning</div>
            <div style={{ fontSize: "0.9rem", opacity: 0.85, lineHeight: 1.5 }}>
              Build complex features from simple ones: edges → shapes → parts → objects
            </div>
          </div>
        </div>
      </div>

      {/* CNN Architecture Visualization */}
      <div className="card">
        <div className="panel-title">
          <h3 style={{ margin: 0 }}>🏛️ CNN Architecture Flow</h3>
        </div>
        <div style={{ padding: "20px", backgroundColor: "rgba(255,255,255,0.02)", borderRadius: 8, marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, overflowX: "auto", padding: "20px 0", justifyContent: "center", flexWrap: "wrap" }}>
            {/* Input */}
            <div style={{ textAlign: "center", minWidth: 100 }}>
              <div style={{ width: 80, height: 80, backgroundColor: "rgba(100, 200, 255, 0.3)", borderRadius: 8, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem" }}>
                🖼️
              </div>
              <div style={{ marginTop: 8, fontWeight: 600 }}>Input Image</div>
              <div style={{ fontSize: "0.75rem", opacity: 0.6 }}>224×224×3</div>
            </div>

            <div style={{ fontSize: "1.5rem", opacity: 0.5 }}>→</div>

            {/* Conv Layer */}
            <div style={{ textAlign: "center", minWidth: 100 }}>
              <div style={{ width: 80, height: 80, backgroundColor: "rgba(255, 150, 100, 0.3)", borderRadius: 8, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem" }}>
                🔲
              </div>
              <div style={{ marginTop: 8, fontWeight: 600 }}>Convolution</div>
              <div style={{ fontSize: "0.75rem", opacity: 0.6 }}>Feature Detection</div>
            </div>

            <div style={{ fontSize: "1.5rem", opacity: 0.5 }}>→</div>

            {/* Activation */}
            <div style={{ textAlign: "center", minWidth: 100 }}>
              <div style={{ width: 80, height: 80, backgroundColor: "rgba(150, 255, 150, 0.3)", borderRadius: 8, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem" }}>
                ⚡
              </div>
              <div style={{ marginTop: 8, fontWeight: 600 }}>Activation</div>
              <div style={{ fontSize: "0.75rem", opacity: 0.6 }}>ReLU/Sigmoid</div>
            </div>

            <div style={{ fontSize: "1.5rem", opacity: 0.5 }}>→</div>

            {/* Pooling */}
            <div style={{ textAlign: "center", minWidth: 100 }}>
              <div style={{ width: 80, height: 80, backgroundColor: "rgba(255, 200, 100, 0.3)", borderRadius: 8, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem" }}>
                📉
              </div>
              <div style={{ marginTop: 8, fontWeight: 600 }}>Pooling</div>
              <div style={{ fontSize: "0.75rem", opacity: 0.6 }}>Downsample</div>
            </div>

            <div style={{ fontSize: "1.5rem", opacity: 0.5 }}>→</div>

            {/* Repeat indicator */}
            <div style={{ textAlign: "center", minWidth: 100 }}>
              <div style={{ width: 80, height: 80, backgroundColor: "rgba(200, 200, 200, 0.2)", borderRadius: 8, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", border: "2px dashed var(--border)" }}>
                <div>...</div>
              </div>
              <div style={{ marginTop: 8, fontWeight: 600 }}>Repeat</div>
              <div style={{ fontSize: "0.75rem", opacity: 0.6 }}>Multiple layers</div>
            </div>

            <div style={{ fontSize: "1.5rem", opacity: 0.5 }}>→</div>

            {/* Dense/Output */}
            <div style={{ textAlign: "center", minWidth: 100 }}>
              <div style={{ width: 80, height: 80, backgroundColor: "rgba(200, 100, 255, 0.3)", borderRadius: 8, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem" }}>
                🎯
              </div>
              <div style={{ marginTop: 8, fontWeight: 600 }}>Output</div>
              <div style={{ fontSize: "0.75rem", opacity: 0.6 }}>Classification</div>
            </div>
          </div>
          <div style={{ textAlign: "center", marginTop: 16, padding: 12, backgroundColor: "rgba(124, 200, 255, 0.1)", borderRadius: 6 }}>
            <strong>The pattern repeats:</strong> Conv → Activation → Pool → Conv → Activation → Pool → ... → Flatten → Dense → Output
          </div>
        </div>
      </div>

      {/* Key Components */}
      <div className="card">
        <div className="panel-title">
          <h3 style={{ margin: 0 }}>🔑 Key Components Explained</h3>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, padding: "16px 0" }}>
          {/* Convolution */}
          <div style={{ padding: 16, backgroundColor: "rgba(255, 150, 100, 0.1)", borderRadius: 8, border: "1px solid rgba(255, 150, 100, 0.3)" }}>
            <div style={{ fontSize: "2rem", marginBottom: 8 }}>🔲</div>
            <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 8 }}>Convolution Layers</div>
            <div style={{ fontSize: "0.9rem", lineHeight: 1.6, opacity: 0.9 }}>
              Apply filters (kernels) that slide across the image, performing element-wise multiplication and summing results. Each filter learns to detect specific patterns like edges, textures, or shapes.
            </div>
            <div style={{ marginTop: 12, padding: 8, backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 4, fontSize: "0.85rem", fontFamily: "monospace" }}>
              Output = Input ⊛ Kernel + Bias
            </div>
          </div>

          {/* Activation */}
          <div style={{ padding: 16, backgroundColor: "rgba(150, 255, 150, 0.1)", borderRadius: 8, border: "1px solid rgba(150, 255, 150, 0.3)" }}>
            <div style={{ fontSize: "2rem", marginBottom: 8 }}>⚡</div>
            <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 8 }}>Activation Functions</div>
            <div style={{ fontSize: "0.9rem", lineHeight: 1.6, opacity: 0.9 }}>
              Introduce non-linearity to learn complex patterns. ReLU (most common) outputs max(0, x), keeping positive values and zeroing negatives. Without activation, the network would just be linear algebra!
            </div>
            <div style={{ marginTop: 12, padding: 8, backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 4, fontSize: "0.85rem", fontFamily: "monospace" }}>
              ReLU(x) = max(0, x)
            </div>
          </div>

          {/* Pooling */}
          <div style={{ padding: 16, backgroundColor: "rgba(255, 200, 100, 0.1)", borderRadius: 8, border: "1px solid rgba(255, 200, 100, 0.3)" }}>
            <div style={{ fontSize: "2rem", marginBottom: 8 }}>📉</div>
            <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 8 }}>Pooling Layers</div>
            <div style={{ fontSize: "0.9rem", lineHeight: 1.6, opacity: 0.9 }}>
              Reduce spatial dimensions by summarizing regions. Max pooling takes the maximum value in each window, making the network robust to small translations and reducing computation.
            </div>
            <div style={{ marginTop: 12, padding: 8, backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 4, fontSize: "0.85rem", fontFamily: "monospace" }}>
              MaxPool(2×2) → 50% reduction
            </div>
          </div>

          {/* Dense/FC */}
          <div style={{ padding: 16, backgroundColor: "rgba(200, 100, 255, 0.1)", borderRadius: 8, border: "1px solid rgba(200, 100, 255, 0.3)" }}>
            <div style={{ fontSize: "2rem", marginBottom: 8 }}>🎯</div>
            <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 8 }}>Fully Connected Layers</div>
            <div style={{ fontSize: "0.9rem", lineHeight: 1.6, opacity: 0.9 }}>
              After feature extraction, flatten the spatial data and use traditional neural network layers to combine features and produce final predictions (e.g., "dog" vs "cat").
            </div>
            <div style={{ marginTop: 12, padding: 8, backgroundColor: "rgba(0,0,0,0.2)", borderRadius: 4, fontSize: "0.85rem", fontFamily: "monospace" }}>
              Softmax → Class Probabilities
            </div>
          </div>
        </div>
      </div>

      {/* Hierarchical Learning Example */}
      <div className="card">
        <div className="panel-title">
          <h3 style={{ margin: 0 }}>🏗️ Hierarchical Feature Learning</h3>
        </div>
        <div style={{ padding: "16px 0" }}>
          <p style={{ lineHeight: 1.7, marginBottom: 16 }}>
            CNNs learn features in a <strong>hierarchical manner</strong>—simple patterns in early layers build up to complex concepts in deeper layers:
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
            <div style={{ padding: 14, backgroundColor: "rgba(124, 200, 255, 0.08)", borderRadius: 6, borderLeft: "4px solid rgba(124, 200, 255, 0.5)" }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Layer 1 (Early)</div>
              <div style={{ fontSize: "0.9rem", opacity: 0.85 }}>Edges, colors, simple textures</div>
              <div style={{ marginTop: 8, fontSize: "0.85rem", opacity: 0.6 }}>Example: horizontal lines, vertical edges, color gradients</div>
            </div>
            <div style={{ padding: 14, backgroundColor: "rgba(124, 200, 255, 0.08)", borderRadius: 6, borderLeft: "4px solid rgba(124, 200, 255, 0.5)" }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Layer 2-3 (Middle)</div>
              <div style={{ fontSize: "0.9rem", opacity: 0.85 }}>Corners, shapes, patterns</div>
              <div style={{ marginTop: 8, fontSize: "0.85rem", opacity: 0.6 }}>Example: circles, curves, fur texture, wheel shapes</div>
            </div>
            <div style={{ padding: 14, backgroundColor: "rgba(124, 200, 255, 0.08)", borderRadius: 6, borderLeft: "4px solid rgba(124, 200, 255, 0.5)" }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Layer 4+ (Deep)</div>
              <div style={{ fontSize: "0.9rem", opacity: 0.85 }}>Object parts, concepts</div>
              <div style={{ marginTop: 8, fontSize: "0.85rem", opacity: 0.6 }}>Example: dog face, car wheel, building windows</div>
            </div>
            <div style={{ padding: 14, backgroundColor: "rgba(124, 200, 255, 0.08)", borderRadius: 6, borderLeft: "4px solid rgba(124, 200, 255, 0.5)" }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Output (Final)</div>
              <div style={{ fontSize: "0.9rem", opacity: 0.85 }}>Complete objects</div>
              <div style={{ marginTop: 8, fontSize: "0.85rem", opacity: 0.6 }}>Example: "Golden Retriever", "Sports Car", "Modern Building"</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Learning Path */}
      <div className="card">
        <div className="panel-title">
          <h3 style={{ margin: 0 }}>🎯 Recommended Learning Path</h3>
        </div>
        <div style={{ padding: "12px 0" }}>
          <p style={{ marginBottom: 16, opacity: 0.9 }}>
            Follow this path to build intuition from basic operations to real CNN behavior:
          </p>
          <ol style={{ margin: "0 0 0 20px", padding: 0, lineHeight: 2 }}>
            <li><strong>Convolution Lab</strong> → Understand element-wise multiply and sum operations</li>
            <li><strong>Pooling Lab</strong> → Compare max vs average pooling strategies</li>
            <li><strong>Stride & Padding Lab</strong> → Master output dimensions and edge handling</li>
            <li><strong>Pattern Match Challenge</strong> → Build intuition for "where filters respond strongest"</li>
            <li><strong>Receptive Fields</strong> → Visualize what each neuron "sees" in the input</li>
            <li><strong>Model X-Ray</strong> → See real CNN internals: feature maps, Grad-CAM, saliency, activation traces</li>
          </ol>
        </div>
      </div>

      {/* Real-World Applications */}
      <div className="card">
        <div className="panel-title">
          <h3 style={{ margin: 0 }}>🌍 Real-World Applications</h3>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, padding: "16px 0" }}>
          <div style={{ padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 6 }}>📸</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Image Classification</div>
            <div style={{ fontSize: "0.85rem", opacity: 0.7 }}>Identify objects, animals, scenes</div>
          </div>
          <div style={{ padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 6 }}>🎭</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Face Recognition</div>
            <div style={{ fontSize: "0.85rem", opacity: 0.7 }}>Security, authentication, tagging</div>
          </div>
          <div style={{ padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 6 }}>🚗</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Autonomous Vehicles</div>
            <div style={{ fontSize: "0.85rem", opacity: 0.7 }}>Detect pedestrians, signs, lanes</div>
          </div>
          <div style={{ padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 6 }}>🏥</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Medical Imaging</div>
            <div style={{ fontSize: "0.85rem", opacity: 0.7 }}>X-rays, MRI analysis, diagnosis</div>
          </div>
          <div style={{ padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 6 }}>🎨</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Style Transfer</div>
            <div style={{ fontSize: "0.85rem", opacity: 0.7 }}>Apply artistic styles to photos</div>
          </div>
          <div style={{ padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 6 }}>📱</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Augmented Reality</div>
            <div style={{ fontSize: "0.85rem", opacity: 0.7 }}>Filters, effects, tracking</div>
          </div>
        </div>
      </div>

      {/* Get Started CTA */}
      <div style={{ textAlign: "center", padding: "24px 0", backgroundColor: "rgba(124, 200, 255, 0.08)", borderRadius: 12, border: "1px solid rgba(124, 200, 255, 0.2)" }}>
        <h3 style={{ margin: "0 0 12px 0" }}>Ready to Dive In?</h3>
        <p style={{ marginBottom: 20, opacity: 0.85 }}>
          Start with interactive labs to build intuition, then explore real CNNs with Model X-Ray
        </p>
        <div className="row" style={{ gap: 12, justifyContent: "center" }}>
          <button className="btn" onClick={() => nav("/foundations")} style={{ padding: "12px 24px", fontWeight: 600 }}>
            Begin Learning →
          </button>
        </div>
      </div>
    </div>
  );
}

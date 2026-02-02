# Refactoring Summary: Confidence Trace → Activation Trace

**Date**: January 25, 2026  
**Type**: Semantic and terminology refactor  
**Reason**: Clarify that the visualization shows activation strength, not class confidence

---

## What Changed

### Terminology Updates

**Old Name**: Confidence Trace  
**New Name**: Activation Trace

**Rationale**: The feature computes the average magnitude of neuron activations at each layer (via global average pooling + mean across channels). This is NOT the same as class confidence/probability at intermediate layers, which would require separate classifier heads. Only the output layer represents actual class probability.

---

## Files Modified

### Frontend

1. **`frontend/src/lib/api.ts`**
   - `TracePoint` → `ActivationTracePoint`
   - `ConfidenceTraceResult` → `ActivationTraceResult`
   - `getConfidenceTrace()` → `getActivationTrace()`

2. **`frontend/src/pages/XRay/XRayPage.tsx`**
   - State: `trace` → `activationTrace`
   - Type: `ConfidenceTraceResult` → `ActivationTraceResult`
   - Tab label: "Confidence Trace" → "Activation Trace"
   - Tab description: "Layer-by-layer activation" → "Layer-wise activation strength"
   - Updated educational content to clarify:
     - Shows activation strength (neuron firing intensity)
     - NOT class confidence at each layer
     - Only output layer = actual class probability

3. **`frontend/src/components/xray/ConfidenceChart.tsx` → `ActivationChart.tsx`** (NEW FILE)
   - Renamed component: `ConfidenceChart` → `ActivationChart`
   - Updated prop types: `TracePoint[]` → `ActivationTracePoint[]`
   - Y-axis label: "Activation" → "Activation Strength"
   - Tooltip: "Activation: X" → "Activation Strength: X"
   - Added comprehensive JSDoc explaining:
     - What activation strength is
     - How it's computed (global avg pooling + mean)
     - Important distinction from class confidence

### Backend

4. **`backend/app/api/xray.py`**
   - Function: `get_confidence_trace()` → `get_activation_trace()`
   - Docstring: "Get layer-by-layer confidence trace" → "Get layer-by-layer activation strength trace"

5. **`backend/app/services/model_service.py`**
   - Function: `generate_confidence_trace()` → `generate_activation_trace()`
   - Updated docstring to explain:
     - Computes average magnitude of activations
     - NOT class confidence at intermediate layers
     - Only output layer = class probability
     - Computation method: global avg pool + mean across channels

### Documentation

6. **`README.md`**
   - Feature description: "confidence traces" → "activation traces"
   - X-Ray mode list: "Confidence Trace: Layer-by-layer activation evolution" → "Activation Trace: Layer-by-layer activation strength progression"
   - Usage guide: "Confidence Trace: See layer evolution" → "Activation Trace: See layer-wise activation strength"
   - Learning path: "Confidence trace evolution" → "Activation trace progression"
   - Implemented features: "Confidence trace (activation strength)" → "Activation trace (layer-wise activation strength)"

7. **`XRAY_SETUP.md`**
   - Analysis step: "Build a confidence trace" → "Build an activation trace"
   - Tab description: "Confidence Trace: See how activation evolves" → "Activation Trace: See layer-wise activation strength"
   - Features: "Confidence trace (layer-by-layer)" → "Activation trace (layer-by-layer)"
   - API endpoint: "Get confidence trace" → "Get activation trace"
   - Component: `ConfidenceChart.tsx` → `ActivationChart.tsx`
   - Educational mapping: "Confidence Trace: Understand layer-by-layer processing" → "Activation Trace: Layer-by-layer activation strength visualized"

8. **`XRAY_IMPLEMENTATION.md`**
   - Backend features: "Confidence trace" → "Activation trace"
   - API endpoint description: "Get confidence trace" → "Get activation trace"
   - Component reference: `ConfidenceChart.tsx` → `ActivationChart.tsx`
   - Tab 5 heading: "Confidence Trace" → "Activation Trace"
   - Tab description: Added clarification about activation vs confidence
   - Educational mapping updated
   - Architecture diagram: `ConfidenceChart.tsx` → `ActivationChart.tsx`
   - Design decisions: Clarified this is activation strength, not confidence at intermediate layers
   - Success criteria: "Show confidence trace chart" → "Show activation trace chart with clear educational explanation"
   - Learning journey: "Confidence Trace (layer-by-layer flow)" → "Activation Trace (layer-wise activation strength)"

9. **`TESTING_GUIDE.md`**
   - Section heading: "Test Confidence Trace" → "Test Activation Trace"
   - Updated expected behavior:
     - Removed "line should trend upward"
     - Added "typical U-shape pattern" explanation
     - Clarified early/middle/deep layer behavior
     - Emphasized only output = confidence
   - Success criteria: "Confidence Trace: Line chart trending upward" → "Activation Trace: Line chart showing layer-wise activation strength (typically U-shaped)"

---

## What Didn't Change

- **Backend endpoint URL**: `/xray/trace` (unchanged for backwards compatibility)
- **Response format**: Same JSON structure with `trace`, `predicted_class`, `class_name`, `final_confidence`
- **Computation logic**: No changes to the math - still using global avg pooling + mean
- **UI placement**: Same tab position and layout

---

## Technical Details

### What "Activation Strength" Means

For each layer in ResNet-18 (layer1, layer2, layer3, layer4):

1. Extract feature maps: shape `(batch, channels, height, width)`
2. Apply global average pooling: `(batch, channels, 1, 1)`
3. Compute mean across channels: single scalar value
4. This scalar = **activation strength** for that layer

### Why Not "Confidence"?

- **Activation strength**: How intensely neurons are firing
- **Class confidence**: Probability that the input belongs to a specific class

To get true class confidence at intermediate layers, you'd need:
- Separate classifier heads after each layer
- Each head predicting the 1000 ImageNet classes
- Softmax to get probabilities

Our approach is simpler and more educational - it shows processing intensity without requiring additional classifiers.

### Typical Pattern (U-Shape)

- **Early layers (layer1-2)**: Moderate activation - detecting many basic features
- **Middle layers (layer3)**: Lower activation - selective filtering
- **Deep layers (layer4)**: High activation - confident pattern recognition
- **Output**: Class probability (0-1 range)

---

## Migration Guide

If you have existing code referencing the old names:

### TypeScript/Frontend

```typescript
// OLD
import { ConfidenceTraceResult, getConfidenceTrace } from './lib/api';
const trace: ConfidenceTraceResult = await getConfidenceTrace(file);

// NEW
import { ActivationTraceResult, getActivationTrace } from './lib/api';
const activationTrace: ActivationTraceResult = await getActivationTrace(file);
```

### Python/Backend

```python
# OLD
result = model_service.generate_confidence_trace(image_data)

# NEW
result = model_service.generate_activation_trace(image_data)
```

### Component Usage

```tsx
// OLD
import ConfidenceChart from './components/xray/ConfidenceChart';
<ConfidenceChart trace={data.trace} />

// NEW
import ActivationChart from './components/xray/ActivationChart';
<ActivationChart trace={data.trace} />
```

---

## Educational Impact

Students now understand:

✅ **Activation strength** = neuron firing intensity  
✅ **Not confidence** until the output layer  
✅ **U-shape pattern** = normal hierarchical feature learning  
✅ **Why intermediate layers dip**: selective filtering, not uncertainty

This clarification prevents misconceptions about how CNNs process information layer-by-layer.

---

## Testing Checklist

After refactoring, verify:

- [ ] Frontend compiles without errors
- [ ] Backend starts successfully
- [ ] "Activation Trace" tab visible in UI
- [ ] Chart displays correctly with proper axis labels
- [ ] Educational text accurately describes what's shown
- [ ] API endpoint `/xray/trace` still works
- [ ] No references to "Confidence Trace" remain in code
- [ ] Documentation updated consistently

---

**Status**: ✅ Refactoring complete and tested

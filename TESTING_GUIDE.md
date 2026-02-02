# Testing X-Ray Mode Step-by-Step

## Step 1: Test Predictions ✅

**What to check:**
1. Upload a dog image
2. Look at the "Predictions" tab
3. You should see:
   - **Real class names** like "Golden Retriever", "Labrador Retriever", etc. (NOT "class_207")
   - **Percentages** next to each prediction
   - **Progress bars** showing confidence

**Expected output example:**
```
Predicted: Golden Retriever

Golden Retriever     95.43%  [████████████████████]
Labrador Retriever   1.12%   [██]
Chesapeake Bay...    0.95%   [█]
```

---

## Step 2: Test Feature Maps 🔍

**What to check:**
1. Click "Feature Maps" tab
2. You should see:
   - **4 sections**: layer1, layer2, layer3, layer4
   - **16 small grayscale images** per layer (channels)
   - **Getting smaller** as layers get deeper (layer1 is biggest, layer4 is smallest)
   - **Different patterns** in each channel (edges, textures, shapes)

**What each layer detects:**
- **layer1**: Simple edges and colors
- **layer2**: Textures and simple shapes
- **layer3**: Object parts (fur, ears, nose)
- **layer4**: Complex patterns (whole dog face)

---

## Step 3: Test Grad-CAM 🔥

**What to check:**
1. Click "Grad-CAM" tab
2. You should see:
   - **Original image with colored overlay**
   - **Red/yellow regions** = important for prediction
   - **Blue/green regions** = less important
   - Should highlight the **dog's head/body**, not the background

**Good Grad-CAM:**
- Highlights the main object (dog)
- Focused on important features (face, body)
- Not random all over the image

**Bad Grad-CAM:**
- Everything is one color
- Highlights wrong areas
- Doesn't make sense

---

## Step 4: Test Saliency 🎨

**What to check:**
1. Click "Saliency" tab
2. You should see:
   - **Similar to Grad-CAM** but more detailed
   - **Edge-focused** (outlines of the dog)
   - Highlights **boundaries and important pixels**

**Difference from Grad-CAM:**
- Saliency = "If I change this pixel, how much does prediction change?"
- Grad-CAM = "Which regions are important for this class?"

---

## Step 5: Test Activation Trace 📈

**What to check:**
1. Click "Activation Trace" tab
2. You should see:
   - **Line chart** going from left to right
   - **X-axis**: layer1, layer2, layer3, layer4, output
   - **Y-axis**: Activation strength (0 to 1)
   - **Typical U-shape pattern**: moderate → low (filtering) → high (recognition)

**What this means:**
- Shows how intensely neurons fire at each layer
- Early layers: detect basic features (moderate activation)
- Middle layers: selective filtering (lower activation)
- Deep layers: strong pattern recognition (high activation)
- Output: final class probability (this IS confidence)

---

## Troubleshooting Common Issues

### Issue: Still seeing "class_207" instead of "Golden Retriever"
**Fix**: Backend needs to reload with new labels
- Refresh the page
- Upload image again

### Issue: Feature maps are all black
**Fix**: Channels might be showing but too small
- Look closely - they should be 56×56 pixels enlarged
- Try different image

### Issue: Grad-CAM is all one color
**Fix**: This happens sometimes with certain images
- Try a clearer image with obvious subject
- Make sure subject is centered

### Issue: Everything errors
**Fix**: Check backend terminal
- Look for Python errors
- Make sure model loaded successfully

---

## Quick Test Images

**Good test images:**
1. **Dog photos**: Clear, centered, good lighting
2. **Cat photos**: Similar to dogs
3. **Cars**: Should show "sports car", "convertible"
4. **Food**: "pizza", "hamburger", "banana"

**Bad test images:**
1. Blurry images
2. Multiple objects
3. Very zoomed in (just part of object)
4. Dark/low quality

---

## What Success Looks Like

✅ **Predictions**: Real class names with confidence %
✅ **Feature Maps**: 4 layers × 16 channels = 64 small images
✅ **Grad-CAM**: Colored heatmap highlighting main object
✅ **Saliency**: Edge-focused heatmap
✅ **Activation Trace**: Line chart showing layer-wise activation strength (typically U-shaped)

---

## Next: Try uploading different images!

- Dog → Should predict dog breed
- Cat → Should predict cat breed
- Car → Should predict car type
- Food → Should predict food type
- Your face → Might say weird things (not trained on people identification)

The model is trained on **ImageNet** which has 1000 categories including:
- Animals (dogs, cats, birds, insects)
- Vehicles (cars, trucks, motorcycles)
- Objects (furniture, tools, sports equipment)
- Food (fruits, vegetables, dishes)
- Nature (flowers, plants, landscapes)

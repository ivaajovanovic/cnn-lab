# Pattern Match Lab - Technical Implementation Report

## Overview
Complete technical breakdown of the Pattern Match feature implementation in the CNN Lab project.

**File Location:** `frontend/src/pages/Foundations/PatternMatchLab.tsx` (499 lines)

---

## 1. Input Grid Generation

### Dimensions
```typescript
const H = 12;  // Height
const W = 12;  // Width  
const K = 3;   // Kernel size
```

### Random Base Generation
```typescript
function makeRandomInput(): GridNum {
  return Array.from({ length: H }, () => 
    Array.from({ length: W }, () => randInt(0, 3))
  );
}
```
- Creates 12×12 grid with values randomly sampled from `[0, 1, 2, 3]`
- Uses `randInt(min, max)` which returns `Math.floor(Math.random() * (max - min + 1)) + min`

### Patch Placement Strategy (Lines 223-248)
```typescript
const { input, posMatch, posMismatch } = useMemo(() => {
  const base = makeRandomInput();
  
  // Generate two non-overlapping positions
  let r1 = randInt(0, H - K);  // Valid range: 0..9
  let c1 = randInt(0, W - K);
  let r2 = randInt(0, H - K);
  let c2 = randInt(0, W - K);
  
  // Ensure patches don't overlap (collision detection)
  let guard = 0;
  while (guard < 50) {
    const overlap = Math.abs(r1 - r2) < K && Math.abs(c1 - c2) < K;
    if (!overlap) break;
    r2 = randInt(0, H - K);
    c2 = randInt(0, W - K);
    guard++;
  }
  
  // Create matching and mismatching patches
  const matchPatch = normalizeTo03(filter.w);
  const mismatchPatch = invert03(matchPatch);
  
  placePatch(base, matchPatch, r1, c1);
  placePatch(base, mismatchPatch, r2, c2);
  
  return { input: base, posMatch: { r: r1, c: c1 }, posMismatch: { r: r2, c: c2 } };
}, [seed, filter.w]);
```

### Patch Creation Logic

#### 1. Match Patch (normalizeTo03)
```typescript
function normalizeTo03(patch: GridNum): GridNum {
  return patch.map((r) => r.map((x) => clamp(x + 1, 0, 3)));
}
```
- Takes filter weights (e.g., `[1, 0, -1]`)
- Adds 1: `[2, 1, 0]`
- Clamps to `[0, 3]`: ensures valid pixel values
- This creates **high correlation** with original filter

#### 2. Mismatch Patch (invert03)
```typescript
function invert03(patch: GridNum): GridNum {
  return patch.map((r) => r.map((x) => 3 - x));
}
```
- Inverts values: `0→3, 1→2, 2→1, 3→0`
- Creates **strong anti-correlation** (negative dot product)

#### 3. Placement Function (placePatch)
```typescript
function placePatch(base: GridNum, patch: GridNum, top: number, left: number) {
  for (let i = 0; i < patch.length; i++) {
    for (let j = 0; j < patch[0].length; j++) {
      base[top + i][left + j] = patch[i][j];
    }
  }
}
```
- Overwrites 3×3 region in base grid with patch values
- No bounds checking (assumes valid position)

---

## 2. Filter Definition and Selection

### Filter Storage (Lines 15-40)
```typescript
const FILTERS: FilterDef[] = [
  {
    id: "edge-v",
    name: "Edge (Vertical)",
    w: [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ],
  },
  {
    id: "edge-h",
    name: "Edge (Horizontal)",
    w: [
      [1, 1, 1],
      [0, 0, 0],
      [-1, -1, -1],
    ],
  },
  {
    id: "center",
    name: "Center/Spot",
    w: [
      [0, -1, 0],
      [-1, 4, -1],
      [0, -1, 0],
    ],
  },
];
```

### Selection State Management
```typescript
const [filterId, setFilterId] = useState<string>(FILTERS[0].id);
const filter = useMemo(() => FILTERS.find((f) => f.id === filterId)!, [filterId]);
```
- User selects via dropdown (Lines 382-394)
- Changes trigger full regeneration:
```typescript
function onChangeFilter(nextId: string) {
  setFilterId(nextId);
  setStep(0);
  setGuess(null);
  setReveal(false);
  setSeed((s) => s + 1);
}
```

---

## 3. Sliding Window Implementation

### Convolution Loop (Lines 86-98)
```typescript
function computeResponse(input: GridNum, w: GridNum) {
  const outH = H - K + 1; // 10 (12 - 3 + 1)
  const outW = W - K + 1; // 10
  const out: number[][] = Array.from({ length: outH }, () => 
    Array.from({ length: outW }, () => 0)
  );
  
  for (let r = 0; r < outH; r++) {       // Row-major order
    for (let c = 0; c < outW; c++) {     // Left-to-right scan
      out[r][c] = convAt(input, w, r, c).sum;
    }
  }
  return out;
}
```

### Convolution Parameters
- **Stride:** 1 (implicit - moves 1 cell at a time)
- **Padding:** 0 (valid convolution only)
- **Output size:** `(H - K + 1) × (W - K + 1) = 10 × 10`
- **Loop order:** Row-major (top-to-bottom, left-to-right)

### Valid Convolution Formula
```
Output[r, c] covers Input[r:r+3, c:c+3]
Valid positions: r ∈ [0, 9], c ∈ [0, 9]
```

---

## 4. Response Computation (Dot Product)

### Core Convolution Function (Lines 73-84)
```typescript
function convAt(input: GridNum, w: GridNum, r: number, c: number) {
  let sum = 0;
  const terms: string[] = [];
  
  for (let i = 0; i < K; i++) {          // Iterate over kernel rows
    for (let j = 0; j < K; j++) {        // Iterate over kernel cols
      const x = input[r + i][c + j];     // Input value at (r+i, c+j)
      const ww = w[i][j];                // Filter weight at (i, j)
      sum += x * ww;                     // Multiply and accumulate
      terms.push(`${x}×${ww}`);          // Track for display
    }
  }
  
  return { sum, expr: terms.join(" + ") };
}
```

### Mathematical Formula
```
Response[r, c] = Σ(i=0→2) Σ(j=0→2) Input[r+i, c+j] × W[i, j]
```

### Example Calculation
```
Input window:     Filter:
[3, 2, 0]         [1,  0, -1]
[3, 1, 0]    ×    [1,  0, -1]  
[2, 2, 1]         [1,  0, -1]

= 3×1 + 2×0 + 0×(-1) + 3×1 + 1×0 + 0×(-1) + 2×1 + 2×0 + 1×(-1)
= 3 + 0 + 0 + 3 + 0 + 0 + 2 + 0 - 1
= 7
```

**Expression String:** `"3×1 + 2×0 + 0×-1 + 3×1 + ..."` (displayed in Inspector UI)

---

## 5. Response Map Visualization (Heatmap)

### Normalization Function (Lines 286-300)
```typescript
const responseColorize = useMemo(() => {
  // Find global min/max across entire response map
  let mn = Infinity;
  let mx = -Infinity;
  for (let r = 0; r < outH; r++) {
    for (let c = 0; c < outW; c++) {
      mn = Math.min(mn, fullResponse[r][c]);
      mx = Math.max(mx, fullResponse[r][c]);
    }
  }
  const span = Math.max(1e-9, mx - mn);  // Prevent division by zero
  
  // Return colorizer function
  return (v: number) => {
    const t = (v - mn) / span;  // Normalize to [0, 1]
    const a = 0.06 + 0.22 * t;   // Map to alpha [0.06, 0.28]
    const bg = `rgba(124,200,255,${a})`;  // Blue with varying opacity
    const fg = t > 0.78 ? "rgba(255,255,255,0.98)" : "rgba(255,255,255,0.92)";
    return { bg, fg };
  };
}, [fullResponse, outH, outW]);
```

### Mapping Formula
```
normalized_value = (value - min) / (max - min)
alpha = 0.06 + 0.22 × normalized_value
color = rgba(124, 200, 255, alpha)
```

### Visual Effect
- **Minimum value:** Almost transparent (`alpha = 0.06`)
- **Maximum value:** Bright blue (`alpha = 0.28`)
- **Linear interpolation:** Smooth gradient between min and max
- **Text color:** White, brighter for high values (`t > 0.78`)

---

## 6. Current Window Highlight & Step-by-Step Scanning

### State Management
```typescript
const [step, setStep] = useState(0);  // Range: 0 to 100 (totalSteps)
const totalSteps = outH * outW;       // 10 × 10 = 100

const hasActive = step > 0;
const activeIndex = clamp(step - 1, 0, totalSteps - 1);
```

### Index-to-Position Conversion
```typescript
// Convert linear index to 2D position (row-major order)
const outR = Math.floor(activeIndex / outW);
const outC = activeIndex % outW;

// This position maps directly to input window starting position
const startR = outR;
const startC = outC;
```

### Scanning Examples
```
step = 1   → activeIndex = 0  → (r=0, c=0) → Input[0:3, 0:3]
step = 2   → activeIndex = 1  → (r=0, c=1) → Input[0:3, 1:4]
step = 11  → activeIndex = 10 → (r=1, c=0) → Input[1:4, 0:3]
step = 100 → activeIndex = 99 → (r=9, c=9) → Input[9:12, 9:12]
```

### Highlight Rendering (Lines 421-423)
```typescript
<CompactGrid
  matrix={input}
  cell={inputCell}
  highlight={hasActive ? { r: startR, c: startC, size: K } : undefined}
/>
```

The `CompactGrid` component applies special styling to highlighted cells:
```typescript
const isHi = !!highlight &&
  i >= highlight.r &&
  i < highlight.r + highlight.size &&
  j >= highlight.c &&
  j < highlight.c + highlight.size;

// Highlighted cells get:
// - Blue border: "1px solid rgba(124,200,255,0.70)"
// - Blue background: "rgba(124,200,255,0.12)"
// - Shadow: "0 0 0 3px rgba(124,200,255,0.10)"
```

### Next Button Handler (Lines 408-414)
```typescript
<button
  className="btn"
  disabled={!canNext}
  onClick={() => setStep((s) => Math.min(s + 1, totalSteps))}
>
  Next
</button>
```

### Progressive Response Filling (Lines 264-277)
```typescript
const responseProgress: Cell[][] = useMemo(() => {
  const grid: Cell[][] = Array.from({ length: outH }, () => 
    Array.from({ length: outW }, () => "")  // Empty cells
  );
  
  let filled = 0;
  for (let r = 0; r < outH; r++) {
    for (let c = 0; c < outW; c++) {
      if (filled < step) {
        grid[r][c] = fullResponse[r][c];  // Reveal computed value
        filled++;
      }
    }
  }
  return grid;
}, [outH, outW, fullResponse, step]);
```
- Shows only cells computed so far
- Empty string `""` for uncomputed cells
- Fills in row-major order matching convolution loop

---

## 7. User Guess System

### State Storage
```typescript
const [guess, setGuess] = useState<{ r: number; c: number } | null>(null);
const [reveal, setReveal] = useState(false);
```

### Guess Recording (Lines 453-456)
```typescript
<CompactGrid
  matrix={responseProgress}
  onCellClick={(r, c) => setGuess({ r, c })}  // User clicks heatmap cell
  selected={guess}  // Highlight guessed cell with white border
/>
```

### Ground Truth Computation (Lines 261-262)
```typescript
const fullResponse = useMemo(() => computeResponse(input, filter.w), [input, filter.w]);
const best = useMemo(() => argMax2d(fullResponse), [fullResponse]);
```

### ArgMax Function (Lines 100-113)
```typescript
function argMax2d(mat: number[][]) {
  let best = -Infinity;
  let br = 0;
  let bc = 0;
  
  for (let r = 0; r < mat.length; r++) {
    for (let c = 0; c < mat[0].length; c++) {
      const v = mat[r][c];
      if (v > best) {
        best = v;
        br = r;
        bc = c;
      }
    }
  }
  return { r: br, c: bc, v: best };
}
```
- Finds position with maximum response value
- Returns coordinates and the value itself

### Answer Verification (Lines 486-492)
```typescript
{guess && reveal ? (
  <div className="small" style={{ marginTop: 8 }}>
    {guess.r === best.r && guess.c === best.c ? (
      <span>✅ Correct — you found the strongest match!</span>
    ) : (
      <span>❌ Not this one — try another cell.</span>
    )}
  </div>
) : null}
```

### Reveal Button (Lines 470-472)
```typescript
<button className="btn" onClick={() => setReveal((r) => !r)}>
  {reveal ? "Hide answer" : "Reveal answer"}
</button>
```

---

## 8. File Organization & Responsibilities

| Component | File/Function | Line Numbers | Responsibility |
|-----------|---------------|--------------|----------------|
| **Constants** | `H, W, K` | 11-13 | Grid and kernel dimensions |
| **Filter Definitions** | `FILTERS` | 15-40 | Pre-defined 3×3 filters |
| **Random Utils** | `randInt()`, `clamp()` | 42-48 | Utility functions |
| **Input Generation** | `makeRandomInput()` | 50-54 | Creates 12×12 random grid |
| **Patch Placement** | `placePatch()` | 56-62 | Overwrites regions with patterns |
| **Patch Normalization** | `normalizeTo03()` | 64-67 | Creates matching patch |
| **Patch Inversion** | `invert03()` | 69-71 | Creates mismatching patch |
| **Convolution (single)** | `convAt()` | 73-84 | Computes dot product at one position |
| **Full Convolution** | `computeResponse()` | 86-98 | Applies filter to entire input |
| **Maximum Finding** | `argMax2d()` | 100-113 | Finds highest response |
| **Formatting** | `fmt()` | 115-117 | Number display formatting |
| **Grid Component** | `CompactGrid()` | 119-209 | Displays grids with highlights |
| **Main Component** | `PatternMatchLab()` | 211-499 | Orchestrates entire feature |
| **Main Logic Setup** | `useMemo` block | 223-248 | Input generation with patches |
| **Heatmap Colors** | `responseColorize` | 286-300 | Normalizes values to colors |
| **Progressive Reveal** | `responseProgress` | 264-277 | Shows computed cells only |
| **Regeneration** | `regenerate()` | 302-307 | Resets all state |
| **Filter Change** | `onChangeFilter()` | 309-315 | Handles filter selection |

---

## Key Implementation Insights

### 1. Separation of Concerns
- **Pure functions** (`convAt`, `computeResponse`, `argMax2d`) handle computation
- **React state** handles UI interaction
- **useMemo hooks** prevent redundant recalculation

### 2. Performance Optimization
- `fullResponse` computed once per input/filter change
- `responseProgress` only updates when `step` changes
- Grid colorization function memoized with dependencies
- No unnecessary re-renders due to careful dependency arrays

### 3. Educational Design
- Expression string (`3×1 + 2×0 + ...`) shows exact calculation
- Progressive reveal simulates real CNN scanning process
- Hidden answer encourages prediction before checking
- Visual highlights show sliding window in action

### 4. Constraint Handling
- Non-overlapping patches via collision detection (Lines 235-242)
- Boundary-safe convolution (`r ∈ [0, 9]`, not `[0, 12]`)
- Guard counter prevents infinite loops in patch placement
- Clamp function prevents invalid indices

### 5. Type Safety
```typescript
type Cell = number | "";          // Response cells can be empty during reveal
type GridNum = number[][];        // 2D numeric arrays
type FilterDef = {                // Filter structure
  id: string;
  name: string;
  w: number[][];
};
```

---

## Mathematical Foundations

### Valid Convolution Output Size
```
output_height = input_height - kernel_height + 1
output_width = input_width - kernel_width + 1

For this implementation:
output_height = 12 - 3 + 1 = 10
output_width = 12 - 3 + 1 = 10
```

### Dot Product (Cross-Correlation)
```
Response[r, c] = Σ(i=0→K-1) Σ(j=0→K-1) Input[r+i, c+j] × Filter[i, j]
```
Note: This is cross-correlation, not true convolution (which would flip the filter).

### Normalization for Visualization
```
normalized = (value - min) / (max - min)
alpha = alpha_min + (alpha_max - alpha_min) × normalized
```

---

## User Interaction Flow

1. **Initial State:**
   - Random 12×12 input generated
   - Matching patch placed at random position
   - Mismatching patch placed at non-overlapping position
   - Step = 0 (no scanning started)

2. **User Selects Filter:**
   - Dropdown triggers `onChangeFilter()`
   - Regenerates input with new filter-based patches
   - Resets all state

3. **User Clicks "Next":**
   - Step increments
   - New cell in response map reveals
   - Blue highlight moves to next window position
   - Inspector shows current calculation

4. **User Makes Guess:**
   - Clicks on heatmap cell
   - White border appears on guessed cell
   - Guess stored in state

5. **User Reveals Answer:**
   - "Reveal answer" button toggles reveal state
   - True maximum position displayed
   - Correctness feedback shown if guess exists

6. **User Regenerates:**
   - New random input created
   - Patches repositioned
   - All state reset

---

## Visual Design Elements

### Color Scheme
- **Input cells:** Gray background `rgba(255,255,255,0.04)`
- **Highlighted window:** Blue `rgba(124,200,255,0.12)`
- **Response heatmap:** Blue gradient `rgba(124,200,255, 0.06-0.28)`
- **Guessed cell:** White border `rgba(255,255,255,0.60)`
- **Current cell:** Blue border `rgba(124,200,255,0.70)`

### Grid Styling
- Cell size: 22px (input/heatmap), 34px (filter)
- Border radius: 10px
- Gap: 6px
- Font: Tabular nums, weight 650

### Transitions
- All cell interactions: 120ms ease
- Smooth color changes on hover/highlight

---

## Conclusion

This implementation provides a complete, interactive demonstration of convolutional pattern matching with:
- Real-time computation and visualization
- Step-by-step scanning animation
- Interactive guessing game
- Mathematical transparency (showing exact calculations)
- Educational value (demonstrates core CNN concept)

The code is well-structured, performant, and follows React best practices with proper state management, memoization, and component composition.

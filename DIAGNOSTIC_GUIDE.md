# V-Sprite Model Window Rendering - Diagnostic Guide

## What I've Fixed
1. **Path Resolution** - Paths now relative to HTML location (`../../characters/default/...`)
2. **CSP Policy** - Updated to allow `blob:` URLs needed for PIXI texture loading
3. **Timeout Protection** - Individual layer loads now timeout after 5s to prevent indefinite hangs
4. **Diagnostics** - Added renderer-to-main logging so we can see what's happening

## How to Test and Diagnose

### Step 1: Start the App
```bash
cd /Users/relaxed_entity/Documents/Documents\ -\ Lakshman\'s\ Mac\ mini/Projects/V-Sprite
npm start
```

### Step 2: Open the Model Window
The app starts with just the editor window. You need to open the model window by either:
- **Option A**: Click the tray icon (top-right menu bar on Mac)
- **Option B**: Use the editor UI to open it

### Step 3: Check for Rendering Issues
When the model window opens:
1. Look for the **green debug panel** in the top-left corner
2. It should show initialization progress
3. Watch for either:
   - ✅ `✅ INITIALIZATION COMPLETE - Model ready!` (success)
   - ❌ `❌ ERROR: ...` (failure with message)
   - ⏳ Stuck on a step (perpetual initialization)

### Step 4: Open Developer Console
To see detailed logs:
1. In the model window, press `Cmd + Option + I` (Mac) to open Dev Tools
2. Go to the **Console** tab
3. You should see detailed logs like:
   ```
   [MODEL] 🚀 Starting V-Sprite Model Initialization
   [MODEL] Step 1: Checking prerequisites...
   [LayerManager] Starting to load 10 layers...
   [LayerManager] [1/10] Loading: body_base from "../../characters/default/layers/body/Body_base.png"
   [LayerManager] Fetched blob for body_base, size: XXXX bytes
   [LayerManager] ✓ [1/10] Loaded: body_base
   ... (continues for all layers)
   ```

### Step 5: Check Terminal Output
Also watch the terminal where you ran `npm start`:
- Main process logs appear directly: `[INIT]`, `[MODEL-WINDOW]`, `[ASSET-WATCHER]`
- Renderer logs forwarded from model window: `[RENDERER]` prefix
- Layer loading progress: `[RENDERER] [LayerManager] Loading ...`

## Expected Output Sequence

**Terminal (Main Process):**
```
[MODEL-WINDOW] Creating with bounds: { x: 100, y: 100, width: 800, height: 800 }
[MODEL-WINDOW] App state ready: true
[MODEL-WINDOW] Showing window...
[MODEL-WINDOW] HTML loaded, injecting app state...
```

**Dev Console (Renderer - Model Window):**
```
[MODEL] 🚀 Starting V-Sprite Model Initialization
[MODEL] Step 1: Checking prerequisites...
  ✓ PIXI available
  ✓ Canvas found
  ✓ window.vsprite available
[MODEL] Step 2: Creating PixiJS app...
  ✓ PixiJS app created
[MODEL] Step 3: Initializing managers...
  ✓ Managers ready
[MODEL] Step 4: Getting character initialization data...
  ✓ Character data received
    - Folder: /Users/.../characters/default
    - Manifest layers: 10
[MODEL] Step 5: Getting manifest...
  ✓ Manifest ready with 10 layers:
    - body_base: ../../characters/default/layers/body/Body_base.png
    - body_outline: ../../characters/default/layers/body/Body_outline.png
    ... (all 10 layers listed)
[MODEL] Step 6: Loading character layers via LayerManager...
  Manifest contains 10 layers
[LayerManager] Starting to load 10 layers...
[LayerManager] Current page URL: file:///...src/model/model.html
[LayerManager] [1/10] Loading: body_base from "../../characters/default/layers/body/Body_base.png"
[LayerManager] Fetched blob for body_base, size: 12345 bytes
[LayerManager] Created blob URL for body_base
[LayerManager] Loaded texture for body_base, size: 512x512
[LayerManager] ✓ [1/10] Loaded: body_base
... (continues for all 10 layers)
[LayerManager] Texture loading complete: 10/10 succeeded
[LayerManager] ✓ Character loaded: Default Character (10/10 sprites created)
[MODEL] Step 7: Applying colours...
  ✓ skin: #E8A882
  ✓ hair: #3B1F0E
  ✓ outfit: #6B3A2A
[MODEL] Step 8: Starting animation systems...
  ✓ All systems started
[MODEL] Step 9: Setting up IPC listeners...
  ✓ IPC ready
[MODEL] ✅ INITIALIZATION COMPLETE - Model ready!
```

## Troubleshooting

### If Debug Panel Shows "MODEL: Initializing..." (stuck)
1. Open Dev Console
2. Look for error messages in console
3. Share the error message with me

### If You See Layer Load Errors
Example:
```
[LayerManager] ✗ [3/10] Failed to load face_base: HTTP 404 for path: ../../characters/default/layers/face/Face_base.png
```

This means the relative path is wrong. Paths should resolve from `src/model/` directory.

### If Textures Load but Don't Appear
1. Check if all 10 layers show as loaded
2. Verify sprites are created (look for "10/10 sprites created" message)
3. Could be render issue - check for errors in console
4. Could be layer visibility issue - check if layers marked as `visible: true` in manifest

## What to Share With Me

Please provide:
1. **Terminal output** - Everything from `npm start` until model window opens
2. **Dev Console output** - Copy from Chrome Dev Tools console (Cmd+Option+I)
3. **Debug panel screenshot** - What the green panel shows when stuck
4. **Error messages** - Any errors visible in dev tools

This will help me pinpoint exactly where the rendering fails.

---

**Current Status**: Path resolution fixed, timeouts added, logging bridge connected
**Next Step**: Run and share what you see in Dev Console when model window gets stuck

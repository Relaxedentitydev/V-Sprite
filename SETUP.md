# V-Sprite Complete Setup Guide

## Overview

You now have a complete, working V-Sprite application ready for testing. This guide walks you through the final setup steps.

## What's Been Built

### ✅ Complete Infrastructure
- **Electron Main Process** — Window management, IPC routing, asset watching
- **PixiJS Model Renderer** — Layer compositing, sprite management, 60fps rendering
- **Voice Detection** — Web Audio API for mouth state control
- **Animation System** — Blinking, idle animations, effects
- **Editor UI** — Professional UI with colour presets, effect testing
- **Asset Management** — Character manifest, folder structure
- **Hot Reload** — Live asset reloading via file watcher

### ✅ All 9 Core Systems Implemented
1. **PixiJS Rendering** — transparent overlay, layer compositing, blend modes
2. **Layer Manager** — manifest loading, sprite creation, state groups
3. **Colour Tinting** — ColorMatrixFilter for greyscale layer tinting
4. **Voice Detection** — Web Audio API, RMS volume detection, threshold control
5. **Blink Timer** — Random interval (3-7s), 120ms blink duration
6. **Idle Animations** — Breathing (scale), sway (rotation)
7. **Effect Engine** — Shake, bounce, spin, plus layer show effects
8. **Asset Watcher** — chokidar watching for live reload
9. **Editor UI** — Full character customization interface

### ✅ Supporting Infrastructure
- IPC bridge via contextBridge (secure communication)
- electron-store persistence (config, colours, window bounds)
- Asset folder organization
- Manifest schema with all layer definitions
- Error handling and logging

---

## Getting Started

### Step 1: Organize Your Assets

You have two options:

**Option A: Automated (Recommended)**
```bash
cd V-Sprite
npm run setup
```
This will automatically copy your PNGs from `tuber assets/` to the correct locations.

**Option B: Manual**
Copy these files to the exact locations:

```
tuber assets/Body_base.png 
  → characters/default/layers/body/Body_base.png

tuber assets/Body_outline.png 
  → characters/default/layers/body/Body_outline.png

tuber assets/Face_base.png 
  → characters/default/layers/face/Face_base.png

tuber assets/Face_outline.png 
  → characters/default/layers/face/Face_outline.png

tuber assets/Eyes_open.png 
  → characters/default/layers/face/Eyes_open.png

tuber assets/Eyes_closed.png 
  → characters/default/layers/face/Eyes_closed.png

tuber assets/Hair_base.png 
  → characters/default/layers/hair/Hair_base.png

tuber assets/Hair_outline.png 
  → characters/default/layers/hair/Hair_outline.png

tuber assets/Mouth_closed.png 
  → characters/default/layers/face/Mouth_closed.png

tuber assets/Mouth_open.png 
  → characters/default/layers/face/Mouth_open.png
```

### Step 2: Install Node Modules

```bash
npm install
```

This installs:
- `pixi.js@7` — PixiJS rendering engine
- `chokidar@3` — File watching
- `electron-store@8` — Configuration persistence
- `electron` — Electron runtime
- `electron-builder` — Build tool

### Step 3: Start the Application

```bash
npm start
```

**You should see:**
1. **Model Window** — Transparent overlay with your character (check window list if not visible)
2. **Editor Window** — Settings panel with tabs (Character, Redeems, Audio, Settings)

---

## Quick Testing

Once running, try these actions to verify everything works:

### Test 1: Character Rendering (30 seconds)
- Model window shows your character
- All layers visible and correctly layered
- Character centered on screen

### Test 2: Colour Change (1 minute)
- In Editor > Character tab
- Click different skin tone presets
- Watch character's skin colour change in real-time

### Test 3: Audio Detection (2 minutes)
- In Editor > Audio tab
- Click "Test Audio"
- Make noise into your microphone
- Watch character's mouth open when you speak

### Test 4: Effects (1 minute)
- In Editor > Redeems tab
- Click "Test" button next to "Shake"
- Watch character shake
- Try "Bounce" and "Spin"

### Test 5: Auto-Animations (3 minutes)
- Watch model window for 1-2 minutes
- Notice gentle breathing (up/down scale)
- Notice gentle swaying (rotation)
- Notice random blinks every 3-7 seconds

---

## Detailed Testing

See [TESTING.md](./TESTING.md) for comprehensive testing procedures covering:
- Window management
- All animations
- Colour customization
- Audio detection
- Asset hot-reloading
- Error handling
- Performance benchmarks

---

## File Structure

```
V-Sprite/
├── main.js                    (Electron main process)
├── preload-model.js           (IPC bridge for model)
├── preload-editor.js          (IPC bridge for editor)
│
├── src/
│   ├── model/
│   │   ├── model.html         (transparent window)
│   │   ├── model.js           (initialization, IPC setup)
│   │   ├── model.css
│   │   ├── LayerManager.js    (sprite rendering)
│   │   ├── VoiceDetector.js   (Web Audio API)
│   │   ├── BlinkTimer.js      (auto-blinking)
│   │   ├── IdleAnimator.js    (breathing/sway)
│   │   └── EffectEngine.js    (animations)
│   │
│   ├── editor/
│   │   ├── editor.html
│   │   ├── editor.js          (UI logic)
│   │   └── editor.css
│   │
│   └── shared/
│       └── constants.js       (placeholder for future)
│
├── services/
│   ├── twitch.js              (Twitch EventSub - coming soon)
│   └── assetWatcher.js        (file watcher)
│
├── characters/
│   └── default/
│       ├── vsprite.json       (character manifest)
│       └── layers/
│           ├── body/          (*.png files)
│           ├── face/          (*.png files)
│           ├── hair/          (*.png files)
│           └── effects/       (optional effects)
│
├── assets/
│   └── app/                   (app icons - placeholder)
│
├── package.json
├── README.md                  (full documentation)
├── QUICKSTART.md              (quick reference)
├── TESTING.md                 (comprehensive tests)
├── SETUP.md                   (this file)
└── .gitignore
```

---

## Troubleshooting

### App Won't Start

```bash
# Clear Node modules and reinstall
rm -rf node_modules
npm install

# Try again
npm start
```

### Character Not Rendering

1. **Check file locations:**
   ```bash
   ls -la characters/default/layers/body/
   ls -la characters/default/layers/face/
   ls -la characters/default/layers/hair/
   ```

2. **Verify filenames match exactly** (case-sensitive):
   - Should be: `Body_base.png` (not `body_base.png`)
   - Should be: `Eyes_open.png` (not `eyes_open.png`)

3. **Check console errors** (F12 in model window):
   - Look for "Failed to load texture" messages
   - Note which layer failed

### Audio Not Detecting

1. **Check microphone permission:**
   - System Preferences > Security & Privacy > Microphone
   - V-Sprite should be in the list and enabled

2. **Test microphone first:**
   - System Preferences > Sound > Input
   - Verify your mic is selected
   - Speak and watch input level

3. **Adjust threshold in Audio tab:**
   - Try lower values (more sensitive)
   - Try higher values (less sensitive)

### Colours Not Changing

1. Close the model window and reopen it
2. Try selecting a different preset
3. Check browser console (F12) for errors

### Performance Issues

1. **Check CPU/Memory in Activity Monitor**
2. **Open DevTools (F12)** and check:
   - Frame rate (target: 60fps)
   - Memory usage (should be stable)
   - Console for errors

---

## Development Mode

For active development with DevTools open:

```bash
npm run dev
```

This opens DevTools in both windows, showing console logs and allowing direct testing.

---

## Console Testing (Advanced)

In the model window console (F12), you can test directly:

```javascript
// Test effects
window.vsprite._internals.testEffect('shake');
window.vsprite._internals.testEffect('bounce');
window.vsprite._internals.testEffect('spin');

// Change states
window.vsprite._internals.setStateGroup('eyes', 'blink');
window.vsprite._internals.setStateGroup('eyes', 'open');
window.vsprite._internals.setStateGroup('mouth', 'talking');
window.vsprite._internals.setStateGroup('mouth', 'closed');

// Apply colours
window.vsprite._internals.layerManager.applyColourGroup('skin', '#FFE8D6');
window.vsprite._internals.layerManager.applyColourGroup('hair', '#DC2626');

// Check manifest
console.log(window.vsprite._internals.currentManifest);

// Check all layers
console.log(Array.from(window.vsprite._internals.layerManager.layers.keys()));
```

---

## Next Steps (Post-Testing)

Once you've verified everything works, you can:

1. **Build for Distribution:**
   ```bash
   npm run build          # Both platforms
   npm run build:win      # Windows only
   npm run build:mac      # macOS only
   ```

2. **Add Custom Assets (Optional):**
   - Mouth_scream.png (for scream effect)
   - Blush.png (for blush effect)
   - Sparkles.png (for sparkles effect)
   - Hair_back.png (if character has long back hair)

3. **Twitch Integration (Later):**
   - Set up OAuth2 app on Twitch
   - Wire EventSub WebSocket
   - Enable redeem binding

---

## Success Criteria

Your V-Sprite is ready when:

✅ Application launches without errors
✅ Model window displays character with all layers
✅ Editor window functional with all tabs
✅ Colour presets update character in real-time
✅ Audio detection working (mouth opens on sound)
✅ All animations visible (breathing, sway, blinks)
✅ Effects trigger (shake, bounce, spin)
✅ Assets hot-reload when edited
✅ Windows remember position and size
✅ No console errors

---

## Support

If something isn't working:

1. **Check console** (F12 in both windows)
2. **Review TESTING.md** for specific test procedures
3. **Check file paths** (case-sensitive!)
4. **Try development mode** (`npm run dev`) for more debugging info
5. **Restart the app** (sometimes helps with file watcher)

---

## Ready to Test!

You now have a complete, testable V-Sprite application. Run `npm start` and follow the testing procedures in [TESTING.md](./TESTING.md).

Happy streaming! 🎉

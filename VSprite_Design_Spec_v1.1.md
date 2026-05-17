# V-Sprite — PNGTuber Engine
## Design & Technical Specification v1.0
### Part of the Toybox Collection

**v1.1 — Updated**

---

**Status:** v1.1 — Updated  
**Platform:** Windows / macOS (Electron)  
**Stack:** Electron, PixiJS, Web Audio API, Twitch EventSub, electron-store  
**Target:** VTubers, PNGTubers, indie streamers  

---

## Changelog

| Version | Notes |
|---------|-------|
| v1.0 | Initial specification |
| v1.1 | Renamed to V-Sprite. Added face_outline layer to manifest, z-index table, asset spec, and naming convention. Confirmed assets are transparent PNGs cut from unified model — no alignment concerns. |

---

## 1. Product Overview

V-Sprite is a lightweight Electron desktop application that renders a layered PNG character model as a transparent always-on-top window, captured in OBS as a browser source or window capture. It provides:

- A layer-based character engine driven by audio input (talking states) and Twitch Channel Point redemptions (effect triggers)
- A character customisation screen with skin tone and hair colour controls
- A clean asset folder structure that lets users drop in their own drawn PNGs
- Deep Twitch integration — redeems bind directly to animation effects, expression swaps, and overlay states
- A model editor for positioning, scaling, and managing layers visually

The core philosophy: **it should feel like the character is alive, not like a PNG slideshow.**

---

## 2. Technical Architecture

### 2.1 Technology Stack

| Concern | Technology | Reason |
|---------|-----------|--------|
| Runtime | Electron (latest stable) | Cross-platform, always-on-top transparent window, tray |
| Rendering | PixiJS v7 | 2D WebGL renderer, sprite layers, filters, 60fps |
| Audio | Web Audio API (renderer) | Volume detection for talking state, no npm needed |
| Twitch | EventSub WebSocket | Redeems, follows, raids — same pattern as Polyglot |
| Config | electron-store | JSON persistence, encrypted OAuth token |
| Packaging | electron-builder | .exe (Windows), .dmg (macOS) |
| IPC | Electron contextBridge | Safe renderer ↔ main communication |

### 2.2 Process Architecture

#### Main Process (main.js)
- Creates and manages the **Model Window** (transparent, frameless, always-on-top, click-through)
- Creates and manages the **Editor Window** (standard window for customisation UI)
- Manages Twitch EventSub WebSocket connection
- Manages OAuth token storage and refresh
- Watches asset folders for changes (chokidar) and notifies renderer
- Handles IPC from both windows
- Manages tray icon and context menu

#### Model Window Renderer (model.html + model.js)
- Initialises PixiJS Application with transparent background
- Loads and manages all character layer sprites
- Runs the Web Audio API voice detection loop
- Receives IPC events: redeem fired, layer swap, effect trigger, config update
- Renders at 60fps — never blocks the main process

#### Editor Window Renderer (editor.html + editor.js)
- Character customisation UI — layer visibility, colour controls, redeem bindings
- Asset browser — shows loaded assets from character folder
- Redeem binding UI — list of Twitch rewards mapped to effects
- Settings — OAuth, audio threshold, window size, OBS instructions
- Communicates all changes to main process via IPC which forwards to model window

### 2.3 File Structure

```
vsprite/
├── main.js                        # Main process entry
├── preload-model.js               # contextBridge for model window
├── preload-editor.js              # contextBridge for editor window
│
├── src/
│   ├── model/
│   │   ├── model.html             # Model overlay window
│   │   ├── model.js               # PixiJS engine, audio detection, layer manager
│   │   └── model.css              # Transparent bg, no chrome
│   ├── editor/
│   │   ├── editor.html            # Editor/customisation window
│   │   ├── editor.js              # UI logic, settings, bindings
│   │   └── editor.css             # Editor UI styles
│   └── shared/
│       └── constants.js           # Shared enums, layer names, effect types
│
├── services/
│   ├── twitch.js                  # EventSub WebSocket manager (from Polyglot)
│   ├── auth.js                    # OAuth2 implicit flow
│   ├── assetWatcher.js            # chokidar folder watcher
│   └── redeemBindings.js          # Binding storage and matching logic
│
├── assets/
│   └── app/
│       ├── icon.png               # App icon 1024x1024
│       └── tray-icon.png          # Tray 32x32
│
├── characters/                    # DEFAULT location for character folders
│   └── default/                   # Bundled starter character
│       ├── vsprite.json             # Character manifest
│       └── layers/                # All PNG assets (see section 4)
│
├── package.json
└── electron-builder.yml
```

---

## 3. Character Asset System

### 3.1 Character Manifest (vsprite.json)

Every character folder contains a `vsprite.json` that defines layer order, defaults, and colourable regions:

```json
{
  "name": "My Character",
  "version": "1.0",
  "canvas": {
    "width": 800,
    "height": 800
  },
  "layers": [
    {
      "id": "body_shadow",
      "file": "layers/body/body_shadow.png",
      "blendMode": "multiply",
      "zIndex": 0,
      "visible": true,
      "colourable": false
    },
    {
      "id": "body_base",
      "file": "layers/body/body_base.png",
      "blendMode": "normal",
      "zIndex": 1,
      "visible": true,
      "colourable": true,
      "colourGroup": "skin"
    },
    {
      "id": "body_outline",
      "file": "layers/body/body_outline.png",
      "blendMode": "normal",
      "zIndex": 2,
      "visible": true,
      "colourable": false
    },
    {
      "id": "hair_back",
      "file": "layers/hair/hair_back.png",
      "blendMode": "normal",
      "zIndex": 3,
      "visible": true,
      "colourable": true,
      "colourGroup": "hair"
    },
    {
      "id": "outfit_base",
      "file": "layers/outfit/outfit_01_base.png",
      "blendMode": "normal",
      "zIndex": 4,
      "visible": true,
      "colourable": true,
      "colourGroup": "outfit"
    },
    {
      "id": "outfit_outline",
      "file": "layers/outfit/outfit_01_outline.png",
      "blendMode": "normal",
      "zIndex": 5,
      "visible": true,
      "colourable": false
    },
    {
      "id": "face_base",
      "file": "layers/face/face_base.png",
      "blendMode": "normal",
      "zIndex": 6,
      "visible": true,
      "colourable": true,
      "colourGroup": "skin"
    },
    {
      "id": "face_outline",
      "file": "layers/face/face_outline.png",
      "blendMode": "normal",
      "zIndex": 6.5,
      "visible": true,
      "colourable": false
    },
    {
      "id": "eyes_open",
      "file": "layers/face/eyes_open.png",
      "blendMode": "normal",
      "zIndex": 7,
      "visible": true,
      "colourable": false,
      "stateGroup": "eyes",
      "state": "open"
    },
    {
      "id": "eyes_blink",
      "file": "layers/face/eyes_blink.png",
      "blendMode": "normal",
      "zIndex": 7,
      "visible": false,
      "colourable": false,
      "stateGroup": "eyes",
      "state": "blink"
    },
    {
      "id": "mouth_closed",
      "file": "layers/face/mouth_closed.png",
      "blendMode": "normal",
      "zIndex": 8,
      "visible": true,
      "colourable": false,
      "stateGroup": "mouth",
      "state": "closed"
    },
    {
      "id": "mouth_open",
      "file": "layers/face/mouth_open.png",
      "blendMode": "normal",
      "zIndex": 8,
      "visible": false,
      "colourable": false,
      "stateGroup": "mouth",
      "state": "talking"
    },
    {
      "id": "mouth_scream",
      "file": "layers/face/mouth_scream.png",
      "blendMode": "normal",
      "zIndex": 8,
      "visible": false,
      "colourable": false,
      "stateGroup": "mouth",
      "state": "scream"
    },
    {
      "id": "hair_front",
      "file": "layers/hair/hair_front.png",
      "blendMode": "normal",
      "zIndex": 9,
      "visible": true,
      "colourable": true,
      "colourGroup": "hair"
    },
    {
      "id": "hair_outline",
      "file": "layers/hair/hair_outline.png",
      "blendMode": "normal",
      "zIndex": 10,
      "visible": true,
      "colourable": false
    },
    {
      "id": "effect_blush",
      "file": "layers/effects/blush.png",
      "blendMode": "normal",
      "zIndex": 11,
      "visible": false,
      "colourable": false,
      "effectLayer": true
    },
    {
      "id": "effect_sparkles",
      "file": "layers/effects/sparkles.png",
      "blendMode": "screen",
      "zIndex": 12,
      "visible": false,
      "colourable": false,
      "effectLayer": true
    },
    {
      "id": "effect_heart_eyes",
      "file": "layers/effects/heart_eyes.png",
      "blendMode": "normal",
      "zIndex": 11,
      "visible": false,
      "colourable": false,
      "effectLayer": true
    }
  ],
  "animations": {
    "idle_breathe": {
      "target": "root",
      "type": "oscillate",
      "property": "scaleY",
      "from": 1.0,
      "to": 1.008,
      "duration": 2800,
      "easing": "sinusoidal"
    },
    "idle_sway": {
      "target": "root",
      "type": "oscillate",
      "property": "rotation",
      "from": -0.008,
      "to": 0.008,
      "duration": 4000,
      "easing": "sinusoidal"
    },
    "talking_bounce": {
      "target": "root",
      "type": "oscillate",
      "property": "y",
      "from": 0,
      "to": -3,
      "duration": 180,
      "easing": "linear"
    }
  },
  "redeemEffects": {
    "shake": {
      "description": "Character shakes rapidly",
      "duration": 800,
      "type": "shake"
    },
    "bounce": {
      "description": "Big bounce animation",
      "duration": 600,
      "type": "bounce"
    },
    "spin": {
      "description": "Full rotation",
      "duration": 500,
      "type": "spin"
    },
    "blush": {
      "description": "Show blush overlay",
      "duration": 4000,
      "type": "layerShow",
      "layerId": "effect_blush"
    },
    "sparkles": {
      "description": "Sparkle overlay effect",
      "duration": 3000,
      "type": "layerShow",
      "layerId": "effect_sparkles"
    },
    "heart_eyes": {
      "description": "Heart eyes expression",
      "duration": 5000,
      "type": "layerShow",
      "layerId": "effect_heart_eyes"
    },
    "scream": {
      "description": "Scream expression",
      "duration": 2000,
      "type": "mouthState",
      "state": "scream"
    }
  }
}
```

### 3.2 Colour System

Colourable layers must be drawn as **greyscale** (luminance only, no hue). The engine applies a PixiJS ColorMatrixFilter at runtime to tint them to the user's chosen colour. This means:

- Light skin tone areas → use mid-grey (~180/255)
- Shadow areas → use dark grey (~100/255)
- Highlight areas → use light grey (~220/255)
- The outline layer is always drawn in solid black and never tinted

Colour groups in vsprite.json:
- `skin` — body base, face base, hands, ears
- `hair` — all hair layers
- `outfit` — clothing base layers (each outfit can define its own group)

### 3.3 State Groups

Layers with the same `stateGroup` are mutually exclusive — only one is visible at a time. The engine manages state transitions:

- `eyes` group: `open` (default), `blink` (auto-triggered by blink timer)
- `mouth` group: `closed` (default), `talking` (audio-triggered), `scream` (redeem-triggered)

---

## 4. Asset Specification for Drawing

### 4.1 Canvas Specification

**All layers must be drawn at the same canvas size.** The default character canvas is **800×800px** at **72dpi**, exported as **PNG-24 with transparency**.

The character should be centered and occupy roughly the bottom 70% of the canvas (head + upper body / bust shot). Leave padding at all edges.

### 4.2 Naming Convention

```
characters/default/layers/
│
├── body/
│   ├── body_shadow.png      ← body shadow, drawn for multiply blend
│   ├── body_base.png        ← GREYSCALE body/torso fill (colourable)
│   └── body_outline.png     ← black outline of body, no fill
│
├── face/
│   ├── face_base.png        ← GREYSCALE face fill (colourable)
│   ├── face_outline.png     ← black outline of face, no fill (zIndex 6.5)
│   ├── eyes_open.png        ← eyes open, default state
│   ├── eyes_blink.png       ← eyes closed/blink state
│   ├── mouth_closed.png     ← neutral/resting mouth
│   ├── mouth_open.png       ← talking mouth (wide enough to be readable)
│   └── mouth_scream.png     ← dramatic open mouth for redeem
│
├── hair/
│   ├── hair_back.png        ← back hair layer (behind body), GREYSCALE
│   ├── hair_front.png       ← front hair/fringe (in front), GREYSCALE
│   └── hair_outline.png     ← black outline only, no fill
│
├── outfit/
│   ├── outfit_01_base.png   ← GREYSCALE clothing fill (colourable)
│   └── outfit_01_outline.png← black clothing outline, no fill
│
└── effects/
    ├── blush.png            ← cheek blush marks (use colour directly — not greyscale)
    ├── sparkles.png         ← sparkle/star overlay (screen blend — white/bright)
    └── heart_eyes.png       ← heart eyes overlay replacing normal eyes
```

### 4.3 Layer Drawing Guidelines

**body_shadow.png**
- Draw the shadow/underside shading of the body
- Use solid dark colour (e.g. dark grey or dark purple)
- Will be blended with multiply — keep it simple, no detail needed
- Soft edges preferred

**body_base.png** ← GREYSCALE ONLY
- The main body/torso fill — no outline, no detail, just the flat fill shape
- Draw in greyscale using values between #646464 (shadow) and #E0E0E0 (highlight)
- This is what gets skin-tinted at runtime

**body_outline.png**
- Black (#000000 or very dark) outline of the body on transparent background
- Include collar, shoulder lines, any structural detail lines
- No fill — outline only

**face_base.png** ← GREYSCALE ONLY
- Flat face shape fill in greyscale — same luminance range as body_base
- Include ear shapes, neck if visible
- No features — just the face silhouette fill

**face_outline.png**
- Black (#000000) outline of the face shape — renders at zIndex 6.5, directly above face_base
- Include ear outlines, jaw line, any structural face lines
- No fill — outline only on transparent background
- Since your assets were cut from a single unified model drawing, this layer and face_base will align perfectly by design

**eyes_open.png**
- Full eyes with iris, pupil, lashes, highlights — drawn in full colour
- These are NOT greyscale — draw them however you want them to look
- Position them exactly where they sit on the face

**eyes_blink.png**
- Same position as eyes_open.png but eyes closed
- Can be a simple curved line or fully drawn closed eyes
- Must be on the same canvas size

**mouth_closed.png**
- Resting mouth expression — slight smile, neutral, or your character's default
- Full colour, on transparent background
- Positioned exactly where the mouth sits on the face

**mouth_open.png**
- Talking mouth — open enough to read as "speaking" at small sizes
- Should show teeth or tongue interior for readability
- Same position anchor as mouth_closed.png

**mouth_scream.png**
- Wide open dramatic mouth for the scream redeem effect
- More exaggerated than mouth_open — this is for comedy/reaction moments
- Same position anchor

**hair_back.png** ← GREYSCALE ONLY
- The portion of hair that sits BEHIND the body/face
- Long hair, twin tails, ponytails — anything that goes behind
- Greyscale fill only, no outline

**hair_front.png** ← GREYSCALE ONLY
- The front hair — fringe, bangs, any hair that overlaps the face
- Greyscale fill only, no outline

**hair_outline.png**
- Black outline of ALL hair (front and back) combined
- Sits on top of everything — gives the hair its defined shape
- No fill

**outfit_01_base.png** ← GREYSCALE ONLY
- Clothing fill — shirt, jacket, whatever the character wears
- Greyscale, same luminance range as skin layers
- No outline, just the flat fill shape

**outfit_01_outline.png**
- Black outline of the clothing
- Include collar, buttons, seams, pockets as line detail
- No fill

**blush.png**
- Soft pink/red blush marks on cheeks
- Draw these in full colour — they don't get tinted
- Use low opacity or soft airbrush style
- Position over where the cheeks would be on the face

**sparkles.png**
- Bright stars/sparkles scattered around the character
- Draw in white or very bright colours — screen blend makes darks invisible
- Spread around the character loosely

**heart_eyes.png**
- Heart shapes replacing or overlaying the eyes
- Position exactly over the eyes_open.png eye positions
- Draw in full colour — red or pink hearts

### 4.4 Test Batch Asset List

The following assets have already been drawn and confirmed ready (transparent PNGs cut from a unified model — all layers align perfectly by design):

```
READY — v1 test batch (10 files provided):
├── body/body_base.png          ✓ greyscale body/torso fill
├── body/body_outline.png       ✓ body outline
├── face/face_base.png          ✓ greyscale face fill
├── face/face_outline.png       ✓ face outline (zIndex 6.5)
├── face/eyes_open.png          ✓ eyes open state
├── face/eyes_closed.png        ✓ blink state (rename to eyes_blink.png)
├── face/mouth_closed.png       ✓ resting mouth
├── face/mouth_open.png         ✓ talking mouth
├── hair/hair_base.png          ✓ greyscale hair fill (rename to hair_front.png)
└── hair/hair_outline.png       ✓ hair outline

RENAME BEFORE TESTING:
- eyes_closed.png   → eyes_blink.png   (matches manifest state name)
- hair_base.png     → hair_front.png   (matches manifest layer id)

STILL NEEDED for redeem testing (draw next):
├── face/mouth_scream.png       ← dramatic open mouth for scream redeem
├── effects/blush.png           ← cheek blush marks
└── effects/sparkles.png        ← sparkle overlay for sparkles redeem

SKIP FOR NOW:
├── body/body_shadow.png        ← not critical for initial test
├── hair/hair_back.png          ← add if character has long back hair
└── outfit/                     ← add after base pipeline confirmed
```

> **Note:** Assets were drawn as a unified model and cut into layers — no alignment work needed. The engine will composite them correctly as-is.

---

## 5. Rendering Engine

### 5.1 PixiJS Application Setup

```javascript
// model.js
const app = new PIXI.Application({
  width: 800,
  height: 800,
  backgroundAlpha: 0,          // fully transparent
  antialias: true,
  resolution: window.devicePixelRatio || 1,
  autoDensity: true,
});

document.body.appendChild(app.view);
app.view.style.position = 'fixed';
app.view.style.top = '0';
app.view.style.left = '0';
app.view.style.width = '100%';
app.view.style.height = '100%';
```

### 5.2 Layer Manager

```javascript
class LayerManager {
  constructor(app) {
    this.app = app;
    this.root = new PIXI.Container();  // all layers parented to root
    this.layers = new Map();           // id → { sprite, config }
    this.stateGroups = new Map();      // groupName → currently active state
    app.stage.addChild(this.root);
  }

  async loadCharacter(manifestPath) {
    const manifest = await window.vsprite.loadManifest(manifestPath);
    this.manifest = manifest;
    
    // Sort layers by zIndex before loading
    const sorted = [...manifest.layers].sort((a, b) => a.zIndex - b.zIndex);
    
    for (const layerConfig of sorted) {
      const texture = await PIXI.Assets.load(layerConfig.file);
      const sprite = new PIXI.Sprite(texture);
      sprite.anchor.set(0.5);
      sprite.x = manifest.canvas.width / 2;
      sprite.y = manifest.canvas.height / 2;
      sprite.visible = layerConfig.visible;
      sprite.zIndex = layerConfig.zIndex;
      
      // Apply blend mode
      sprite.blendMode = PIXI.BLEND_MODES[layerConfig.blendMode.toUpperCase()] 
                         ?? PIXI.BLEND_MODES.NORMAL;
      
      this.root.addChild(sprite);
      this.layers.set(layerConfig.id, { sprite, config: layerConfig });
      
      // Track state group membership
      if (layerConfig.stateGroup) {
        if (!this.stateGroups.has(layerConfig.stateGroup)) {
          this.stateGroups.set(layerConfig.stateGroup, layerConfig.state);
        }
      }
    }
  }

  setLayerVisible(id, visible) {
    const layer = this.layers.get(id);
    if (layer) layer.sprite.visible = visible;
  }

  setStateGroup(groupName, state) {
    // Hide all layers in this group, show only the target state
    for (const [id, { config }] of this.layers) {
      if (config.stateGroup === groupName) {
        config.sprite.visible = (config.state === state);
      }
    }
    this.stateGroups.set(groupName, state);
  }

  applyColourGroup(groupName, hexColour) {
    // Convert hex to RGB 0-1 range
    const r = parseInt(hexColour.slice(1, 3), 16) / 255;
    const g = parseInt(hexColour.slice(3, 5), 16) / 255;
    const b = parseInt(hexColour.slice(5, 7), 16) / 255;
    
    for (const [id, { sprite, config }] of this.layers) {
      if (config.colourGroup === groupName) {
        // ColorMatrixFilter for tinting greyscale layers
        const filter = new PIXI.ColorMatrixFilter();
        filter.matrix = [
          r, 0, 0, 0, 0,
          0, g, 0, 0, 0,
          0, 0, b, 0, 0,
          0, 0, 0, 1, 0,
        ];
        sprite.filters = [filter];
      }
    }
  }
}
```

### 5.3 Audio Detection (Voice Activity)

```javascript
class VoiceDetector {
  constructor(layerManager) {
    this.layerManager = layerManager;
    this.threshold = 0.015;       // configurable in settings
    this.releaseDelay = 120;      // ms before switching back to closed
    this.releaseTimer = null;
    this.isTalking = false;
    this.stream = null;
    this.analyser = null;
  }

  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(this.stream);
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    source.connect(this.analyser);
    this.tick();
  }

  tick() {
    const data = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(data);
    
    // RMS volume
    const rms = Math.sqrt(data.reduce((sum, v) => sum + v * v, 0) / data.length);
    
    if (rms > this.threshold) {
      if (!this.isTalking) {
        this.isTalking = true;
        this.layerManager.setStateGroup('mouth', 'talking');
      }
      clearTimeout(this.releaseTimer);
      this.releaseTimer = setTimeout(() => {
        this.isTalking = false;
        this.layerManager.setStateGroup('mouth', 'closed');
      }, this.releaseDelay);
    }
    
    requestAnimationFrame(() => this.tick());
  }

  setThreshold(value) { this.threshold = value; }

  stop() {
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
  }
}
```

### 5.4 Blink Timer

```javascript
class BlinkTimer {
  constructor(layerManager) {
    this.layerManager = layerManager;
    this.running = false;
  }

  start() {
    this.running = true;
    this.scheduleNext();
  }

  scheduleNext() {
    if (!this.running) return;
    // Random interval between 3 and 7 seconds
    const delay = 3000 + Math.random() * 4000;
    setTimeout(() => {
      this.layerManager.setStateGroup('eyes', 'blink');
      // Hold blink for 120ms then reopen
      setTimeout(() => {
        this.layerManager.setStateGroup('eyes', 'open');
        this.scheduleNext();
      }, 120);
    }, delay);
  }

  stop() { this.running = false; }
}
```

### 5.5 Idle Animations

```javascript
class IdleAnimator {
  constructor(root, app) {
    this.root = root;
    this.app = app;
    this.time = 0;
    this.enabled = true;
    this.baseY = root.y;
  }

  start() {
    this.app.ticker.add((delta) => {
      if (!this.enabled) return;
      this.time += delta * 0.01;

      // Breathing — gentle vertical scale oscillation
      this.root.scale.y = 1.0 + Math.sin(this.time * 0.7) * 0.004;

      // Sway — gentle rotation
      this.root.rotation = Math.sin(this.time * 0.4) * 0.006;
    });
  }

  // Call when talking to add bounce
  setTalking(isTalking) {
    this.isTalking = isTalking;
  }
}
```

### 5.6 Redeem Effect System

```javascript
class EffectEngine {
  constructor(layerManager, root, app) {
    this.layerManager = layerManager;
    this.root = root;
    this.app = app;
    this.queue = [];
    this.running = false;
  }

  // Called when Twitch redeem fires
  trigger(effectId, manifest) {
    const effectConfig = manifest.redeemEffects[effectId];
    if (!effectConfig) return;
    this.queue.push(effectConfig);
    if (!this.running) this.processNext();
  }

  processNext() {
    if (this.queue.length === 0) { this.running = false; return; }
    this.running = true;
    const effect = this.queue.shift();
    this.play(effect).then(() => this.processNext());
  }

  play(effect) {
    return new Promise((resolve) => {
      switch (effect.type) {

        case 'shake':
          this.playShake(effect.duration).then(resolve);
          break;

        case 'bounce':
          this.playBounce(effect.duration).then(resolve);
          break;

        case 'spin':
          this.playSpin(effect.duration).then(resolve);
          break;

        case 'layerShow':
          this.layerManager.setLayerVisible(effect.layerId, true);
          setTimeout(() => {
            this.layerManager.setLayerVisible(effect.layerId, false);
            resolve();
          }, effect.duration);
          break;

        case 'mouthState':
          this.layerManager.setStateGroup('mouth', effect.state);
          setTimeout(() => {
            this.layerManager.setStateGroup('mouth', 'closed');
            resolve();
          }, effect.duration);
          break;

        default:
          resolve();
      }
    });
  }

  playShake(duration) {
    return new Promise((resolve) => {
      const originX = this.root.x;
      const originY = this.root.y;
      const intensity = 8;
      const start = Date.now();

      const shake = () => {
        const elapsed = Date.now() - start;
        if (elapsed >= duration) {
          this.root.x = originX;
          this.root.y = originY;
          return resolve();
        }
        this.root.x = originX + (Math.random() - 0.5) * intensity * 2;
        this.root.y = originY + (Math.random() - 0.5) * intensity * 2;
        requestAnimationFrame(shake);
      };
      shake();
    });
  }

  playBounce(duration) {
    return new Promise((resolve) => {
      const originY = this.root.y;
      const peakY = originY - 40;
      const start = Date.now();

      const bounce = () => {
        const elapsed = Date.now() - start;
        const t = elapsed / duration;
        if (t >= 1) {
          this.root.y = originY;
          return resolve();
        }
        // Parabolic arc
        this.root.y = originY + (peakY - originY) * Math.sin(t * Math.PI);
        requestAnimationFrame(bounce);
      };
      bounce();
    });
  }

  playSpin(duration) {
    return new Promise((resolve) => {
      const start = Date.now();

      const spin = () => {
        const elapsed = Date.now() - start;
        const t = elapsed / duration;
        if (t >= 1) {
          this.root.rotation = 0;
          return resolve();
        }
        this.root.rotation = t * Math.PI * 2;
        requestAnimationFrame(spin);
      };
      spin();
    });
  }
}
```

---

## 6. Twitch Integration

### 6.1 OAuth Scopes Required

```
channel:read:redemptions    ← listen for channel point redeems
channel:read:subscriptions  ← future: sub alerts
channel:manage:redemptions  ← optional: refund points on decline
```

### 6.2 EventSub WebSocket

Reuse the Twitch EventSub WebSocket pattern from Polyglot exactly. The subscription type for redeems is:

```javascript
{
  type: 'channel.channel_points_custom_reward_redemption.add',
  version: '1',
  condition: {
    broadcaster_user_id: userId,
    // omit reward_id to catch ALL redeems — filter in app
  },
  transport: {
    method: 'websocket',
    session_id: sessionId
  }
}
```

When a redemption fires, extract:
- `event.reward.id` — the reward's unique ID
- `event.reward.title` — human readable name
- `event.user_name` — who redeemed
- `event.user_input` — what they typed (if the reward requires input)

Pass the reward ID to the EffectEngine via IPC to trigger the bound effect.

### 6.3 Redeem Binding Store

```javascript
// electron-store schema for redeem bindings
{
  redeemBindings: {
    // rewardId → effectId
    "abc123-reward-id": "shake",
    "def456-reward-id": "blush",
    "ghi789-reward-id": "heart_eyes"
  }
}
```

When an EventSub redemption arrives:
1. Look up `event.reward.id` in `redeemBindings`
2. If found, send IPC message `effect:trigger` with the effectId to the model window
3. Model window's EffectEngine processes it

---

## 7. Colour Customisation System

### 7.1 Preset Skin Tones

Provide 8 preset skin tone colours covering a wide range. Users can also open a colour picker for custom values.

```javascript
const SKIN_PRESETS = [
  { name: 'Porcelain',  hex: '#FFE8D6' },
  { name: 'Fair',       hex: '#F5C8A8' },
  { name: 'Light',      hex: '#E8A882' },
  { name: 'Medium',     hex: '#C68642' },
  { name: 'Tan',        hex: '#A0522D' },
  { name: 'Brown',      hex: '#7D4427' },
  { name: 'Deep',       hex: '#4A2912' },
  { name: 'Cool Fair',  hex: '#F0D5C8' },
];

const HAIR_PRESETS = [
  { name: 'Black',      hex: '#1A1A1A' },
  { name: 'Dark Brown', hex: '#3B1F0E' },
  { name: 'Brown',      hex: '#6B3A2A' },
  { name: 'Auburn',     hex: '#922B21' },
  { name: 'Blonde',     hex: '#D4A017' },
  { name: 'Platinum',   hex: '#E8E0D0' },
  { name: 'Silver',     hex: '#C0C0C0' },
  { name: 'Pink',       hex: '#E879A0' },
  { name: 'Blue',       hex: '#4A90D9' },
  { name: 'Purple',     hex: '#8B5CF6' },
  { name: 'Red',        hex: '#DC2626' },
  { name: 'Green',      hex: '#16A34A' },
];
```

### 7.2 Applying Colour via PixiJS ColorMatrixFilter

```javascript
function hexToTintMatrix(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  
  // ColorMatrixFilter matrix — multiplies greyscale luminance by target colour
  return [
    r, 0, 0, 0, 0,
    0, g, 0, 0, 0,
    0, 0, b, 0, 0,
    0, 0, 0, 1, 0,
  ];
}
```

---

## 8. Editor Window UI

### 8.1 Sections

**Header**
- App name "Charm" with tray/minimize controls
- Active character name + folder path
- "Open Model Window" button

**Character tab**
- Skin tone picker — 8 preset swatches + custom colour input
- Hair colour picker — 12 preset swatches + custom colour input
- Outfit selector — thumbnail grid of available outfit folders
- Layer visibility toggles — show/hide any layer for quick customisation

**Redeems tab**
- List of the streamer's Channel Point rewards (fetched from Twitch API)
- Each reward shows title, cost, an effect dropdown, and a Test button
- Effect dropdown options: None, Shake, Bounce, Spin, Blush, Sparkles, Heart Eyes, Scream, (any custom effects from vsprite.json)
- Test button fires the effect immediately in the model window without a real redeem

**Audio tab**
- Microphone selector — dropdown of available input devices
- Threshold slider — with live waveform preview showing current volume vs threshold line
- Release delay slider — 50ms to 500ms, default 120ms
- Test button — shows mouth switching in model window while you make noise

**Settings tab**
- Twitch — connect/disconnect OAuth, connected account display
- Character folder — path selector, open in Explorer button
- Window size — width/height inputs (applied to model window)
- Always on top toggle
- OBS setup instructions — "Add Window Capture, select Charm model window, enable Allow Transparency"
- Reset to defaults

### 8.2 Editor Window IPC

```javascript
// preload-editor.js — exposed via contextBridge

window.vsprite = {
  // Character
  loadManifest: (path) => ipcRenderer.invoke('manifest:load', path),
  setColour: (group, hex) => ipcRenderer.invoke('colour:set', { group, hex }),
  setLayerVisible: (id, visible) => ipcRenderer.invoke('layer:visible', { id, visible }),
  
  // Redeems
  fetchRewards: () => ipcRenderer.invoke('twitch:rewards'),
  bindRedeem: (rewardId, effectId) => ipcRenderer.invoke('redeem:bind', { rewardId, effectId }),
  testEffect: (effectId) => ipcRenderer.invoke('effect:test', effectId),
  
  // Audio
  setThreshold: (value) => ipcRenderer.invoke('audio:threshold', value),
  getMicrophones: () => ipcRenderer.invoke('audio:devices'),
  
  // Auth
  connectTwitch: () => ipcRenderer.invoke('twitch:auth'),
  disconnectTwitch: () => ipcRenderer.invoke('twitch:disconnect'),
  onAuthState: (cb) => ipcRenderer.on('auth:state', (e, state) => cb(state)),
  
  // Model window
  openModelWindow: () => ipcRenderer.invoke('window:model:open'),
  
  // Asset watching
  onAssetChange: (cb) => ipcRenderer.on('assets:changed', (e, data) => cb(data)),
}
```

---

## 9. Model Window Configuration

### 9.1 Electron Window Settings

```javascript
// main.js — model window
const modelWindow = new BrowserWindow({
  width: 800,
  height: 800,
  transparent: true,
  frame: false,
  alwaysOnTop: true,
  skipTaskbar: true,
  resizable: true,
  hasShadow: false,
  webPreferences: {
    preload: path.join(__dirname, 'preload-model.js'),
    nodeIntegration: false,
    contextIsolation: true,
  }
});

// Make window click-through when not in editor mode
// Streamer can toggle this from tray icon
modelWindow.setIgnoreMouseEvents(true, { forward: true });
```

### 9.2 Click-Through Toggle

The model window must be click-through during streaming so it doesn't block interaction with other windows. A tray menu item toggles this:

```javascript
// Tray menu item:
{
  label: 'Model Click-Through',
  type: 'checkbox',
  checked: true,
  click: (item) => {
    modelWindow.setIgnoreMouseEvents(item.checked, { forward: true });
  }
}
```

---

## 10. Asset Folder Watcher

### 10.1 chokidar Setup

```javascript
// assetWatcher.js
import chokidar from 'chokidar';

export function watchCharacterFolder(folderPath, onChange) {
  const watcher = chokidar.watch(folderPath, {
    ignored: /(^|[\/\\])\../,  // ignore dotfiles
    persistent: true,
    ignoreInitial: true,
  });

  watcher
    .on('add',    path => onChange({ type: 'add',    path }))
    .on('change', path => onChange({ type: 'change', path }))
    .on('unlink', path => onChange({ type: 'remove', path }));

  return watcher;
}
```

When a PNG changes in the character folder, the model window reloads that specific texture without restarting the whole engine — enabling live asset editing.

---

## 11. electron-store Schema

```javascript
{
  // Twitch
  twitchAccessToken:    string,    // encrypted via safeStorage
  twitchTokenExpiry:    number,    // unix timestamp
  twitchUserId:         string,
  twitchDisplayName:    string,
  
  // Character
  characterFolder:      string,    // absolute path to active character folder
  
  // Colours
  colours: {
    skin:     string,              // hex e.g. '#E8A882'
    hair:     string,              // hex
    outfit:   string,              // hex
  },
  
  // Layer visibility overrides (id → boolean)
  layerVisibility: {},
  
  // Redeem bindings (rewardId → effectId)
  redeemBindings: {},
  
  // Audio
  microphoneDeviceId:   string,
  voiceThreshold:       number,    // default: 0.015
  releaseDelay:         number,    // ms, default: 120
  
  // Model window
  modelWindowBounds: {
    x: number, y: number,
    width: number, height: number  // default: 800x800
  },
  clickThrough:         boolean,   // default: true
  
  // Editor window
  editorWindowBounds: {
    x: number, y: number,
    width: number, height: number
  }
}
```

---

## 12. Build & Distribution

### 12.1 Dependencies

```
npm install pixi.js@7 chokidar electron-store
npm install -D electron electron-builder
```

### 12.2 electron-builder Config

```yaml
appId: com.toybox.vsprite
productName: V-Sprite
win:
  target: nsis
  icon: assets/app/icon.ico
mac:
  target: dmg
  icon: assets/app/icon.icns
  category: public.app-category.utilities
nsis:
  oneClick: true
  perMachine: false
extraResources:
  - from: characters/
    to: characters/
    filter: ['**/*']
```

### 12.3 Distribution

| Channel | Notes |
|---------|-------|
| Gumroad | Pay-once $15–25. Bundle with Doddle + Polyglot. |
| Itch.io | Strong discoverability for VTuber tools |
| Toybox bundle | All three apps at reduced price |

---

## 13. MVP Scope

### 13.1 MVP (v1.0) — Include

- [ ] Model window — transparent, always-on-top, click-through
- [ ] PixiJS layer engine loading character from folder + vsprite.json
- [ ] Voice detection — mouth state switching via Web Audio API
- [ ] Blink timer — random interval auto-blink
- [ ] Idle animations — breathing scale, gentle sway
- [ ] Colour tinting — skin and hair colour via ColorMatrixFilter
- [ ] 8 skin tone presets + custom picker
- [ ] 12 hair colour presets + custom picker
- [ ] Twitch OAuth + EventSub redeem listening
- [ ] 5 built-in effects: shake, bounce, spin, blush, sparkles
- [ ] Redeem binding — assign reward ID to effect in editor
- [ ] Test effect button in editor
- [ ] Asset folder watcher — hot-reload textures on file change
- [ ] Editor window — character, redeems, audio, settings tabs
- [ ] electron-store persistence of all settings
- [ ] Tray icon with click-through toggle and open editor
- [ ] Bundled default character (your drawn assets)
- [ ] Windows build

### 13.2 Post-MVP (v1.x)

- [ ] macOS build
- [ ] Outfit switcher (multiple outfit sets)
- [ ] Sound effects on redeems (play audio file from effects folder)
- [ ] Custom effect duration per binding
- [ ] Effect chaining (sequence of effects in order)
- [ ] Expression presets (save/load full face state combinations)
- [ ] More effects: float, rainbow tint, flip horizontal
- [ ] Multiple character slots (switch between characters)
- [ ] OBS browser source mode (HTTP server serving the model window)

### 13.3 Future (v2+)

- [ ] Community asset marketplace
- [ ] Animated PNGs (APNG support via pixi.js APNG plugin)
- [ ] Accessory slots (hats, glasses — toggle from redeems)
- [ ] Sub/follow/raid reactive states
- [ ] Per-redeem custom audio
- [ ] Export model as OBS scene JSON

---

## 14. Build Order for Copilot

Work in this exact sequence — each step is independently testable before moving on:

1. **Electron skeleton** — two windows (model + editor), tray icon, IPC bridge via contextBridge
2. **PixiJS model window** — load one PNG, display it centered on transparent background, confirm OBS capture works
3. **Layer manager** — load vsprite.json, render all layers in z-order, confirm stacking is correct
4. **Colour tinting** — apply ColorMatrixFilter to one greyscale layer, confirm skin tone changes visually
5. **Audio detection** — Web Audio API mic input, log RMS to console, confirm threshold detection
6. **Mouth state switching** — wire audio detection to setStateGroup('mouth', ...), confirm swap
7. **Blink timer** — random interval, setStateGroup('eyes', 'blink') then back to 'open'
8. **Idle animations** — PixiJS ticker breathing and sway on root container
9. **Effect engine** — implement shake first, test by calling trigger() from console
10. **Twitch EventSub** — copy from Polyglot, confirm redemption events log to console
11. **Redeem binding** — wire EventSub event to effect engine via stored binding
12. **Editor UI** — colour pickers, redeem binding dropdowns, test effect buttons
13. **Asset watcher** — chokidar watching character folder, hot-reload on PNG change
14. **Polish** — tray menu, window persistence, OBS instructions screen

---

## 15. Copilot Prompt Templates

### Starting prompt:
```
I'm building Charm, a PNGTuber desktop app using Electron and PixiJS. 
I want to start with Step 1: the Electron skeleton.

Create main.js that:
- Creates two BrowserWindows: 
  (1) modelWindow — 800x800, transparent, frameless, alwaysOnTop: true, 
      skipTaskbar: true, setIgnoreMouseEvents(true, {forward: true})
  (2) editorWindow — 1000x700, normal window, standard chrome
- Creates a system tray icon with context menu items:
    "Open Editor" — shows editorWindow
    "Toggle Click-Through" — checkbox, toggles modelWindow.setIgnoreMouseEvents
    "Quit" — app.quit()
- Sets up contextBridge in preload-model.js and preload-editor.js 
  exposing window.vsprite with placeholder methods
- Uses electron-store for config with the schema defined in the spec
- All sensitive values (Twitch token) encrypted via safeStorage

Constraints:
- Node.js only in main process, no browser APIs
- contextBridge only — never expose ipcRenderer directly
- Use ES modules throughout (type: module in package.json)
```

### Constraints to include in every subsequent prompt:
```
- This is an Electron app. Main process = Node.js. Renderer = browser context.
- All IPC goes through contextBridge in preload files — never raw ipcRenderer
- PixiJS runs in the renderer (model window) only — never import it in main
- Use window.vsprite.* for all renderer→main communication
- electron-store is main-process only — never access it from renderer directly
- Twitch tokens stored encrypted via Electron safeStorage
- ES modules throughout — use import/export, not require/module.exports
```

---

*Charm — Design Specification v1.0 | Part of the Toybox Collection*

# V-Sprite — PNGTuber Electron Engine

A lightweight, user-friendly desktop application that renders layered PNG characters with real-time voice detection, Twitch integration, and visual effects.

## Features

✅ **Layer-based Character Rendering** — PixiJS v7 renders all layers in correct z-order
✅ **Voice Detection** — Web Audio API detects talking and controls mouth animations
✅ **Auto-Blinking** — Random interval blinking with 120ms blink duration
✅ **Idle Animations** — Gentle breathing and swaying when idle
✅ **Colour Customization** — Real-time skin tone and hair colour tinting
✅ **Visual Effects** — Shake, bounce, spin, blush, sparkles animations
✅ **Asset Hot-Reloading** — Edit PNGs and see changes instantly
✅ **Transparent Overlay** — Always-on-top, click-through window for streaming
✅ **Professional Editor UI** — Settings for audio, colours, effects

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Organize Your Assets
```bash
npm run setup
```
This will automatically copy your PNGs from `tuber assets/` to the correct folder structure. If you prefer manual setup, see [Asset Organization](#asset-organization) below.

### 3. Run the Application
```bash
npm start
```

The app will launch with:
- **Model Window** — Transparent overlay showing your character (appears as "V-Sprite Model" in window list)
- **Editor Window** — Settings and customization controls

## Asset Organization

Your PNGs should be organized like this:

```
V-Sprite/
├── characters/default/
│   ├── vsprite.json           (character manifest)
│   └── layers/
│       ├── body/
│       │   ├── Body_base.png
│       │   └── Body_outline.png
│       ├── face/
│       │   ├── Face_base.png
│       │   ├── Face_outline.png
│       │   ├── Eyes_open.png
│       │   ├── Eyes_closed.png
│       │   ├── Mouth_closed.png
│       │   └── Mouth_open.png
│       ├── hair/
│       │   ├── Hair_base.png
│       │   └── Hair_outline.png
│       └── effects/
│           └── (optional: blush.png, sparkles.png, heart_eyes.png)
```

**Greyscale Layers (get tinted at runtime):**
- Body_base.png, Face_base.png, Hair_base.png — use mid-grey tones

**Outline Layers (black only):**
- Body_outline.png, Face_outline.png, Hair_outline.png

**Expression Layers:**
- Eyes_open.png, Eyes_closed.png (drawn in full color)
- Mouth_closed.png, Mouth_open.png (drawn in full color)

## Testing the Application

### Basic Test
1. **Model Window** should appear as a transparent overlay
2. **Character** should render with all layers visible
3. Try **clicking a skin tone** in the Character tab — watch the model update in real-time

### Audio Detection Test
1. Go to **Audio** tab in editor
2. Click **"Test Audio"**
3. Make noise (talk, laugh) into your microphone
4. Watch the character's **mouth open when you speak**
5. Mouth closes 120ms after you stop talking

### Animation Test
1. Observe **gentle breathing** animation (continuous scale oscillation)
2. Observe **gentle sway** animation (continuous rotation)
3. Watch for **random blinks** every 3-7 seconds

### Effect Test (Redeems Tab)
1. Click **"Test"** button next to any effect
2. Watch the character execute the animation:
   - **Shake** — rapid vibration
   - **Bounce** — big vertical bounce
   - **Spin** — full rotation
   - **Blush** — shows blush overlay (if PNG provided)
   - **Sparkles** — sparkle overlay (if PNG provided)

### Colour Customization Test
1. **Skin Tone** — click different presets, see face/body change
2. **Hair Colour** — click different presets, see hair change
3. **Outfit Colour** — for future use
4. **Custom Picker** — use colour inputs for any colour

## Editor Tabs

### Character
- Skin tone presets (8 colours)
- Hair colour presets (12 colours)
- Outfit colour presets (8 colours)
- Custom colour pickers for each

### Redeems
- Shows available effects with Test buttons
- (Twitch integration coming soon)

### Audio
- Microphone selector (placeholder)
- Voice threshold slider (0.001 - 0.1, default 0.015)
- Release delay slider (50ms - 500ms, default 120ms)
- Test Audio button

### Settings
- Twitch connection (coming soon)
- Character folder selector
- Model window size controls
- Always-on-top toggle
- OBS setup instructions
- Reset to defaults button

## Troubleshooting

### Character Not Appearing
- Check that PNG files are in `characters/default/layers/{category}/`
- Verify filenames match exactly (case-sensitive on macOS/Linux)
- Check browser console for errors (F12)
- Try `npm run setup` again

### Audio Not Detecting
- Check microphone permissions in system settings
- Try lowering the threshold slider in Audio tab
- Ensure microphone is working (test in system settings first)

### Colours Not Changing
- Try refreshing the model window (close and reopen)
- Ensure you're not in click-through mode while adjusting

### Assets Not Reloading
- Edit the PNG file in place (replace it)
- Wait a moment for file system to detect change
- Check console for reload confirmation

## Development

### File Structure
```
V-Sprite/
├── main.js                      (Electron main process)
├── preload-model.js             (contextBridge for model)
├── preload-editor.js            (contextBridge for editor)
├── src/
│   ├── model/
│   │   ├── model.html
│   │   ├── model.js             (PixiJS initialization)
│   │   ├── model.css
│   │   ├── LayerManager.js      (sprite/layer management)
│   │   ├── VoiceDetector.js     (Web Audio API)
│   │   ├── BlinkTimer.js        (auto-blink logic)
│   │   ├── IdleAnimator.js      (breathing/sway)
│   │   └── EffectEngine.js      (shake/bounce/spin)
│   ├── editor/
│   │   ├── editor.html
│   │   ├── editor.js            (UI logic)
│   │   └── editor.css           (styling)
│   └── shared/
├── services/
│   ├── twitch.js                (EventSub WebSocket - coming soon)
│   └── assetWatcher.js          (hot-reload watcher)
├── characters/
│   └── default/
│       ├── vsprite.json         (character manifest)
│       └── layers/              (PNG assets)
├── assets/
│   └── app/                     (app icon)
└── package.json
```

### Console Testing (DevTools)
When running in dev mode (`npm run dev`), both windows have DevTools open. In the **Model window console**, you can:

```javascript
// Test effects
window.vsprite._internals.testEffect('shake');
window.vsprite._internals.testEffect('bounce');
window.vsprite._internals.testEffect('spin');

// Change states
window.vsprite._internals.setStateGroup('eyes', 'blink');
window.vsprite._internals.setStateGroup('mouth', 'talking');

// Change colours
window.vsprite._internals.layerManager.applyColourGroup('skin', '#FF0000');
```

## Next Steps (Post-MVP)

- [ ] Twitch OAuth and EventSub integration
- [ ] Sound effects on redeems
- [ ] Multiple character slots
- [ ] Outfit switcher
- [ ] More effects (float, rainbow, flip)
- [ ] Custom effect durations per binding
- [ ] Expression presets

## License

MIT


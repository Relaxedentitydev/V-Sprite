# V-Sprite — Quick Start Guide

## Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Organize Assets
You have two options:

**Option A: Use the setup script (recommended)**
```bash
node setup-assets.js
```
This script will automatically copy your PNGs from `tuber assets/` into the correct folder structure.

**Option B: Manual Organization**
Copy your PNGs to these locations:
```
characters/default/layers/
├── body/
│   ├── Body_base.png
│   └── Body_outline.png
├── face/
│   ├── Face_base.png
│   ├── Face_outline.png
│   ├── Eyes_open.png
│   ├── Eyes_closed.png
│   ├── Mouth_closed.png
│   └── Mouth_open.png
└── hair/
    ├── Hair_base.png
    └── Hair_outline.png
```

### 3. Run the App
```bash
npm start
```

## Testing Your Setup

### Model Window
- The model window should appear as a transparent overlay on top of other windows
- Your character should render with all layers visible

### Editor Window
- Click "Character" tab to see colour presets
- Try clicking a skin tone preset — watch the model window update
- Try different hair colours
- Go to "Redeems" tab and click "Test" on any effect to see animations

### Audio Detection
- Go to "Audio" tab
- Click "Test Audio" button
- Make noise (talk, laugh, etc.)
- Watch the character's mouth open when you make sound above the threshold
- Mouth closes after 120ms of silence

### Animations
- Character should gently breathe (scale oscillation)
- Character should sway slightly (rotation)
- Character should blink randomly every 3-7 seconds

## Troubleshooting

### "Failed to load texture"
- Ensure PNG files are in the correct folders
- Verify filenames match exactly (case-sensitive)
- Try running `node setup-assets.js` again

### Model window not appearing
- Check if it opened behind other windows (click tray icon)
- Try clicking "Open Model Window" in the editor
- Check browser console for errors (DevTools in both windows when in dev mode)

### Colour changes not working
- Make sure you're in the Model window renderer context
- Refresh the model window
- Try a different colour preset

### Audio not detecting
- Check microphone permissions in system settings
- Try adjusting the threshold slider (make it lower)
- Ensure the microphone is enabled and working

## Console Testing (Advanced)

When DevTools is open, you can test directly in the model window console:

```javascript
// Test effects
window.vsprite._internals.testEffect('shake');
window.vsprite._internals.testEffect('bounce');
window.vsprite._internals.testEffect('spin');

// Test state changes
window.vsprite._internals.setStateGroup('eyes', 'blink');
window.vsprite._internals.setStateGroup('eyes', 'open');
window.vsprite._internals.setStateGroup('mouth', 'talking');
window.vsprite._internals.setStateGroup('mouth', 'closed');

// Test colour tinting
window.vsprite._internals.layerManager.applyColourGroup('skin', '#FFE8D6');
window.vsprite._internals.layerManager.applyColourGroup('hair', '#DC2626');
```

## Next Steps After Testing

Once everything is working:
1. Custom mouth_scream.png can be added to effects
2. Blush and sparkles effects need PNG assets
3. Twitch integration (OAuth) can be enabled
4. Sound effects can be added to redeems

## Feedback

If something isn't working:
- Check the browser console for errors (F12)
- Verify asset file paths and names
- Try resizing or moving the model window
- Restart the app if needed

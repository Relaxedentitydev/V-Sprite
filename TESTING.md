# V-Sprite Testing Guide

Complete testing instructions for verifying all functionality before deployment.

## Pre-Test Checklist

- [ ] Assets organized in `characters/default/layers/`
- [ ] All 10 PNG files present
- [ ] `npm install` completed successfully
- [ ] No errors in `npm start`

## Test 1: Startup

**Expected:** Both windows appear, model window is transparent overlay

```bash
npm start
```

**Verify:**
- [ ] Model window appears as borderless, transparent overlay
- [ ] Editor window appears with V-Sprite title and tabs
- [ ] Model window title bar not visible
- [ ] Editor window is standard window with chrome
- [ ] Both windows can be moved independently

**If failed:**
- Check console: F12 in both windows
- Verify Electron is installed: `npm list electron`

---

## Test 2: Character Rendering

**Expected:** All character layers render in correct z-order

**In Editor:**
1. Go to Character tab
2. Observe the model window

**Verify:**
- [ ] Character is visible on transparent background
- [ ] All layers visible (body, face, hair, eyes, mouth)
- [ ] Layers are properly layered (no z-fighting)
- [ ] Character is centered
- [ ] OBS source capture works (if you have OBS open)

**If failed:**
- Check console for texture load errors
- Verify PNG files exist in correct folders
- Check file names match exactly (case-sensitive)

---

## Test 3: Colour Customization

**Expected:** Skin tone presets update character in real-time

**In Editor > Character tab:**
1. Click "Porcelain" skin tone preset
2. Observe character's skin color
3. Click "Deep" skin tone
4. Observe character's skin changes to darker

**Verify:**
- [ ] Skin color changes when clicking presets
- [ ] Change is visible immediately in model window
- [ ] All 8 skin presets work
- [ ] Custom colour picker works
- [ ] Hair colour presets work (12 colours)

**If failed:**
- Check if model window updated (may need to click back to editor first)
- Verify ColorMatrixFilter is being applied
- Check browser console for errors

---

## Test 4: Audio Detection

**Requirements:** Microphone connected and enabled

**In Editor > Audio tab:**
1. Verify "Threshold" slider exists
2. Click "Test Audio" button
3. Make noise into microphone (talk, laugh, whistle)
4. Look at model window

**Verify:**
- [ ] Mouth stays closed when silent
- [ ] Mouth opens (switches to mouth_open.png) when making noise
- [ ] Mouth closes again after ~120ms of silence
- [ ] Threshold slider can be adjusted (0.001 - 0.1)
- [ ] Lower threshold = more sensitive
- [ ] Higher threshold = less sensitive

**If failed:**
- Check microphone permissions (System Preferences > Security & Privacy)
- Verify microphone is selected in audio settings
- Check console: `getUserMedia` errors?
- Try adjusting threshold value

---

## Test 5: Auto-Blinking

**Expected:** Eyes blink automatically every 3-7 seconds

**Setup:**
1. Open model window
2. Watch for 20 seconds

**Verify:**
- [ ] Eyes blink randomly (not on fixed schedule)
- [ ] Blink is quick (~120ms)
- [ ] Eyes reopen after blink
- [ ] Blinking happens 2-3 times in 20 seconds

**If failed:**
- Check if Eyes_closed.png is loading (console)
- Verify stateGroup "eyes" configuration
- Check if blink timer started

---

## Test 6: Idle Animations

**Expected:** Character has subtle idle animations

**Setup:**
1. Open model window
2. Watch for 10 seconds (no interaction)

**Verify:**
- [ ] Character gently breathes (vertical scale oscillation)
- [ ] Character gently sways (rotation)
- [ ] Animations are smooth and continuous
- [ ] Breathing is ~2800ms cycle
- [ ] Sway is ~4000ms cycle

**If failed:**
- Check if IdleAnimator.start() was called
- Verify PixiJS ticker is running
- Check console for animation errors

---

## Test 7: Visual Effects

**In Editor > Redeems tab:**
1. Observe effect test buttons
2. Click each button and watch model window

**Verify each effect:**

**[ ] Shake:**
- Character vibrates rapidly for ~800ms
- Returns to center position

**[ ] Bounce:**
- Character bounces upward then falls back down
- Takes ~600ms
- Smooth parabolic arc

**[ ] Spin:**
- Character rotates 360° 
- Takes ~500ms
- Returns to normal rotation

**[ ] Blush, Sparkles, Heart Eyes:**
- If PNG files are provided, they show up
- If not, they gracefully skip (check console)

**If failed:**
- Check if effect PNG files exist (optional)
- Verify effect configurations in vsprite.json
- Check console for effect errors

---

## Test 8: Colour Presets

**Expected:** All colour presets are visible and clickable

**In Editor > Character tab:**

**Verify:**
- [ ] 8 skin tone presets visible (coloured squares)
- [ ] Presets have hover effects
- [ ] Clicking preset updates character
- [ ] Active preset shows highlight/border
- [ ] 12 hair colour presets visible
- [ ] 8 outfit colour presets visible
- [ ] Custom colour picker inputs work

**If failed:**
- Check editor.js rendering code
- Verify CSS is loaded
- Check browser console for JS errors

---

## Test 9: Settings Tab

**In Editor > Settings tab:**

**Verify:**
- [ ] "Connect Twitch" button visible (placeholder)
- [ ] Character folder selector visible
- [ ] Window size inputs (width/height)
- [ ] "Always on Top" toggle
- [ ] OBS instructions visible
- [ ] "Reset to Defaults" button

**Click Reset:**
- [ ] Colours reset to defaults
- [ ] Character appearance returns to default state

**If failed:**
- Check if elements are in HTML
- Verify CSS display properties

---

## Test 10: Asset Hot-Reloading

**Expected:** Editing a PNG reloads it live

**Setup:**
1. Note which character part to edit (e.g., Eyes_open.png)
2. Have model window open
3. Edit the PNG file in your image editor
4. Save it back to the same location

**Verify:**
- [ ] Model window shows updated PNG automatically
- [ ] No need to restart app
- [ ] Check console for "Reloaded texture" message

**If failed:**
- Verify PNG is saved (not just previewed)
- Check file watcher permissions
- Verify chokidar is watching correct folder

---

## Test 11: Window Management

**Expected:** Windows persist state and handle interactions

**Verify:**
- [ ] Move model window, close editor, reopen — model position remembered
- [ ] Resize model window — size remembered
- [ ] Click tray icon — shows/hides editor window
- [ ] Tray menu has "Model Click-Through" option
- [ ] Toggle click-through — model window can/cannot be clicked

**If failed:**
- Check electron-store persistence
- Verify window bounds are being saved
- Check tray icon functionality

---

## Test 12: Mouth States

**In model window console (F12):**
```javascript
window.vsprite._internals.setStateGroup('mouth', 'talking');
// Verify mouth_open.png shows
window.vsprite._internals.setStateGroup('mouth', 'closed');
// Verify mouth_closed.png shows
window.vsprite._internals.setStateGroup('mouth', 'scream');
// Verify mouth_scream.png shows (if available)
```

**Verify:**
- [ ] Each state switches the correct layer
- [ ] Only one mouth visible at a time

---

## Test 13: Stress Test

**Expected:** App handles rapid interactions smoothly

1. **Rapid colour changes** — click skin tone presets quickly
2. **Effect spam** — click multiple effect test buttons rapidly
3. **Audio detection** — make rapid noise patterns
4. **Resize window** — drag window corners repeatedly

**Verify:**
- [ ] No crashes
- [ ] No lag (maintains 60fps visually)
- [ ] Effects queue properly (don't overlap)
- [ ] No memory leaks (memory usage stable)

**If failed:**
- Check console for errors
- Profile performance with DevTools
- Look for unmanaged event listeners

---

## Test 14: Error Handling

**Intentionally test failure modes:**

1. **Missing PNG:**
   - Delete one PNG file
   - Restart app
   - Verify app still loads other layers
   - Check console for warning message

2. **Invalid manifest:**
   - Break vsprite.json
   - Restart app
   - Verify graceful error message

3. **Microphone denied:**
   - Deny microphone permission
   - Restart app
   - Verify audio detection gracefully fails

**Verify:**
- [ ] App doesn't crash on missing assets
- [ ] Error messages are helpful
- [ ] App remains functional after errors

---

## Performance Benchmark

**Expected:** Smooth 60fps rendering

**Setup:**
1. Open DevTools (F12) in model window
2. Go to Performance tab
3. Record 10 seconds of normal use

**Verify:**
- [ ] Frame rate steady at 60fps
- [ ] No dropped frames
- [ ] CPU usage under 20%
- [ ] Memory stable (no leaks)
- [ ] Paint times under 16ms

---

## Final Checklist

- [ ] All 14 tests passed
- [ ] No console errors or warnings
- [ ] Windows position/size persisted
- [ ] Character renders correctly
- [ ] Audio detection works
- [ ] Animations smooth
- [ ] Effects work
- [ ] Colours customizable
- [ ] Asset hot-reload works
- [ ] Error handling graceful
- [ ] Performance acceptable

---

## Sign Off

Once all tests pass:

```bash
npm run build
```

This will generate a distributable build:
- Windows: V-Sprite Setup.exe
- macOS: V-Sprite.dmg

Ready for distribution! 🎉

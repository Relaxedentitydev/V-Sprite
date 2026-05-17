# START HERE 👈

Your V-Sprite application is fully built and ready to test!

## The Next 3 Steps

### Step 1: Open Terminal and Navigate to V-Sprite

```bash
cd /Users/relaxed_entity/Documents/Documents\ -\ Lakshman\'s\ Mac\ mini/Projects/V-Sprite
```

Or just drag the V-Sprite folder into Terminal after typing `cd `.

### Step 2: Organize Your Assets

```bash
npm run setup
```

This automatically copies your 10 PNG files from `tuber assets/` to the correct locations:
- body/Body_base.png
- body/Body_outline.png
- face/Face_base.png, Face_outline.png, Eyes_open.png, Eyes_closed.png, Mouth_closed.png, Mouth_open.png
- hair/Hair_base.png, Hair_outline.png

You should see ✓ confirmations for each file copied.

### Step 3: Install Dependencies & Launch

```bash
npm install
```

Wait for this to complete (1-2 minutes). Then:

```bash
npm start
```

## What You'll See

Two windows should appear:

1. **Model Window** — Transparent overlay showing your character
   - All your PNG layers rendered correctly
   - Should look like your character!

2. **Editor Window** — Settings panel with 4 tabs
   - Click different skin tones and watch the character change
   - Go to Audio tab and speak into mic — mouth should open!
   - Go to Redeems tab and click effect test buttons

## Quick Verification (5 minutes)

Once running, verify:

✅ **Character appears** on transparent background
✅ **Click skin tone** in Character tab → see colour change
✅ **Speak into mic** → mouth opens in model window  
✅ **Click "Test"** on Shake effect → character shakes
✅ **Watch 10 seconds** → see breathing and sway animations
✅ **Watch 30 seconds** → see random blinking

If all 6 things work = **Success!** 🎉

## If Something Goes Wrong

1. **Check the console** — Press F12 in both windows
2. **Look for red errors**
3. **See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** for solutions

## Full Testing

Once basic verification works, see [TESTING.md](./TESTING.md) for comprehensive 14-point test procedures.

## What's Inside

- ✅ Electron application (two windows)
- ✅ PixiJS rendering engine (all layers, 60fps)
- ✅ Voice detection (Web Audio API)
- ✅ Auto-blinking, breathing, swaying animations
- ✅ Visual effects (shake, bounce, spin)
- ✅ Real-time colour tinting
- ✅ Hot reload (edit PNG, see change instantly)
- ✅ Professional editor UI

## Ready?

Run these 3 commands:

```bash
npm run setup
npm install
npm start
```

Then follow the Quick Verification steps above. 

**Let me know when you've tested it!** 🚀

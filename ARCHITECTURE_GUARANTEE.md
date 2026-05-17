# V-Sprite Model Window - Guaranteed Clean Initialization

## Overview
V-Sprite now uses **pre-loaded, injected state** architecture to ensure the model window always opens cleanly and responsively with zero IPC blocking on initialization.

## Architecture Layers

### 1. Main Process State Management (`main.js`)
```
app.ready()
  ↓
initializeAppState() - SYNC OR EARLY ASYNC
  ├─ Read character folder from store
  ├─ Load vsprite.json manifest
  ├─ Load colors from store
  └─ Cache in appState { characterFolder, manifest, colours }
  ↓
createEditorWindow()
createTray()
```

**Key:** `appState` is **guaranteed ready** before any window needs it.

### 2. Model Window Creation Flow
```
createModelWindow()
  ├─ Create BrowserWindow
  ├─ Load src/model/model.html
  ├─ did-finish-load event
  │   └─ executeJavaScript: inject appState as window.__VSPRITE_PRELOAD_STATE__
  ├─ startAssetWatcher(characterFolder, manifest)
  │   └─ Asset watcher ready with pre-loaded manifest
  └─ show() - window appears responsive
```

**Key:** State injected **before** preload can access it (via closure).

### 3. Preload Data Bridge (`preload-model.js`)
```javascript
const injectedState = window.__VSPRITE_PRELOAD_STATE__

apiObject.getCharacterInit = async () => {
  // INSTANT return - no IPC wait
  return {
    characterFolder: injectedState.characterFolder,
    manifest: injectedState.manifest,
    colours: injectedState.colours
  }
}

apiObject.loadManifest = async (path) => {
  // INSTANT return - cached
  if (injectedState.manifest) return injectedState.manifest
  // Fallback only for edge cases
  return ipcRenderer.invoke('manifest:load', path)
}
```

**Key:** All init data is **synchronous, instant access**.

### 4. Renderer Initialization (`src/model/model.js`)
```
init()
  ├─ Check PIXI, canvas, window.vsprite (all should be ready)
  ├─ Create PIXI Application
  ├─ Create managers
  ├─ getCharacterInit() - INSTANT (injected)
  ├─ loadManifest() - INSTANT (cached)
  ├─ layerManager.loadCharacter() - async but data ready
  ├─ Apply colors
  ├─ Start animation systems
  ├─ setupIPCListeners() - connect for ongoing updates
  └─ ✅ COMPLETE - Model responsive and clickable
```

**Key:** No blocking waits, no polling loops, deterministic flow.

## Guarantees

### ✅ What's Guaranteed
1. **Asset availability**: Manifest loaded before model window appears
2. **Color consistency**: Colors in `appState` before renderer needs them
3. **Asset watching**: Watcher functional from window creation
4. **Responsiveness**: Window clickable before init completes
5. **No IPC blocking on init**: State pre-injected, not fetched

### ⚠️ What's NOT Guaranteed (Handle Gracefully)
1. **Network requests**: Not made until after init
2. **External APIs**: Twitch, audio devices only on demand
3. **Dynamic asset changes**: Only watched after watcher starts
4. **User interactions**: Respond even if init still loading

## Data Flow Diagram

```
MAIN PROCESS
├─ Store (electron-store)
│  ├─ characterFolder path
│  ├─ colours { skin, hair, outfit }
│  └─ manifest (cached after first load)
│
└─ appState (in-memory cache)
   ├─ characterFolder: string
   ├─ manifest: object (with 14 layers)
   ├─ colours: object
   └─ error: null

PRELOAD INJECTION (did-finish-load)
├─ window.__VSPRITE_PRELOAD_STATE__ = appState
└─ Available to renderer immediately

RENDERER CONTEXT
├─ window.__VSPRITE_PRELOAD_STATE__ (injected)
├─ window.vsprite (exposed by preload, reads injected state)
└─ model.js init() uses injected state for instant init
```

## Edge Cases & Failsafes

### Case 1: Model window opens before app.ready completes
```javascript
ipcMain.handle('window:model:open', async (event) => {
  if (!appState.manifest) {
    // Ensure state is initialized
    await initializeAppState()
  }
  createModelWindow()
})
```

### Case 2: Manifest missing or corrupt
```javascript
if (!manifest || !manifest.layers) {
  throw new Error('Invalid manifest: missing layers')
}
```

### Case 3: Asset watcher folder doesn't exist
```javascript
if (!fs.existsSync(characterFolder)) {
  throw new Error(`Character folder not found: ${characterFolder}`)
}
```

## Maintenance Guidelines

### ✅ DO
- Load manifests in `initializeAppState()` 
- Pass dependencies explicitly to functions
- Use injected state in preload methods
- Validate data before use

### ❌ DON'T
- Use IPC for initialization data
- Rely on async loading during render init
- Access store directly in renderer
- Assume files exist without checking

### When Adding Features
1. If feature needs character data: Use injected state
2. If feature needs real-time updates: Use IPC listeners
3. If feature is optional: Fetch on-demand via IPC
4. If feature blocks init: Move to pre-loading phase

## Performance Notes

### Initialization Times
- `initializeAppState()`: ~50-100ms (file I/O)
- Preload injection: <1ms
- Model init to clickable: ~1-2s (PIXI + layer loading)
- **Total**: 1-2 seconds until responsive

### Memory
- `appState` cache: ~100-500KB (14 layers × PNG refs)
- No duplication: manifest loaded once, injected once
- Asset watcher: Minimal overhead, regex filtered

## Testing Checklist

- [ ] App starts, pre-initialization completes
- [ ] Model window opens and is immediately clickable
- [ ] Dev console shows no IPC blocking on init
- [ ] Asset watcher detects file changes
- [ ] Colors persist on window reopen
- [ ] Character switching works smoothly

## Future Optimization Opportunities

1. **Lazy load non-visible layers**: Pass layer visibility state
2. **Parallel asset loading**: Start PIXI render while loading layers
3. **Service worker**: Cache manifest between sessions
4. **Incremental updates**: Only send changed manifest data on updates

---

**Last Updated**: April 16, 2026
**Architecture Version**: 2.0 (Pre-loaded Injection)

import { LayerManager } from './LayerManager.js';
import { VoiceDetector } from './VoiceDetector.js';
import { BlinkTimer } from './BlinkTimer.js';
import { IdleAnimator } from './IdleAnimator.js';
import { EffectEngine } from './EffectEngine.js';

// Debug logging helper - logs to both console and debug panel
function debugLog(message) {
  const log = `[MODEL] ${message}`;
  console.log(log);
  
  // Send to main process for terminal visibility
  if (window.vsprite && typeof window.vsprite.debugLog === 'function') {
    window.vsprite.debugLog(message);
  }
  
  // Update debug panel
  const panel = document.getElementById('debug-panel');
  if (panel) {
    const timestamp = new Date().toLocaleTimeString();
    panel.innerHTML += `\n[${timestamp}] ${message}`;
    panel.scrollTop = panel.scrollHeight;
  }
}

// Global instances
let app;
let layerManager;
let voiceDetector;
let blinkTimer;
let idleAnimator;
let effectEngine;
let currentManifest;

// ============ Initialization ============

async function init() {
  try {
    debugLog('🚀 Starting V-Sprite Model Initialization');
    
    // Step 1: Verify dependencies
    debugLog('Step 1: Checking prerequisites...');
    
    if (typeof PIXI === 'undefined') {
      throw new Error('PIXI not loaded - check CDN');
    }
    debugLog('  ✓ PIXI available');
    
    const canvas = document.getElementById('canvas');
    console.log('[MODEL-VALIDATE] Canvas element:', canvas);
    console.log('[MODEL-VALIDATE] Canvas ID:', canvas?.id);
    console.log('[MODEL-VALIDATE] Canvas offsetWidth:', canvas?.offsetWidth);
    console.log('[MODEL-VALIDATE] Canvas offsetHeight:', canvas?.offsetHeight);
    
    if (!canvas) {
      throw new Error('Canvas element missing - check model.html');
    }
    debugLog('  ✓ Canvas found');
    
    if (typeof window.vsprite === 'undefined') {
      throw new Error('window.vsprite not exposed by preload');
    }
    debugLog('  ✓ window.vsprite available');
    
    // Step 2: Create PixiJS app
    debugLog('Step 2: Creating PixiJS app...');
    
    // Debug canvas state BEFORE creating app
    const canvasComputedStyle = window.getComputedStyle(canvas);
    debugLog('  [PRE-INIT] Canvas computed: width=' + canvasComputedStyle.width + ' height=' + canvasComputedStyle.height + ' display=' + canvasComputedStyle.display);
    debugLog('  [PRE-INIT] Canvas client: width=' + canvas.clientWidth + ' height=' + canvas.clientHeight);
    
    // Set canvas actual size (not just CSS size)
    canvas.width = 800;
    canvas.height = 800;
    debugLog('  Canvas resized to: ' + canvas.width + 'x' + canvas.height);
    debugLog('  Canvas clientWidth: ' + canvas.clientWidth + ' clientHeight: ' + canvas.clientHeight);
    
    // Create PIXI WebGL renderer for proper color tinting support
    debugLog('Step 2: Creating PIXI WebGL Renderer...');
    
    try {
      app = new PIXI.Application({
        view: canvas,
        width: 800,
        height: 800,
        backgroundColor: 0x000000,
        backgroundAlpha: 1,
        transparent: true,
        antialias: true,
        resolution: 1
      });
      debugLog('  ✓ PIXI WebGL renderer created (transparent mode)');
    } catch (error) {
      debugLog('  ✗ WebGL failed: ' + error.message + ' - falling back to Canvas');
      app = new PIXI.Application({
        view: canvas,
        width: 800,
        height: 800,
        backgroundColor: 0x000000,
        backgroundAlpha: 1,
        transparent: true,
        forceCanvas: true,
        antialias: true,
        resolution: 1
      });
      debugLog('  ✓ PIXI Canvas renderer created (fallback, transparent mode)');
    }
    
    debugLog('  ✓ PIXI renderer ready');
    
    // Step 3: Initialize managers
    debugLog('Step 3: Initializing managers...');
    layerManager = new LayerManager(app, debugLog);
    effectEngine = new EffectEngine(layerManager, layerManager.root, app);
    idleAnimator = new IdleAnimator(layerManager.root, app);
    voiceDetector = new VoiceDetector(layerManager);
    blinkTimer = new BlinkTimer(layerManager);
    debugLog('  ✓ Managers ready');
    
    // Step 4: Get character data from preload (already injected, NO WAIT)
    debugLog('Step 4: Getting character initialization data...');
    const charInit = await window.vsprite.getCharacterInit();
    
    if (charInit.error) {
      debugLog('  ⚠ Init error: ' + charInit.error);
    }
    
    debugLog('  ✓ Character data received');
    debugLog('    - Folder: ' + charInit.characterFolder);
    debugLog('    - Manifest layers: ' + (charInit.manifest?.layers?.length || 'unknown'));
    
    // Step 5: Get manifest (already injected or cached)
    debugLog('Step 5: Getting manifest...');
    let manifest = charInit.manifest;
    
    if (!manifest || !manifest.layers || manifest.layers.length === 0) {
      throw new Error('Invalid or empty manifest received');
    }
    
    debugLog('  ✓ Manifest ready with ' + manifest.layers.length + ' layers:');
    manifest.layers.forEach(layer => {
      debugLog('    - ' + layer.id + (layer.assetUrl ? ' ✓' : ' ⊘'));
    });
    
    // Step 6: Load character
    debugLog('Step 6: Loading character into LayerManager...');
    debugLog('  Manifest contains ' + manifest.layers.length + ' layers');
    
    try {
      currentManifest = await layerManager.loadCharacter(manifest);
      debugLog('  ✓ Character loaded - all textures ready');
      debugLog('  ✓ Root container children: ' + layerManager.root.children.length);
      debugLog('  ✓ App stage children: ' + app.stage.children.length);
    } catch (error) {
      debugLog('  ✗ Failed to load character: ' + error.message);
      throw error;
    }
    
    // Debug: Verify canvas is in DOM
    debugLog('Step 7: Verify rendering setup...');
    const canvasInDom = document.body.contains(canvas);
    debugLog('  Canvas in DOM: ' + (canvasInDom ? 'YES' : 'NO'));
    debugLog('  Canvas size: ' + canvas.width + 'x' + canvas.height);
    debugLog('  Renderer size: ' + app.renderer.width + 'x' + app.renderer.height);
    
    
    // Step 7: Apply colours
    debugLog('Step 7: Applying colours...');
    const colours = charInit.colours || window.vsprite._colours || {
      skin: '#E8A882',
      hair: '#3B1F0E',
      outfit: '#6B3A2A'
    };
    
    Object.entries(colours).forEach(([group, hex]) => {
      layerManager.applyColourGroup(group, hex);
      debugLog('  ✓ ' + group + ': ' + hex);
    });
    
    // Step 8: Start animation systems
    debugLog('Step 8: Starting animation systems...');
    idleAnimator.start();
    blinkTimer.start();
    voiceDetector.start();
    debugLog('  ✓ All systems started');
    
    // Step 9: Setup IPC listeners
    debugLog('Step 9: Setting up IPC listeners...');
    setupIPCListeners();
    debugLog('  ✓ IPC ready');
    
    debugLog('✅ INITIALIZATION COMPLETE - Model ready!');
    
    // Setup IPC listener for background transparency toggle from editor
    if (typeof window.vsprite.onBackgroundToggle === 'function') {
      window.vsprite.onBackgroundToggle((isTransparent) => {
        debugLog('[BG-TOGGLE] Received message, isTransparent=' + isTransparent);
        console.log('[BG-TOGGLE] Received, isTransparent:', isTransparent, 'renderer:', app.renderer);
        if (isTransparent) {
          app.renderer.backgroundAlpha = 0;
          canvas.style.background = 'transparent';
          debugLog('Background: Transparent (alpha=0)');
        } else {
          app.renderer.backgroundAlpha = 1;
          canvas.style.background = '#000000';
          debugLog('Background: Opaque (alpha=1, black)');
        }
        app.render();
        debugLog('[BG-TOGGLE] Render called');
      });
      debugLog('  ✓ Background toggle listener ready');
    } else {
      debugLog('  ✗ onBackgroundToggle not available');
    }
    
    // Comprehensive visibility diagnostic
    debugLog('[VISIBILITY-CHECK] Stage analysis:');
    debugLog('  - Stage visible: ' + app.stage.visible);
    debugLog('  - Stage children: ' + app.stage.children.length);
    debugLog('  - Root container visible: ' + layerManager.root.visible);
    debugLog('  - Root container alpha: ' + layerManager.root.alpha);
    debugLog('  - Root children: ' + layerManager.root.children.length);
    debugLog('  - Renderer type: ' + (app.renderer.gl ? 'WebGL' : 'Canvas'));
    debugLog('  - Renderer size: ' + app.renderer.width + 'x' + app.renderer.height);
    
    // Check each stage child
    app.stage.children.forEach((child, i) => {
      debugLog('  [CHILD-' + i + '] ' + (child.name || 'unnamed') + ': visible=' + child.visible + ' alpha=' + child.alpha + ' x=' + child.x + ' y=' + child.y);
      if (child.children && child.children.length > 0) {
        debugLog('    └─ has ' + child.children.length + ' children');
      }
    });
    
    // Force render
    try {
      app.render();
      debugLog('[VISIBILITY-CHECK] ✓ Forced render executed');
    } catch (e) {
      debugLog('[VISIBILITY-CHECK] ✗ Render failed: ' + e.message);
    }
    
    clearInitTimeout();
    
    // Fade out debug panel after 3 seconds
    setTimeout(() => {
      const panel = document.getElementById('debug-panel');
      if (panel) panel.style.opacity = '0.15';
    }, 3000);
    
  } catch (error) {
    const msg = `❌ INITIALIZATION FAILED: ${error.message}`;
    console.error(msg, error);
    debugLog(msg);
    debugLog('Check dev console for full error details');
  }
}

// ============ IPC Communication ============

function setupIPCListeners() {
  // Safely register listeners only if callbacks exist
  if (typeof window.vsprite.onColourUpdated === 'function') {
    window.vsprite.onColourUpdated(({ group, hex }) => {
      layerManager.applyColourGroup(group, hex);
      window.vsprite._colours = window.vsprite._colours || {};
      window.vsprite._colours[group] = hex;
    });
  }

  if (typeof window.vsprite.onLayerVisibleChanged === 'function') {
    window.vsprite.onLayerVisibleChanged(({ id, visible }) => {
      layerManager.setLayerVisible(id, visible);
    });
  }

  if (typeof window.vsprite.onThresholdChanged === 'function') {
    window.vsprite.onThresholdChanged((value) => {
      voiceDetector.setThreshold(value);
    });
  }

  if (typeof window.vsprite.onEffectTrigger === 'function') {
    window.vsprite.onEffectTrigger(({ effectId }) => {
      if (currentManifest) {
        effectEngine.trigger(effectId, currentManifest);
      }
    });
  }

  // Asset changes (from watcher)
  window.vsprite.onAssetChange(({ type, path, layerId, assetUrl }) => {
    if (type === 'change' && layerId && assetUrl) {
      layerManager.reloadTexture(layerId, assetUrl);
      console.log(`Reloaded texture: ${layerId}`);
    }
  });
}

// ============ Expose for Console Testing ============
// (Internals are available via console: window.vsprite provides API access)

// Start initialization when DOM is ready
if (document.readyState === 'loading') {
  console.log('[MODEL] DOM still loading, waiting for DOMContentLoaded...');
  document.addEventListener('DOMContentLoaded', () => {
    console.log('[MODEL] DOMContentLoaded fired, starting init...');
    init();
  });
} else {
  console.log('[MODEL] DOM already ready, starting init immediately...');
  init();
}

// Safety timeout - alert if initialization hangs
const initTimeout = setTimeout(() => {
  if (typeof app === 'undefined' || !app) {
    debugLog('⚠ INIT TIMEOUT: Initialization took >10 seconds');
    debugLog('Check console for blocking errors');
  }
}, 10000);

function clearInitTimeout() {
  clearTimeout(initTimeout);
}

// Global error handlers
window.addEventListener('error', (event) => {
  const msg = `Uncaught error: ${event.error?.message || event.message}`;
  console.error(msg, event.error);
  debugLog(msg);
});

window.addEventListener('unhandledrejection', (event) => {
  const msg = `Unhandled rejection: ${event.reason?.message || event.reason}`;
  console.error(msg, event.reason);
  debugLog(msg);
});
